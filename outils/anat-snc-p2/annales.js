/* Anatomie du SNC (P2) : sujet d'entraînement au CC (15 min) avec son corrigé, et questions types rédigées d'après le cours.
   Réponses tirées du corrigé et du cours ; écarts signalés dans e (« À vérifier », « Corrigé »), jamais corrigés en silence.
   H.sujets : composition des sujets (CC blanc). H.cas : { id, ch, t: titre, pts: barème, sc: consigne, pl: planche liée (schemas.js),
   qs: [{ q, d: déclencheur (recto des cartes), rc: réponse courte (onglet Résumé, sinon r), r: réponse attendue, k: mots-clés (variantes
   séparées par « | »), o: [texte, bonne, pourquoi], e, m, tout: 1 = notée tout ou rien au CC blanc }], mq: QCM du sujet { q, o, e } }.
   Les id ne changent jamais et ne contiennent pas de tiret (progression : <id>-0, <id>-1…, <id>-m).
   CC blanc (app.js) : un cas à planche (pl) se fait en légendant la planche (plc : indices des repères demandés, sinon tous) puis
   les questions rédigées cc (indices dans qs) ; un cas sans planche avec cc : questions rédigées ; les autres : leur QCM (mq).
   H.sujets[].regle « tout » : QCM tout ou rien, sans points négatifs. */
(function () {
"use strict";
const H = window.ANATSNC2;
if (!H) return;

H.sujets = [
  { id: "s1", t: "Sujet d'entraînement", duree: 15, regle: "tout", cas: ["s1q1", "s1q2", "s1q3", "s1q4", "s1q5", "s1q6", "s1q7"],
    bareme: "Barème du sujet : un schéma à légender (4 points), quatre QCM (2 points chacun, tout ou rien, sans points négatifs), deux questions à réponse courte (4 points chacune ; la question 7 est entièrement bonne ou fausse)." }
];

H.cas = [
/* ---------------- Sujet d'entraînement ---------------- */
{ id: "s1q1", ch: "moelle", t: "Sujet d'entraînement · Question 1", pts: 4, pl: "metamere", plc: [15, 16, 2, 9, 12, 3, 10, 6], cc: [],
  sc: "Légender le schéma du métamère (huit éléments).",
  qs: [
  { q: "Légender les huit éléments demandés sur le métamère.", d: "Les 8 légendes du métamère (sujet d'entraînement) ?",
    r: "Racine dorsale (postérieure), ganglion spinal, nerf spinal, racine ventrale (antérieure), sillon médian postérieur, substance grise, cordon latéral, sillon médian antérieur.",
    k: ["racine dorsale|racine postérieure", "ganglion", "nerf spinal|nerf rachidien", "racine ventrale|racine antérieure", "sillon médian postérieur|sillon postérieur", "substance grise", "cordon latéral", "sillon médian antérieur|fissure médiane"],
    o: [["Racine dorsale, ganglion spinal, nerf spinal, racine ventrale, sillon médian postérieur, substance grise, cordon latéral, sillon médian antérieur", 1],
      ["Racine ventrale, ganglion sympathique, plexus, racine dorsale, canal de l'épendyme, substance blanche, cordon postérieur, commissure grise", 0, "Racines inversées : le ganglion spinal est sur la racine dorsale."],
      ["Branche postérieure, ganglion spinal, nerf spinal, branche antérieure, corne postérieure, substance blanche, cordon antérieur, commissure blanche", 0, "Les branches naissent du nerf spinal, après la réunion des racines."],
      ["Racine dorsale, corne latérale, nerf spinal, racine ventrale, sillon latéral, substance grise, cordon antérieur, sillon médian postérieur", 0, "Le sillon médian antérieur est en avant, en face de la commissure blanche antérieure."]],
    m: "Le ganglion spinal est sur la racine dorsale : la sensibilité entre par l'arrière, la commande motrice sort par l'avant." },
  { q: "Où se trouve le corps cellulaire du premier neurone sensitif ?", d: "Corps cellulaire du 1er neurone sensitif ?",
    r: "Dans le ganglion spinal, sur la racine dorsale du nerf spinal.", k: ["ganglion"],
    o: [["Dans le ganglion spinal", 1], ["Dans la corne postérieure", 0, "La corne postérieure contient le 2e neurone des voies extra-lemniscales."],
      ["Dans la corne antérieure", 0, "Motoneurones."], ["Dans le thalamus", 0, "Relais du 2e au 3e neurone."]] },
  { q: "Que contient la racine ventrale ?", d: "Contenu de la racine ventrale ?",
    r: "Les axones moteurs (efférents) des motoneurones de la corne antérieure.", k: ["moteur|motrice|motoneurone|efférent", "corne antérieure|corne ventrale"],
    o: [["Les axones des motoneurones de la corne antérieure", 1], ["Les fibres sensitives venues du ganglion spinal", 0, "Elles entrent par la racine dorsale."],
      ["Les fibres du faisceau cortico-spinal latéral", 0, "Faisceau de la substance blanche : il reste dans la moelle et se termine sur les motoneurones."], ["Le ganglion spinal", 0, "Il est sur la racine dorsale."]] }],
  mq: { q: "Sur le métamère médullaire :", o: [["Le ganglion spinal contient les corps cellulaires des neurones sensitifs", 1], ["La racine ventrale est motrice", 1],
    ["Le nerf spinal, formé par la réunion des deux racines, est mixte", 1], ["La substance grise entoure la substance blanche", 0, "La substance grise est centrale (en H), entourée par la substance blanche."],
    ["La corne postérieure est motrice", 0, "Sensitive : elle reçoit les fibres de la racine dorsale."]], e: "Réponses : a, b et c." } },

{ id: "s1q2", ch: "rappels", t: "Sujet d'entraînement · Question 2", pts: 2, sc: "QCM, tout ou rien.",
  qs: [
  { q: "Citer les trois étages du tronc cérébral, de haut en bas.", d: "Les 3 étages du tronc cérébral ?", r: "Mésencéphale, pont, bulbe (moelle allongée).",
    k: ["mésencéphale", "pont|protubérance", "bulbe|moelle allongée"],
    o: [["Mésencéphale, pont, bulbe", 1], ["Mésencéphale, pédoncules cérébraux, bulbe", 0, "Piège du sujet : les pédoncules cérébraux appartiennent au mésencéphale."],
      ["Diencéphale, mésencéphale, pont", 0, "Le diencéphale est au-dessus du tronc cérébral."], ["Pont, bulbe, moelle cervicale", 0, "La moelle commence sous le bulbe, au foramen magnum."]],
    m: "De haut en bas : M, P, B (« Mes Pieds Bougent »)." }],
  mq: { q: "Le tronc cérébral est :", o: [
    ["Composé de 3 parties : le mésencéphale, les pédoncules cérébraux et le bulbe rachidien", 0, "Mésencéphale, pont et bulbe ; les pédoncules cérébraux font partie du mésencéphale."],
    ["Constitué de noyaux propres, comme l'olive bulbaire et le noyau rouge", 1],
    ["La suite du diencéphale", 1],
    ["Le centre nerveux d'où les 12 paires de nerfs crâniens prennent leur origine", 0, "Dix paires seulement (III à XII) : le I (olfactif) et le II (optique) n'en naissent pas."],
    ["Vascularisé par une branche collatérale de l'artère carotide externe", 0, "Par le système vertébro-basilaire (artères vertébrales, nées des subclavières, et tronc basilaire)."]], e: "Réponses : b et c." } },

{ id: "s1q3", ch: "rappels", t: "Sujet d'entraînement · Question 3", pts: 2, sc: "QCM, tout ou rien.",
  qs: [
  { q: "Classer les nerfs crâniens en sensoriels, moteurs et mixtes.", d: "Nerfs crâniens sensoriels, moteurs, mixtes ?",
    r: "Sensoriels : I, II, VIII. Moteurs : III, IV, VI, XI, XII. Mixtes : V, VII, IX, X.", k: ["sensoriel", "moteur", "mixte"],
    o: [["Sensoriels I, II, VIII ; moteurs III, IV, VI, XI, XII ; mixtes V, VII, IX, X", 1], ["Sensoriels I, II, V ; moteurs III, IV, VI, VII ; mixtes VIII, IX, X, XI, XII", 0, "Le V et le VII sont mixtes ; le VIII est sensoriel ; le XI et le XII sont moteurs."],
      ["Tous mixtes", 0], ["Sensoriels I à IV ; moteurs V à VIII ; mixtes IX à XII", 0]],
    m: "Moteurs : les trois de l'œil (III, IV, VI) et les deux derniers (XI, XII)." }],
  mq: { q: "Les nerfs crâniens sont :", o: [
    ["Pour les nerfs III, IV et VI, des nerfs oculomoteurs", 1],
    ["Des nerfs qui appartiennent tous au SNC", 0, "Ils appartiennent au système nerveux périphérique ; seuls leurs noyaux sont dans le tronc cérébral."],
    ["Tous sensitifs orthosympathiques", 0, "Sensoriels, moteurs ou mixtes ; leur contingent végétatif (III, VII, IX, X) est parasympathique."],
    ["Uniquement destinés à la sensibilité ou à la motricité de la face", 0, "Le X innerve aussi des viscères du thorax et de l'abdomen ; le XI, des muscles du cou."],
    ["Pour certains, constitués de noyaux communs", 1, "Exemples : noyau ambigu (IX, X, XI), noyau du tractus solitaire (VII, IX, X)."]], e: "Réponses : a et e." } },

{ id: "s1q4", ch: "motricite", t: "Sujet d'entraînement · Question 4", pts: 2, sc: "QCM, tout ou rien.",
  qs: [
  { q: "Citer les deux ensembles de voies motrices.", d: "Les deux ensembles de voies motrices ?",
    r: "La voie pyramidale (faisceaux cortico-spinaux et faisceau géniculé) et les voies extra-pyramidales (faisceaux réticulo-, vestibulo-, rubro-, tecto- et olivo-spinaux).",
    k: ["pyramidale", "extra-pyramidale|extrapyramidale"],
    o: [["Voie pyramidale et voies extra-pyramidales", 1], ["Voie lemniscale et voie extra-lemniscale", 0, "Voies de la sensibilité."],
      ["Faisceaux spino-cérébelleux direct et croisé", 0, "Voies ascendantes de la proprioception inconsciente."], ["Faisceaux gracile et cunéiforme", 0, "Cordon postérieur : voie lemniscale."]],
    m: "Moteur = descendant ; « spino- » en premier = la moelle est le point de départ = ascendant (sensitif)." }],
  mq: { q: "Les voies motrices sont constituées par :", o: [
    ["La voie lemniscale", 0, "Voie de la sensibilité : tact épicritique, proprioception consciente."],
    ["Le faisceau spino-cérébelleux ventral", 0, "Voie ascendante : proprioception inconsciente vers le cervelet."],
    ["La voie pyramidale", 1], ["La voie extra-pyramidale", 1],
    ["Le faisceau spino-thalamique latéral", 0, "Voie de la sensibilité thermo-algique."]], e: "Réponses : c et d." } },

{ id: "s1q5", ch: "extrapyr", t: "Sujet d'entraînement · Question 5", pts: 2, sc: "QCM, tout ou rien.",
  qs: [
  { q: "Origine des faisceaux rubro-spinal et vestibulo-spinal ?", d: "Origine du rubro-spinal et du vestibulo-spinal ?",
    r: "Rubro-spinal : noyau rouge (mésencéphale). Vestibulo-spinal : noyaux vestibulaires (bulbe et bas du pont).", k: ["noyau rouge", "vestibulaire"],
    o: [["Noyau rouge ; noyaux vestibulaires", 1], ["Cortex moteur ; cervelet", 0, "Le cortex moteur est l'origine de la voie pyramidale."],
      ["Substance réticulée ; olive bulbaire", 0, "Origines des faisceaux réticulo-spinaux et olivo-spinal."], ["Tubercules quadrijumeaux ; thalamus", 0, "Les tubercules quadrijumeaux sont l'origine du tecto-spinal."]],
    m: "Le nom dit l'origine : rubro = rouge, vestibulo = vestibule, tecto = toit (tectum du mésencéphale)." }],
  mq: { q: "Les voies extra-pyramidales sont constituées :", o: [
    ["De fibres efférentes du SNP vers le SNC", 0, "Fibres descendantes, du tronc cérébral vers la moelle (SNC) ; des fibres du SNP vers le SNC seraient afférentes."],
    ["Du faisceau rubro-spinal", 1],
    ["Du faisceau cortico-spinal direct", 0, "Faisceau de la voie pyramidale (cortico-spinal antérieur)."],
    ["Du faisceau vestibulo-spinal", 1],
    ["Du faisceau spino-cérébelleux", 0, "Voie ascendante de la proprioception inconsciente."]], e: "Réponses : b et d." } },

{ id: "s1q6", ch: "motricite", t: "Sujet d'entraînement · Question 6", pts: 4, cc: [0], sc: "Question à réponse courte.",
  qs: [
  { q: "Donner le ou les noms des faisceaux de la voie pyramidale, la ou les zones de décussation, et ce à quoi ils se connectent.", d: "Faisceaux de la voie pyramidale : noms, décussations, connexions ?",
    rc: "Cortico-spinal latéral (90 % des fibres) : croise au bas du bulbe (décussation des pyramides). Cortico-spinal antérieur (10 %) : croise au segment de destination, par la commissure blanche antérieure. Tous deux se connectent aux motoneurones alpha de la corne antérieure.",
    r: "Faisceau cortico-spinal latéral : pyramidal croisé, 90 % des fibres ; décussation au bas du bulbe (décussation des pyramides), puis descente dans le cordon latéral.\nFaisceau cortico-spinal antérieur : pyramidal direct, 10 % des fibres ; descente dans le cordon antérieur, décussation au segment de destination par la commissure blanche antérieure.\nConnexion : motoneurones alpha de la corne antérieure de la moelle, du côté opposé au cortex d'origine (un seul neurone, sans relais).\nLa voie géniculée (cortico-nucléaire), autre contingent du système pyramidal, gagne les noyaux moteurs des nerfs crâniens.",
    k: ["cortico-spinal latéral|pyramidal croisé", "cortico-spinal antérieur|pyramidal direct", "décussation des pyramides|décussation pyramidale|bulbe", "commissure blanche|segment", "motoneurone|corne antérieure"],
    o: [["Cortico-spinal latéral (croise au bas du bulbe) et cortico-spinal antérieur (croise au segment, commissure blanche antérieure) ; motoneurones alpha de la corne antérieure", 1],
      ["Cortico-spinal latéral seul ; croise dans le pont ; relais dans le thalamus", 0, "Deux faisceaux ; décussation au bas du bulbe ; aucun relais : un seul neurone jusqu'au motoneurone."],
      ["Rubro-spinal et tecto-spinal ; croisent dans le mésencéphale ; corne postérieure", 0, "Faisceaux extra-pyramidaux."],
      ["Lemnisque médian ; croise au bas du bulbe ; thalamus (VPL)", 0, "Voie lemniscale de la sensibilité."]],
    m: "90 % croisent en haut (bulbe), 10 % croisent en bas (segment) : au total, 100 % croisé." },
  { q: "Quel faisceau de la voie pyramidale descend dans le cordon antérieur ?", d: "Faisceau pyramidal du cordon antérieur ?",
    r: "Le faisceau cortico-spinal antérieur (pyramidal direct, 10 % des fibres).", k: ["cortico-spinal antérieur|pyramidal direct"],
    o: [["Le cortico-spinal antérieur (pyramidal direct)", 1], ["Le cortico-spinal latéral", 0, "Cordon latéral."], ["Le faisceau géniculé", 0, "Il s'arrête aux noyaux des nerfs crâniens, dans le tronc cérébral."], ["Le rubro-spinal", 0, "Extra-pyramidal, cordon latéral."]] },
  { q: "Par où passe la voie pyramidale dans la capsule interne ?", d: "Voie pyramidale dans la capsule interne ?",
    r: "Par le bras postérieur : membre supérieur, tronc puis membre inférieur, d'avant en arrière. La voie géniculée passe par le genou.", k: ["bras postérieur"],
    o: [["Le bras postérieur", 1], ["Le genou", 0, "Voie géniculée (face)."], ["Le bras antérieur", 0, "Faisceau fronto-pontin."], ["La capsule externe", 0, "Entre putamen et claustrum : pas de voie pyramidale."]] }] },

{ id: "s1q7", ch: "sensibilite", t: "Sujet d'entraînement · Question 7", pts: 4, cc: [0], sc: "Question à réponse courte, entièrement bonne ou fausse.",
  qs: [
  { q: "Donner le nom des voies de la sensibilité et leur rôle, en termes neurologiques.", d: "Les voies de la sensibilité et leur rôle ?", tout: 1,
    rc: "Voie lemniscale : tact épicritique, proprioception consciente, pallesthésie. Voie extra-lemniscale : tact protopathique, sensibilité thermo-algique (voie spino-thalamique), proprioception inconsciente (faisceaux spino-cérébelleux, vers le cervelet).",
    r: "Voie lemniscale (cordon postérieur, lemnisque médian) : tact épicritique, proprioception consciente, pallesthésie (sensibilité vibratoire).\nVoie extra-lemniscale : tact protopathique et sensibilité thermo-algique (température, douleur), par la voie spino-thalamique ; proprioception inconsciente, par les faisceaux spino-cérébelleux vers le cervelet.",
    k: ["lemniscale", "épicritique", "proprioception consciente", "extra-lemniscale|extralemniscale|spino-thalamique", "protopathique", "thermo-algique|thermoalgique|thermo algique", "proprioception inconsciente"],
    o: [["Lemniscale : tact épicritique, proprioception consciente ; spino-thalamique : tact protopathique, thermo-algique ; spino-cérébelleuses : proprioception inconsciente", 1],
      ["Lemniscale : douleur ; spino-thalamique : tact fin ; spino-cérébelleuses : motricité", 0, "Rôles inversés ; les spino-cérébelleuses sont sensitives."],
      ["Pyramidale : tact ; extra-pyramidale : douleur", 0, "Voies motrices."],
      ["Lemniscale : proprioception inconsciente ; spino-cérébelleuses : tact épicritique", 0, "Inversion : la proprioception inconsciente va au cervelet."]],
    e: "Réponse établie d'après le cours, qui range la proprioception inconsciente dans la sensibilité extra-lemniscale : chaque voie avec son rôle, en termes neurologiques (épicritique, protopathique, thermo-algique, proprioception consciente et inconsciente).",
    m: "Épi = fin et précis (lemniscale) ; proto = grossier (spino-thalamique)." },
  { q: "Quelle voie porte la proprioception inconsciente, et vers où ?", d: "Proprioception inconsciente : voie et destination ?",
    r: "Les faisceaux spino-cérébelleux, direct (dorsal, de Flechsig) et croisé (ventral, de Gowers), vers le cervelet.", k: ["spino-cérébelleu|spinocérébelleu", "cervelet"],
    o: [["Les faisceaux spino-cérébelleux, vers le cervelet", 1], ["La voie lemniscale, vers le gyrus post-central", 0, "Proprioception consciente."],
      ["Le faisceau spino-thalamique, vers le thalamus", 0, "Thermo-algique et tact protopathique."], ["Le faisceau rubro-spinal, vers la moelle", 0, "Voie motrice descendante."]] }] },

/* ---------------- Questions types (rédigées d'après le cours, même format que les questions 6 et 7) ---------------- */
{ id: "qt1", ch: "motricite", t: "Question type · Voie géniculée", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Décrire la voie géniculée : origine, passage dans la capsule interne, terminaison.", d: "Voie géniculée : origine, passage capsulaire, terminaison ?",
    rc: "Partie inférieure du gyrus précentral (aire de la face) → genou de la capsule interne → noyaux moteurs des nerfs crâniens, après croisement au niveau de chaque noyau.",
    r: "Origine : partie inférieure du gyrus précentral (aire motrice de la face).\nTrajet : genou de la capsule interne, puis pédoncule cérébral, en dedans du faisceau cortico-spinal.\nTerminaison : noyaux moteurs des nerfs crâniens (III et IV dans le mésencéphale ; V, VI et VII dans le pont ; IX, X, XI et XII dans le bulbe), après croisement au niveau de chaque noyau.",
    k: ["gyrus précentral|précentral|aire 4", "genou", "noyaux moteurs|nerfs crâniens", "croise|décussation|controlatéral"],
    o: [["Partie inférieure du gyrus précentral, genou de la capsule interne, noyaux moteurs des nerfs crâniens", 1],
      ["Gyrus post-central, bras postérieur, thalamus", 0, "Trajet de la sensibilité (3e neurone lemniscal), en sens inverse."],
      ["Aire 6, bras antérieur, cervelet", 0, "Le bras antérieur porte le faisceau fronto-pontin."],
      ["Lobule paracentral, bras postérieur, corne antérieure de la moelle lombaire", 0, "Commande du membre inférieur : voie pyramidale."]],
    m: "Géniculé = genou : la face passe par le genou de la capsule." },
  { q: "Pourquoi une paralysie faciale centrale épargne-t-elle le haut du visage ?", d: "Paralysie faciale centrale : pourquoi le front est-il épargné ?",
    rc: "Le noyau supérieur du VII (haut du visage) reçoit des fibres des deux hémisphères ; le noyau inférieur (bas du visage), seulement de l'hémisphère opposé.",
    r: "Le noyau du facial (VII) a deux parties : le noyau supérieur, qui commande le haut du visage, reçoit une projection bilatérale ; le noyau inférieur, qui commande le bas du visage, ne reçoit que des fibres de l'hémisphère opposé.\nLésion centrale (cortex, capsule interne) : paralysie du bas de l'hémiface opposée.\nLésion du nerf (périphérique) : paralysie de toute l'hémiface, du même côté.",
    k: ["bilatéral|deux hémisphères|deux côtés", "noyau supérieur|haut", "noyau inférieur|bas", "controlatéral|opposé"],
    o: [["Projection bilatérale sur le noyau supérieur du VII, controlatérale seulement sur le noyau inférieur", 1],
      ["Le front est innervé par le V", 0, "Le V est sensitif pour la face ; la motricité du front dépend du VII."],
      ["Le haut du visage dépend du nerf III", 0, "Le III innerve des muscles de l'œil et le releveur de la paupière, pas le muscle frontal."],
      ["La voie géniculée ne croise pas", 0, "Elle croise au niveau de chaque noyau moteur."]],
    m: "Centrale : bas de l'hémiface opposée. Périphérique : toute l'hémiface du même côté." }] },

{ id: "qt2", ch: "motricite", t: "Question type · Organisation de la motricité", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Citer les trois phases du mouvement volontaire et les structures de chacune.", d: "Les 3 phases du mouvement volontaire et leurs structures ?",
    r: "Intention : cortex préfrontal, système limbique.\nPlanification : aire 6 (prémotrice), aire motrice supplémentaire, noyaux gris centraux.\nRéalisation : neurone central de l'aire 4 (voie pyramidale), puis motoneurone alpha de la moelle.",
    k: ["intention", "préfrontal|limbique", "planification|programmation", "aire 6|prémotrice|motrice supplémentaire|AMS|noyaux gris", "réalisation|exécution", "aire 4|motoneurone"],
    o: [["Intention (préfrontal, limbique), planification (aire 6, AMS, noyaux gris centraux), réalisation (aire 4, motoneurone alpha)", 1],
      ["Perception (aire visuelle), intégration (thalamus), réflexe (moelle)", 0, "Ce ne sont pas les phases du mouvement volontaire."],
      ["Intention (aire 4), planification (moelle), réalisation (préfrontal)", 0, "Ordre inversé : l'aire 4 exécute, le préfrontal décide."],
      ["Planification (cervelet seul), réalisation (thalamus)", 0, "Le thalamus est un relais ; la réalisation passe par l'aire 4 et le motoneurone."]],
    m: "Vouloir, préparer, faire : préfrontal, prémoteur, moteur." },
  { q: "Distinguer syndrome pyramidal et syndrome neurogène périphérique.", d: "Syndrome pyramidal / neurogène périphérique : signes ?",
    rc: "Pyramidal (neurone central) : déficit avec hypertonie spastique, réflexes vifs. Neurogène périphérique (motoneurone ou nerf) : déficit avec amyotrophie, aréflexie.",
    r: "Syndrome pyramidal (lésion du neurone central, voie pyramidale) : déficit moteur avec hypertonie spastique, réflexes ostéo-tendineux vifs, signe de Babinski.\nSyndrome neurogène périphérique (lésion du motoneurone alpha ou du nerf) : déficit moteur avec amyotrophie, aréflexie et hypotonie.",
    k: ["hypertonie|spastique", "amyotrophie", "aréflexie|abolition"],
    o: [["Pyramidal : hypertonie ; neurogène périphérique : amyotrophie et aréflexie", 1], ["Pyramidal : amyotrophie ; périphérique : hypertonie", 0, "Inversion."],
      ["Les deux : hypotonie et aréflexie", 0, "Le syndrome pyramidal donne une hypertonie."], ["Pyramidal : déficit sensitif pur", 0, "Syndrome moteur."]],
    m: "Central : hypertonie, réflexes vifs. Périphérique : hypotonie, amyotrophie, aréflexie." }] },

{ id: "qt3", ch: "extrapyr", t: "Question type · Voies extra-pyramidales", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Citer les faisceaux extra-pyramidaux, avec leur origine et leur rôle.", d: "Faisceaux extra-pyramidaux : origine et rôle ?",
    rc: "Réticulo-spinaux (substance réticulée : tonus, locomotion), vestibulo-spinal (noyaux vestibulaires : équilibre), rubro-spinal (noyau rouge : grands muscles des membres), tecto-spinal (tubercules quadrijumeaux : mouvements de la tête liés à la vue et à l'ouïe), olivo-spinal (olive bulbaire : muscles synergiques du membre supérieur).",
    r: "Réticulo-spinal médian (facilitateur) et latéral (inhibiteur) : substance réticulée ; tonus antigravitaire, locomotion, réflexes.\nVestibulo-spinal : noyaux vestibulaires ; équilibre.\nRubro-spinal : noyau rouge (mésencéphale) ; coordination des grands muscles des membres.\nTecto-spinal : tubercules quadrijumeaux ; mouvements de la tête liés à la vue et à l'ouïe.\nOlivo-spinal : olive bulbaire ; muscles synergiques des mouvements complexes du membre supérieur.",
    k: ["réticulo-spinal", "vestibulo-spinal", "rubro-spinal", "tecto-spinal", "olivo-spinal"],
    o: [["Réticulo-spinaux, vestibulo-spinal, rubro-spinal, tecto-spinal, olivo-spinal", 1],
      ["Cortico-spinaux latéral et antérieur", 0, "Voie pyramidale."], ["Gracile, cunéiforme, spino-thalamique", 0, "Voies ascendantes de la sensibilité."],
      ["Spino-cérébelleux direct et croisé", 0, "Voies ascendantes vers le cervelet."]],
    m: "Le nom dit l'origine : réticulo, vestibulo, rubro (rouge), tecto (toit), olivo." },
  { q: "Classer les faisceaux extra-pyramidaux selon leur âge.", d: "Archéo, paléo, néo : quels faisceaux ?",
    r: "Archéo : réticulo-spinaux et vestibulo-spinal.\nPaléo : rubro-spinal et tecto-spinal.\nNéo : olivo-spinal.", k: ["archéo", "paléo", "néo"],
    o: [["Archéo : réticulo- et vestibulo-spinaux ; paléo : rubro- et tecto-spinal ; néo : olivo-spinal", 1],
      ["Archéo : olivo-spinal ; néo : réticulo-spinaux", 0, "Inversion : la substance réticulée est la plus ancienne."],
      ["Archéo : rubro-spinal ; paléo : vestibulo-spinal", 0], ["Néo : cortico-spinal latéral", 0, "Voie pyramidale, hors de ce classement."]],
    m: "Archéo : posture et tonus (réticulo, vestibulo). Paléo : mésencéphale (rubro, tecto). Néo : olive." },
  { q: "Rôle des deux faisceaux réticulo-spinaux ?", d: "Réticulo-spinal médian et latéral : rôles ?",
    r: "Médian (cordon antérieur) : facilitateur du tonus antigravitaire et de la locomotion.\nLatéral (cordon latéral) : inhibiteur ; module le tonus et les réflexes.", k: ["facilitateur|facilite", "inhibiteur|inhibe"],
    o: [["Médian facilitateur, latéral inhibiteur", 1], ["Médian inhibiteur, latéral facilitateur", 0, "Inversion."], ["Les deux sensitifs", 0, "Voies motrices descendantes."], ["Les deux limités au renflement cervical", 0, "C'est le cas du tecto-spinal et de l'olivo-spinal."]] }] },

{ id: "qt4", ch: "sensibilite", t: "Question type · Voie lemniscale", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Décrire la voie lemniscale : neurones, relais, décussation, terminaison.", d: "Voie lemniscale : neurones, relais, croisement ?",
    rc: "1er neurone : ganglion spinal → cordon postérieur homolatéral → noyaux gracile et cunéiforme. 2e : croise au bas du bulbe → lemnisque médian → thalamus (VPL). 3e : bras postérieur de la capsule interne → gyrus post-central.",
    r: "1er neurone : corps dans le ganglion spinal ; monte dans le cordon postérieur, du même côté (faisceaux gracile en dedans, cunéiforme en dehors) jusqu'aux noyaux gracile et cunéiforme du bulbe.\n2e neurone : croise au bas du bulbe, au-dessus de la décussation des pyramides, monte dans le lemnisque médian jusqu'au thalamus (VPL ; VPM pour la face).\n3e neurone : bras postérieur de la capsule interne, puis gyrus post-central (aire somesthésique primaire).",
    k: ["ganglion spinal", "cordon postérieur", "gracile|cunéiforme", "lemnisque médian", "VPL|ventro-postéro-latéral|thalamus", "post-central|postcentral|somesthésique"],
    o: [["Ganglion spinal, cordon postérieur, noyaux gracile et cunéiforme, lemnisque médian, VPL, gyrus post-central", 1],
      ["Corne postérieure, commissure blanche antérieure, cordon latéral, VPL", 0, "Trajet de la voie spino-thalamique."],
      ["Ganglion spinal, cordon postérieur, cervelet", 0, "Proprioception inconsciente : faisceaux spino-cérébelleux."],
      ["Gyrus précentral, capsule interne, pyramides", 0, "Voie pyramidale, descendante."]],
    m: "Lemniscale : on monte du même côté, on croise en haut (bulbe)." },
  { q: "Modalités portées par la voie lemniscale ?", d: "Voie lemniscale : modalités ?",
    r: "Tact épicritique (fin, discriminatif), proprioception consciente, pallesthésie (sensibilité vibratoire).", k: ["épicritique", "proprioception consciente", "pallesthésie|vibratoire"],
    o: [["Tact épicritique, proprioception consciente, pallesthésie", 1], ["Tact protopathique, sensibilité thermo-algique", 0, "Voie spino-thalamique."],
      ["Proprioception inconsciente", 0, "Faisceaux spino-cérébelleux."], ["Motricité fine", 0, "Voie pyramidale."]] },
  { q: "Dans le cordon postérieur, quel faisceau est médial ?", d: "Cordon postérieur : faisceau médial ?",
    r: "Le faisceau gracile (fibres sacrées et lombaires : membre inférieur) ; le cunéiforme est latéral (membre supérieur).", k: ["gracile"],
    o: [["Le gracile", 1], ["Le cunéiforme", 0, "Latéral : fibres du membre supérieur, ajoutées en dehors au-dessus de la limite thoracique."],
      ["Le spino-thalamique", 0, "Cordon latéral."], ["Le cortico-spinal latéral", 0, "Cordon latéral, voie motrice."]] }] },

{ id: "qt5", ch: "sensibilite", t: "Question type · Voie spino-thalamique", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Décrire la voie spino-thalamique (extra-lemniscale).", d: "Voie spino-thalamique : neurones et croisement ?",
    rc: "1er neurone : ganglion spinal → corne postérieure. 2e : substance gélatineuse, croise aussitôt (commissure blanche antérieure), monte dans la partie antérieure du cordon latéral → thalamus (VPL, VPM). 3e : S1, S2, insula postérieure, cingulaire antérieur.",
    r: "1er neurone : corps dans le ganglion spinal ; fibres jusqu'à la corne postérieure.\n2e neurone : substance gélatineuse de la corne postérieure ; croise aussitôt dans la commissure blanche antérieure, monte dans la partie antérieure du cordon latéral (en dehors du lemnisque médian dans le tronc cérébral) jusqu'au thalamus (VPL, VPM).\n3e neurone : plusieurs aires corticales : S1, S2 (opercule pariétal), insula postérieure, cingulaire antérieur.",
    k: ["corne postérieure", "commissure|croise", "cordon latéral|antéro-latéral", "thalamus|VPL", "S1|S2|insula|cingulaire"],
    o: [["Corne postérieure, croisement immédiat (commissure blanche antérieure), cordon latéral, thalamus, S1-S2", 1],
      ["Cordon postérieur, croisement au bas du bulbe, lemnisque médian", 0, "Voie lemniscale."],
      ["Corne antérieure, racine ventrale", 0, "Voie motrice périphérique."], ["Cordon postérieur, cervelet", 0, "Pas de relais cérébelleux pour cette voie."]],
    m: "Spino-thalamique : on croise tout de suite, en bas." },
  { q: "Modalités de la voie spino-thalamique ?", d: "Voie spino-thalamique : modalités ?",
    r: "Tact protopathique (grossier) et sensibilité thermo-algique (température, douleur).", k: ["protopathique", "thermo-algique|thermoalgique|douleur"],
    o: [["Tact protopathique et sensibilité thermo-algique", 1], ["Tact épicritique et pallesthésie", 0, "Voie lemniscale."],
      ["Proprioception inconsciente", 0, "Faisceaux spino-cérébelleux."], ["Audition", 0]] },
  { q: "Pourquoi une lésion d'une moitié de la moelle abolit-elle la sensibilité thermo-algique du côté opposé ?", d: "Hémisection médullaire : thermo-algique de quel côté ?",
    r: "Le 2e neurone spino-thalamique croise dès son entrée dans la moelle : au-dessus d'une lésion, ses fibres viennent du côté opposé. La voie lemniscale, qui croise dans le bulbe, est touchée du même côté.",
    k: ["croise|décussation", "opposé|controlatéral"],
    o: [["Le spino-thalamique croise dès l'entrée dans la moelle", 1], ["Le spino-thalamique croise dans le bulbe", 0, "C'est la voie lemniscale."],
      ["La voie thermo-algique ne croise jamais", 0], ["Le thalamus inverse les côtés", 0]], m: "Brown-Séquard : paralysie et tact fin du même côté, thermo-algique de l'autre." }] },

{ id: "qt6", ch: "sensibilite", t: "Question type · Proprioception inconsciente", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Voies de la proprioception inconsciente : noms et trajet.", d: "Faisceaux spino-cérébelleux : noms et pédoncules ?",
    r: "Faisceau spino-cérébelleux direct (dorsal, de Flechsig) : gagne le cervelet par le pédoncule cérébelleux inférieur.\nFaisceau spino-cérébelleux croisé (ventral, de Gowers) : gagne le cervelet par le pédoncule cérébelleux supérieur.",
    k: ["spino-cérébelleu|spinocérébelleu", "Flechsig|direct|dorsal", "Gowers|croisé|ventral", "pédoncule cérébelleux", "cervelet"],
    o: [["Spino-cérébelleux direct (pédoncule cérébelleux inférieur) et croisé (pédoncule cérébelleux supérieur)", 1],
      ["Spino-cérébelleux direct (supérieur) et croisé (inférieur)", 0, "Pédoncules inversés."],
      ["Gracile et cunéiforme", 0, "Proprioception consciente : voie lemniscale."], ["Rubro-spinal et tecto-spinal", 0, "Voies motrices."]],
    e: "Répartition donnée par le cours : direct pour le tronc, croisé pour les membres (à vérifier : les manuels décrivent aussi le faisceau cunéo-cérébelleux pour le membre supérieur).",
    m: "Direct, Dorsal, en Dessous (inférieur) ; croisé, ventral, en haut (supérieur)." }] },

{ id: "qt7", ch: "arteres", t: "Question type · Artère carotide interne", pl: "carotide", cc: [1], sc: "Schéma et question à réponse courte, d'après le cours.",
  qs: [
  { q: "Légender le système carotidien (six éléments).", d: "Les 6 légendes du système carotidien ?",
    r: "Artère cérébrale moyenne, artère cérébrale antérieure, artère ophtalmique, artère carotide interne, artère carotide externe, artère carotide commune.",
    k: ["cérébrale moyenne|sylvienne", "cérébrale antérieure", "ophtalmique", "carotide interne", "carotide externe", "carotide commune|carotide primitive"],
    o: [["Cérébrales moyenne et antérieure, ophtalmique, carotides interne, externe et commune", 1], ["Basilaire, vertébrale, subclavière", 0, "Système vertébro-basilaire."],
      ["Cérébrale postérieure, communicante antérieure, choroïdienne", 0], ["Faciale, temporale superficielle, maxillaire", 0, "Branches de la carotide externe, non légendées ici."]] },
  { q: "Décrire le trajet de l'artère carotide interne.", d: "Trajet de la carotide interne ?",
    rc: "Naît de la carotide commune vers C4, monte au cou sans collatérale, entre dans le crâne par le canal carotidien du rocher, traverse le sinus caverneux (siphon), sort par son toit près de la clinoïde antérieure ; donne l'ophtalmique puis ses branches terminales.",
    r: "Origine : bifurcation de la carotide commune, à hauteur de C4.\nCou : trajet ascendant sans aucune collatérale.\nCrâne : canal carotidien du rocher, puis sinus caverneux (siphon carotidien), sortie par le toit du sinus près du processus clinoïde antérieur.\nCollatérale : artère ophtalmique, qui gagne l'orbite par le canal optique.\nTerminaison : cérébrales antérieure et moyenne, choroïdienne antérieure, communicante postérieure.",
    k: ["C4", "collatérale", "rocher|canal carotidien|foramen carotidien", "sinus caverneux|siphon", "ophtalmique"],
    o: [["C4, sans collatérale au cou, canal carotidien, sinus caverneux, ophtalmique, branches terminales", 1],
      ["Foramens transversaires de C6 à C1, foramen magnum", 0, "Trajet de l'artère vertébrale."],
      ["Branches pour la face et le cou dès son origine", 0, "C'est la carotide externe ; l'interne n'a pas de collatérale au cou."],
      ["Entrée par le foramen magnum, union au sillon bulbo-pontique", 0, "Système vertébro-basilaire."]],
    e: "À vérifier : le cours fait naître l'ophtalmique dans le trajet sinusal ; les manuels la font naître à la sortie du sinus caverneux.",
    m: "Interne : rien au cou, tout pour le cerveau et l'œil." },
  { q: "Branches terminales de l'artère carotide interne ?", d: "Branches terminales de la carotide interne ?",
    r: "Artère cérébrale antérieure, artère cérébrale moyenne, artère choroïdienne antérieure, artère communicante postérieure.",
    k: ["cérébrale antérieure|ACA", "cérébrale moyenne|ACM|sylvienne", "choroïdienne antérieure", "communicante postérieure"],
    o: [["Cérébrales antérieure et moyenne, choroïdienne antérieure, communicante postérieure", 1], ["Cérébrales antérieure, moyenne et postérieure", 0, "La cérébrale postérieure naît du tronc basilaire."],
      ["Ophtalmique et faciale", 0, "L'ophtalmique est une collatérale ; la faciale vient de la carotide externe."], ["Vertébrale et basilaire", 0]] }] },

{ id: "qt8", ch: "arteres", t: "Question type · Système vertébro-basilaire", pl: "vertebro", cc: [1], sc: "Schéma et question à réponse courte, d'après le cours.",
  qs: [
  { q: "Légender le système vertébro-basilaire (neuf éléments).", d: "Les 9 légendes du système vertébro-basilaire ?",
    r: "Artères cérébrales postérieures, artère cérébelleuse supérieure, artères pontines, artère labyrinthique, tronc basilaire, artère cérébelleuse antéro-inférieure, artères vertébrales, artère cérébelleuse postéro-inférieure, rameau méningé postérieur.",
    k: ["cérébrales postérieures|cérébrale postérieure", "cérébelleuse supérieure", "pontine", "labyrinthique", "basilaire", "antéro-inférieure", "vertébrale", "postéro-inférieure", "méningé"],
    o: [["Cérébrales postérieures, cérébelleuses, pontines, labyrinthique, basilaire, vertébrales, méningé postérieur", 1], ["Carotides interne et externe, ophtalmique", 0, "Système carotidien."],
      ["Communicante antérieure, cérébrales antérieures", 0, "Partie antérieure du polygone de Willis."], ["Sinus droit, torcular", 0, "Sinus veineux."]] },
  { q: "Décrire le trajet de l'artère vertébrale jusqu'au tronc basilaire.", d: "Trajet de l'artère vertébrale ?",
    rc: "Naît de la subclavière, passe en avant de C7, monte dans les foramens transversaires de C6 à C1, traverse la membrane atlanto-occipitale et le foramen magnum, longe le bulbe ; les deux vertébrales s'unissent au sillon bulbo-pontique en tronc basilaire.",
    r: "Origine : artère subclavière.\nCou : passe en avant du processus transverse de C7, puis monte dans les foramens transversaires de C6 à C1.\nEntrée dans le crâne : contourne la masse latérale de l'atlas, perfore la membrane atlanto-occipitale, passe par le foramen magnum.\nTerminaison : longe la face antérieure du bulbe ; les deux artères vertébrales s'unissent au sillon bulbo-pontique pour former le tronc basilaire.",
    k: ["subclavière", "transversaire|C6", "foramen magnum", "bulbo-pontique|basilaire"],
    o: [["Subclavière, foramens transversaires de C6 à C1, foramen magnum, union au sillon bulbo-pontique", 1],
      ["Carotide commune, canal carotidien, sinus caverneux", 0, "Trajet de la carotide interne."],
      ["Aorte, foramen jugulaire, union au sillon ponto-pédonculaire", 0, "Le sillon ponto-pédonculaire est la terminaison du tronc basilaire."],
      ["Subclavière, foramens transversaires de C7 à C1", 0, "Elle passe en avant de C7 et n'entre qu'à C6."]],
    m: "Vertébrale : elle « saute » C7 et entre en C6." },
  { q: "Où se termine le tronc basilaire ?", d: "Terminaison du tronc basilaire ?",
    r: "Au sillon ponto-pédonculaire, en deux artères cérébrales postérieures.", k: ["ponto-pédonculaire|pontopédonculaire", "cérébrales postérieures|cérébrale postérieure|ACP"],
    o: [["Au sillon ponto-pédonculaire, en deux cérébrales postérieures", 1], ["Au sillon bulbo-pontique, en deux vertébrales", 0, "C'est son origine."],
      ["Dans le sinus caverneux", 0], ["En artère cérébrale moyenne", 0, "Branche de la carotide interne."]] }] },

{ id: "qt9", ch: "arteres", t: "Question type · Polygone de Willis", pl: "willis", cc: [1], sc: "Schéma et question à réponse courte, d'après le cours.",
  qs: [
  { q: "Légender le polygone de Willis vu de dessus (neuf éléments, en précisant le côté).", d: "Les 9 légendes du polygone de Willis ?",
    r: "Tronc basilaire ; artères cérébrales postérieures, carotides internes, cérébrales moyennes et cérébrales antérieures, droites et gauches.",
    k: ["basilaire", "cérébrale postérieure", "carotide interne", "cérébrale moyenne|sylvienne", "cérébrale antérieure", "droite", "gauche"],
    o: [["Basilaire ; cérébrales postérieures, carotides internes, cérébrales moyennes, cérébrales antérieures, droites et gauches", 1],
      ["Vertébrales, cérébelleuses, pontines", 0, "Branches du système vertébro-basilaire sous le polygone."], ["Sinus caverneux, pétreux", 0, "Veines."],
      ["Ophtalmiques et carotides externes", 0]],
    e: "Corrigé : le corrigé du schéma écrit « artère cérébrale droite / gauche » pour les cérébrales postérieures et « artère carotide droite / gauche » pour les carotides internes.",
    m: "Vu de dessus, arrière en haut : la droite du patient est à gauche de l'image." },
  { q: "Composition du polygone de Willis ?", d: "Les artères du polygone de Willis ?",
    rc: "Une communicante antérieure, deux cérébrales antérieures, deux communicantes postérieures, deux cérébrales postérieures ; les communicantes postérieures relient les carotides internes aux cérébrales postérieures.",
    r: "Une artère communicante antérieure, entre les deux cérébrales antérieures.\nDeux artères cérébrales antérieures (segment initial).\nDeux artères communicantes postérieures, sous la bandelette optique, entre carotide interne et cérébrale postérieure.\nDeux artères cérébrales postérieures (segment initial).",
    k: ["communicante antérieure", "cérébrales antérieures|cérébrale antérieure|ACA", "communicantes postérieures|communicante postérieure", "cérébrales postérieures|cérébrale postérieure|ACP"],
    o: [["1 communicante antérieure, 2 cérébrales antérieures, 2 communicantes postérieures, 2 cérébrales postérieures", 1],
      ["2 communicantes antérieures, 2 cérébrales moyennes, 1 basilaire", 0, "Une seule communicante antérieure ; les cérébrales moyennes n'en font pas partie."],
      ["2 vertébrales, 1 basilaire, 2 cérébelleuses", 0, "Système vertébro-basilaire, sous le polygone."], ["2 carotides externes, 2 ophtalmiques", 0]],
    e: "Corrigé : les notes écrivent « 2 communicantes antérieures » ; il n'y en a qu'une. À vérifier : « hexagone » dans les notes, alors que sept segments forment un heptagone.",
    m: "1 + 2 + 2 + 2 = 7 côtés." },
  { q: "Intérêt fonctionnel du polygone de Willis ?", d: "À quoi sert le polygone de Willis ?",
    r: "Anastomose entre le système carotidien et le système vertébro-basilaire, et entre les deux côtés : suppléance en cas d'occlusion d'une artère en amont.",
    k: ["anastomose|relie|communique", "suppléance|supplée|compense"],
    o: [["Anastomose entre carotides et vertébro-basilaire : suppléance", 1], ["Drainage veineux du cerveau", 0, "Rôle des sinus."], ["Sécrétion du LCR", 0, "Plexus choroïdes."], ["Vascularisation de la moelle seule", 0]] }] },

{ id: "qt10", ch: "territoires", t: "Question type · Artère cérébrale moyenne", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Trajet et territoire cortical de l'artère cérébrale moyenne.", d: "ACM : trajet et territoire cortical ?",
    rc: "Trajet horizontal jusqu'à l'insula, puis dans le sillon latéral. Territoire cortical : face externe de l'hémisphère (F1 à F3, gyrus précentral et post-central, insula, lobules pariétaux, T1, T2, haut de T3).",
    r: "Trajet : portion horizontale jusqu'à l'insula, puis dans le sillon latéral (de Sylvius).\nTerritoire cortical : face externe de l'hémisphère : F1 à F3, gyrus précentral et post-central, insula, lobules pariétaux supérieur et inférieur, T1, T2 et partie haute de T3 ; anastomoses avec la cérébrale antérieure et la cérébrale postérieure.",
    k: ["sillon latéral|Sylvius|insula", "face externe|latérale", "précentral", "T1|temporal"],
    o: [["Sillon latéral ; face externe de l'hémisphère", 1], ["Autour du corps calleux ; face interne", 0, "Territoire de la cérébrale antérieure."],
      ["Autour du mésencéphale ; calcarine", 0, "Territoire de la cérébrale postérieure."], ["Bulbe et cervelet", 0, "Système vertébro-basilaire."]],
    m: "ACM = Milieu = face externe, le « grand » territoire." },
  { q: "Territoire profond de l'artère cérébrale moyenne ?", d: "ACM : territoire profond ?",
    r: "Majeure partie de la capsule interne, putamen, pallidum, moitié externe du noyau caudé, claustrum.", k: ["capsule interne", "putamen", "caudé", "claustrum|pallidum"],
    o: [["Majeure partie de la capsule interne, putamen, pallidum, partie externe du caudé, claustrum", 1], ["Thalamus et plexus choroïdes du V3", 0, "Cérébrale postérieure."],
      ["Tête du noyau caudé et bras antérieur seulement", 0, "Part de la cérébrale antérieure."], ["Hippocampe", 0, "Cérébrale postérieure."]] },
  { q: "Conséquence d'une occlusion de l'artère cérébrale moyenne gauche ?", d: "Occlusion de l'ACM gauche : déficit ?",
    r: "Hémiplégie et hémianesthésie droites, à prédominance brachio-faciale (aires de la face et du membre supérieur sur la face externe) ; troubles du langage si l'hémisphère gauche est dominant.",
    k: ["droit|controlatéral|opposé", "brachio-facial|face|membre supérieur"],
    o: [["Déficit de l'hémicorps droit, à prédominance face et membre supérieur", 1], ["Déficit du membre inférieur gauche", 0, "Côté et territoire faux (cérébrale antérieure droite)."],
      ["Déficit de l'hémicorps gauche", 0, "La commande est croisée."], ["Cécité de l'œil gauche seulement", 0]] }] },

{ id: "qt11", ch: "territoires", t: "Question type · Artère cérébrale antérieure", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Trajet et territoire de l'artère cérébrale antérieure.", d: "ACA : trajet et territoire ?",
    rc: "Naît de la face antéro-interne de la carotide interne ; segments pré- puis post-communicant, autour du corps calleux. Cortical : face interne des lobes frontal et pariétal (lobule paracentral), bord supérieur, corps calleux, gyrus cingulaire. Profond : tête du noyau caudé, pallidum interne, partie antéro-inférieure de la capsule interne.",
    r: "Origine : face antéro-interne de la carotide interne.\nTrajet : segment pré-communicant (jusqu'à la communicante antérieure), puis post-communicant, autour du corps calleux.\nTerritoire cortical : face interne des lobes frontal et pariétal (F1 interne, lobule paracentral), bord supérieur de l'hémisphère, partie antéro-inférieure du lobe frontal, gyrus cingulaire, corps calleux.\nTerritoire profond : tête du noyau caudé, pallidum interne, partie antéro-inférieure de la capsule interne.",
    k: ["corps calleux", "face interne|face médiale", "paracentral", "caudé"],
    o: [["Autour du corps calleux ; face interne frontale et pariétale, lobule paracentral", 1], ["Sillon latéral ; face externe", 0, "Cérébrale moyenne."],
      ["Calcarine ; lobe occipital", 0, "Cérébrale postérieure."], ["Bulbe ; cervelet", 0]],
    m: "ACA = Avant et dedans : le long du corps calleux." },
  { q: "Conséquence d'une occlusion de l'artère cérébrale antérieure droite ?", d: "Occlusion de l'ACA droite : déficit ?",
    r: "Déficit moteur et sensitif à prédominance crurale gauche (lobule paracentral : membre inférieur).", k: ["membre inférieur|crural", "gauche|controlatéral|opposé"],
    o: [["Membre inférieur gauche", 1], ["Face et membre supérieur gauches", 0, "Cérébrale moyenne droite."], ["Membre inférieur droit", 0, "La commande est croisée."], ["Hémichamp visuel gauche", 0, "Cérébrale postérieure droite."]] }] },

{ id: "qt12", ch: "territoires", t: "Question type · Artère cérébrale postérieure", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Trajet et territoire de l'artère cérébrale postérieure.", d: "ACP : trajet et territoire ?",
    rc: "Branche terminale du tronc basilaire ; contourne le mésencéphale jusqu'à la scissure calcarine. Profondes : circonflexe mésencéphalique, thalamiques perforantes, choroïdienne postérieure (V3). Corticales : temporales (T3 à T5, hippocampe), occipitales (O3 à O5), calcarine.",
    r: "Origine : branche terminale du tronc basilaire (sillon ponto-pédonculaire).\nTrajet : contourne le mésencéphale, gagne la scissure calcarine.\nBranches profondes : circonflexe mésencéphalique (pédoncules cérébraux), thalamiques perforantes (thalamus), choroïdienne postérieure (plexus choroïdes du V3).\nBranches corticales : temporales (T3 à T5, hippocampe), occipitales (O3 à O5), calcarine (aire visuelle).",
    k: ["basilaire", "mésencéphale", "calcarine|visuel", "thalamus|thalamique", "hippocampe|temporal"],
    o: [["Tronc basilaire ; contourne le mésencéphale ; calcarine, thalamus, hippocampe", 1], ["Carotide interne ; sillon latéral ; insula", 0, "Cérébrale moyenne."],
      ["Carotide interne ; corps calleux", 0, "Cérébrale antérieure."], ["Vertébrale ; face inférieure du cervelet", 0, "Cérébelleuse postéro-inférieure."]],
    m: "ACP = Postérieur : la vision (occipital) et la mémoire (hippocampe)." },
  { q: "Quelle artère vascularise le thalamus ?", d: "Artère du thalamus ?", r: "L'artère cérébrale postérieure, par les artères thalamiques perforantes.", k: ["cérébrale postérieure|ACP"],
    o: [["La cérébrale postérieure", 1], ["La cérébrale antérieure", 0], ["La cérébrale moyenne", 0, "Elle irrigue le putamen et la majeure partie de la capsule interne, pas le thalamus."], ["La cérébelleuse supérieure", 0]] }] },

{ id: "qt13", ch: "territoires", t: "Question type · Tronc cérébral et cervelet", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Organisation de la vascularisation du tronc cérébral.", d: "Les 3 groupes d'artères du tronc cérébral ?",
    r: "Trois groupes : artères paramédianes, circonférentielles courtes et circonférentielles longues ; issues des artères vertébrales (bulbe) et du tronc basilaire (pont).",
    k: ["paramédiane", "circonférentielles courtes|circonférentielle courte", "circonférentielles longues|circonférentielle longue", "vertébrale|basilaire"],
    o: [["Paramédianes, circonférentielles courtes, circonférentielles longues", 1], ["Lenticulo-striées seulement", 0, "Branches profondes de la cérébrale moyenne."],
      ["Branches de la carotide externe", 0], ["Une artère unique, la basilaire", 0, "Trois groupes de branches."]] },
  { q: "Les trois artères cérébelleuses et leur origine.", d: "Artères cérébelleuses : origine ?",
    r: "Cérébelleuse postéro-inférieure : artère vertébrale.\nCérébelleuse antéro-inférieure : tronc basilaire ; face antérieure du cervelet.\nCérébelleuse supérieure : tronc basilaire ; face supérieure du cervelet et pédoncule cérébelleux supérieur.",
    k: ["postéro-inférieure|PICA", "antéro-inférieure|AICA", "supérieure", "vertébrale", "basilaire"],
    o: [["Postéro-inférieure : vertébrale ; antéro-inférieure et supérieure : tronc basilaire", 1], ["Toutes trois : carotide interne", 0],
      ["Postéro-inférieure : basilaire ; supérieure : vertébrale", 0, "Inversion."], ["Toutes trois : cérébrale postérieure", 0]],
    m: "Du bas vers le haut : PICA (vertébrale), AICA, cérébelleuse supérieure (basilaire)." }] },

{ id: "qt14", ch: "veines", t: "Question type · Sinus de la dure-mère", pl: "sinus", cc: [1], sc: "Schéma et question à réponse courte, d'après le cours.",
  qs: [
  { q: "Légender les veines et sinus de la dure-mère (dix-sept éléments).", d: "Les 17 légendes des sinus de la dure-mère ?",
    r: "Sinus longitudinaux supérieur et inférieur, veine basilaire, veine ophtalmique supérieure, veine angulaire, sinus sphéno-pariétal, sinus caverneux, sinus pétreux supérieur, veine cérébrale interne, ampoule de Galien, sinus droit, torcular, veine occipitale, sinus latéral, sinus occipital postérieur, veine jugulaire interne, sinus pétreux inférieur.",
    k: ["longitudinal supérieur|sagittal supérieur", "longitudinal inférieur|sagittal inférieur", "Galien", "sinus droit", "torcular|confluent", "latéral|transverse", "caverneux", "pétreux", "jugulaire interne"],
    o: [["Sinus longitudinaux, droit, latéral, caverneux, pétreux ; Galien, torcular, jugulaire interne…", 1], ["Carotides, vertébrales, basilaire", 0, "Artères."],
      ["Ventricules latéraux, V3, V4", 0, "Cavités du LCR."], ["Sinus frontaux et maxillaires", 0, "Sinus de la face (cavités aériennes)."]] },
  { q: "Trajet du sang, du sinus longitudinal supérieur à la veine jugulaire interne.", d: "Du SLS à la jugulaire interne ?",
    r: "Sinus longitudinal supérieur → torcular (confluent des sinus) → sinus latéral : portion transverse (dans la tente du cervelet) puis sigmoïde → veine jugulaire interne.",
    k: ["torcular|confluent", "transverse|latéral", "sigmoïde", "jugulaire interne"],
    o: [["SLS, torcular, sinus transverse, sinus sigmoïde, jugulaire interne", 1], ["SLS, sinus caverneux, sinus pétreux, jugulaire interne", 0, "Drainage du sinus caverneux."],
      ["SLS, SLI, ampoule de Galien, jugulaire externe", 0], ["SLS, sinus droit, sinus caverneux", 0]],
    m: "Le sang tourne : en haut (SLS), derrière (torcular), sur le côté (transverse), en S (sigmoïde), puis le cou (jugulaire)." },
  { q: "Le sinus caverneux : situation, afférences, drainage.", d: "Sinus caverneux : situation, afférences, drainage ?",
    r: "Situation : de chaque côté du corps du sphénoïde.\nAfférences : veines ophtalmiques, sinus sphéno-pariétaux, veines cérébrales moyennes.\nDrainage : sinus pétreux, vers la veine jugulaire interne.\nContenu : traversé par l'artère carotide interne.",
    k: ["sphénoïde", "ophtalmique", "pétreux", "carotide interne"],
    o: [["Contre le sphénoïde ; reçoit les ophtalmiques ; drainé par les pétreux ; traversé par la carotide interne", 1], ["Dans la faux du cerveau ; reçoit les veines corticales supérieures", 0, "Sinus longitudinal supérieur."],
      ["Dans la tente du cervelet ; se jette dans le sigmoïde", 0, "Portion transverse du sinus latéral."], ["Au-dessus du corps calleux", 0, "Sinus longitudinal inférieur."]] }] },

{ id: "qt15", ch: "veines", t: "Question type · Veines cérébrales", sc: "Question à réponse courte, d'après le cours.",
  qs: [
  { q: "Caractères des veines cérébrales.", d: "Veines cérébrales : caractères ?",
    r: "Elles ne suivent pas les artères, n'ont pas de valvules, ont une paroi fine, et se drainent dans les sinus de la dure-mère.", k: ["valvule", "artère", "paroi|fine", "sinus"],
    o: [["Pas de valvules, paroi fine, trajet indépendant des artères", 1], ["Valvules nombreuses, satellites des artères", 0, "C'est l'inverse."],
      ["Paroi musculaire épaisse", 0], ["Drainage direct dans la veine cave supérieure", 0, "Par les sinus puis les jugulaires internes."]] },
  { q: "Drainage des veines profondes du cerveau.", d: "Drainage veineux profond ?",
    r: "Veines cérébrales internes (thalamus, V3) et veines basilaires → ampoule de Galien → sinus droit (qui reçoit aussi le sinus longitudinal inférieur) → torcular.",
    k: ["cérébrales internes|cérébrale interne", "basilaire", "Galien", "sinus droit"],
    o: [["Veines cérébrales internes et basilaires, ampoule de Galien, sinus droit", 1], ["Veines corticales, sinus longitudinal supérieur", 0, "Drainage superficiel."],
      ["Sinus caverneux, sinus pétreux", 0], ["Veines ophtalmiques", 0]],
    e: "Corrigé : les notes écrivent « sinus droit ou veine de Galien » ; ce sont deux structures successives (l'ampoule de Galien se jette dans le sinus droit)." },
  { q: "Drainage des veines corticales.", d: "Veines corticales : vers quels sinus ?",
    r: "Groupe supérieur → sinus longitudinal supérieur.\nGroupe postéro-inférieur → sinus latéral.\nGroupe antéro-inférieur → sinus caverneux.", k: ["longitudinal supérieur|sagittal supérieur|SLS", "latéral|transverse", "caverneux"],
    o: [["Supérieur : SLS ; postéro-inférieur : sinus latéral ; antéro-inférieur : sinus caverneux", 1], ["Toutes vers l'ampoule de Galien", 0, "Drainage profond."],
      ["Supérieur : sinus caverneux ; antéro-inférieur : SLS", 0, "Inversion."], ["Toutes vers le sinus droit", 0]] }] }
];

/* chapitres qui ont des annales (filtres de l'onglet Annales) */
H.ccCas = [...new Set(H.cas.map((c) => c.ch))];

/* toutes les questions sous une même forme (QCM du cours, questions et QCM des annales) ; cc = format CC (cinq propositions, tout ou rien) */
H.questions = function () {
  const multi = (o) => o.filter((x) => x[1]).length > 1;
  const l = H.qcm.map((q) => ({ id: q.id, ch: q.ch, q: q.q, o: q.o, e: q.e || "", m: "", r: "", multi: multi(q.o), cc: q.o.length === 5, src: "cours", cas: null }));
  for (const c of H.cas) {
    c.qs.forEach((x, i) => l.push({ id: c.id + "-" + i, ch: c.ch, q: x.q, o: x.o, e: x.e || "", m: x.m || "", r: x.r, multi: false, cc: false, src: "cas", cas: c }));
    if (c.mq) l.push({ id: c.id + "-m", ch: c.ch, q: c.mq.q, o: c.mq.o, e: c.mq.e || "", m: "", r: "", multi: multi(c.mq.o), cc: c.mq.o.length === 5, src: "cas", cas: c });
  }
  return l;
};
})();
