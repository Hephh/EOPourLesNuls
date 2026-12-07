/* Anatomie du SNC : sujets d'entraînement au CC (30 min) et QCM posés en cours, avec leur corrigé.
   Réponses tirées des corrigés et du cours ; écarts signalés dans e (« À vérifier », « Correction »), jamais corrigés en silence.
   H.sujets : composition des sujets (CC blanc). H.cas : { id, ch, t: titre, pts: barème, sc: consigne, pl: planche liée (schemas.js),
   qs: [{ q, d: déclencheur (recto des cartes), rc: réponse courte (onglet Résumé, sinon r), r: réponse attendue, k: mots-clés (variantes séparées par « | »), o: [texte, bonne,
   pourquoi], e, m }], mq: QCM du sujet { q, o, e } (facultatif) }. Les id ne changent jamais (progression : <id>-0, <id>-1…, <id>-m).
   CC blanc (app.js) : un cas à planche (pl) se fait en légendant la planche (plc : indices des repères demandés, sinon tous) puis
   les questions rédigées cc (indices dans qs) ; un cas sans planche avec cc : questions rédigées ; les autres : leur QCM (mq).
   H.sujets[].regle : notation des QCM, « demi » (1 point si tout est juste, 0,5 avec une erreur ou un oubli) ou « tout » (tout ou rien). */
(function () {
"use strict";
const H = window.ANATSNC;
if (!H) return;

H.sujets = [
  { id: "s1", t: "Sujet 1", duree: 30, regle: "demi", cas: ["s1q1", "s1q2", "s1q3", "s1q4", "s1q5", "s1q6", "s1q7"],
    bareme: "Barème du sujet : deux schémas (9 points), six QCM (6 points), deux questions courtes (5 points) ; QCM : 1 point si tout est juste, 0,5 avec une erreur ou un oubli, 0 au-delà.",
    manque: "Le document disponible contient les deux schémas et cinq QCM (le sixième est coupé, les questions courtes manquent) : note ramenée sur 20." },
  { id: "s2", t: "Sujet 2", duree: 30, regle: "tout", cas: ["s2q1", "s2q2", "s2q3", "s2q4", "s2q5", "s2q6", "s2q7", "s2q8"],
    bareme: "Barème du sujet : deux schémas (8 points), deux questions (6 points), six QCM (6 points, tout ou rien, sans points négatifs).",
    manque: "Le document disponible contient les deux schémas, les deux questions et quatre QCM : note ramenée sur 20." }
];

H.cas = [
/* ---------------- Sujet 1 ---------------- */
{ id: "s1q1", ch: "noyaux", t: "Sujet 1 · Question 1", pts: 5, pl: "coupe-h", cc: [0], sc: "Légender une coupe du cerveau (9 éléments) et nommer le plan de coupe.",
  qs: [
  { q: "Nommer le plan de cette coupe passant par les noyaux gris centraux, face antérieure en haut.", d: "Plan de coupe du schéma du sujet 1 ?", r: "Plan horizontal (transversal, axial).", k: ["horizontal|transversal|axial"],
    o: [["Horizontal (transversal)", 1], ["Frontal (coronal)", 0, "Une coupe frontale montrerait les deux hémisphères côte à côte avec le corps calleux en haut."], ["Sagittal médian", 0, "Un seul hémisphère, face médiale."], ["Parasagittal", 0]] },
  { q: "Légender les neuf éléments de la coupe.", d: "Les 9 légendes de la coupe horizontale ?", r: "Ventricule latéral (corne frontale), thalamus, V3, ventricule latéral (corne occipitale), tête du noyau caudé, putamen, pallidum, capsule interne (bras postérieur), queue du noyau caudé.",
    k: ["frontale", "thalamus", "V3|troisième ventricule|3e ventricule", "occipitale", "tête du noyau caudé|tête", "putamen", "pallidum|pâle", "capsule interne", "queue"],
    o: [["Corne frontale, thalamus, V3, corne occipitale, tête et queue du noyau caudé, putamen, pallidum, capsule interne", 1], ["Corne frontale, hypothalamus, V4, corne temporale, noyau rouge, putamen, claustrum, capsule externe", 0, "Hypothalamus, V4 et noyau rouge ne sont pas dans ce plan."], ["Corps calleux, fornix, épiphyse, cervelet", 0], ["Insula, claustrum, capsule extrême", 0, "Structures latérales, non légendées au sujet 1."]] },
  { q: "Entre quelles structures passe le bras postérieur de la capsule interne ?", d: "Bras postérieur de la capsule interne : entre… ?", r: "Entre le thalamus en dedans et le noyau lenticulaire en dehors.", k: ["thalamus", "lenticulaire|putamen|pallidum"],
    o: [["Thalamus en dedans, noyau lenticulaire en dehors", 1], ["Tête du noyau caudé en dedans, noyau lenticulaire en dehors", 0, "Bras antérieur."], ["Putamen en dedans, claustrum en dehors", 0, "Capsule externe."], ["Thalamus en dehors, V3 en dedans", 0]], m: "Bras antérieur : caudé / lenticulaire ; bras postérieur : thalamus / lenticulaire ; genou entre les deux, au niveau du foramen interventriculaire." }],
  mq: { q: "Sur cette coupe horizontale :", o: [["Le thalamus borde le V3", 1], ["Le putamen est en dehors du pallidum", 1], ["La tête du noyau caudé borde la corne frontale du ventricule latéral", 1],
    ["Le pallidum est en dehors du putamen", 0, "En dedans : le putamen est la partie externe du noyau lenticulaire."], ["La capsule interne sépare le putamen du pallidum", 0, "Elle sépare le noyau lenticulaire du noyau caudé et du thalamus."]], e: "" } },
{ id: "s1q2", ch: "tronc", t: "Sujet 1 · Question 2", pts: 4, pl: "cours-ventricules", cc: [0], sc: "Légender le schéma (7 éléments) et lui donner un titre.",
  qs: [
  { q: "Donner un titre à ce schéma (cavités projetées sur un encéphale vu de profil).", d: "Titre du schéma 2 du sujet 1 ?", r: "Les ventricules cérébraux (système ventriculaire), vue latérale.", k: ["ventricule"],
    o: [["Les ventricules cérébraux, vue latérale", 1], ["Les sinus veineux de la dure-mère", 0], ["Les citernes sous-arachnoïdiennes", 0], ["Le système limbique", 0]] },
  { q: "Légender : foramen, corps, cornes et cavités du système ventriculaire.", d: "Les 7 légendes des ventricules (sujet 1) ?", r: "Foramen interventriculaire (de Monro), corps du ventricule latéral, corne frontale, V3, corne temporale, aqueduc cérébral (de Sylvius), corne occipitale.",
    k: ["monro|interventriculaire", "corps", "frontale", "V3|troisième ventricule|3e ventricule", "temporale", "aqueduc|sylvius", "occipitale"],
    o: [["Foramen interventriculaire, corps, cornes frontale, temporale et occipitale du ventricule latéral, V3, aqueduc", 1], ["Foramen magnum, sinus droit, V4, canal central", 0], ["Corne sphénoïdale, carrefour, V2", 0], ["Citerne magna, aqueduc, sinus sagittal", 0]] },
  { q: "Par où chaque ventricule latéral communique-t-il avec le V3 ?", d: "Communication ventricule latéral → V3 ?", r: "Par le foramen interventriculaire (trou de Monro).", k: ["monro|interventriculaire"],
    o: [["Le foramen interventriculaire (de Monro)", 1], ["L'aqueduc cérébral (de Sylvius)", 0, "Il relie le V3 au V4."], ["Le canal central", 0, "Il prolonge le V4 dans la moelle."], ["Le foramen magnum", 0, "Orifice de l'os occipital."]] }],
  mq: { q: "Le système ventriculaire :", o: [["L'aqueduc cérébral relie le V3 au V4", 1], ["Le V4 se prolonge par le canal central de la moelle", 1], ["La corne temporale descend dans le lobe temporal", 1],
    ["Le V3 est situé dans le télencéphale", 0, "Dans le diencéphale, entre les deux thalamus."], ["Les ventricules latéraux s'ouvrent directement dans le V4", 0, "Par l'intermédiaire du V3 et de l'aqueduc."]], e: "" } },
{ id: "s1q3", ch: "diencephale", t: "Sujet 1 · Question 3", pts: 1, sc: "QCM : le thalamus.",
  qs: [
  { q: "Situer le thalamus.", d: "Situation du thalamus ?", rc: "Diencéphale ; paroi latérale du V3, en dedans du bras postérieur de la capsule interne et du noyau lenticulaire.", r: "Noyau de substance grise du diencéphale, de part et d'autre du V3 (il en forme la paroi latérale), en dedans du bras postérieur de la capsule interne et du noyau lenticulaire.", k: ["diencéphale", "V3|troisième ventricule", "capsule interne|lenticulaire"],
    o: [["Diencéphale, paroi latérale du V3, en dedans de la capsule interne", 1], ["Mésencéphale, autour de l'aqueduc", 0], ["Télencéphale, en dehors de la capsule externe", 0, "C'est la place du claustrum."], ["Plancher du V3, en arrière du chiasma", 0, "Hypothalamus."]] }],
  mq: { q: "Le thalamus :", o: [["Est un noyau de substance grise", 1], ["Est mésencéphalique", 0, "Diencéphalique."], ["Est en dedans du V3", 0, "En dehors : le V3 est entre les deux thalamus."], ["Est en dedans du noyau lenticulaire", 1], ["Est en dehors de la capsule externe", 0, "En dedans de la capsule interne ; la capsule externe est en dehors du noyau lenticulaire."]], e: "Réponses : a et d." } },
{ id: "s1q4", ch: "tronc", t: "Sujet 1 · Question 4", pts: 1, sc: "QCM : face postérieure du tronc cérébral.",
  qs: [
  { q: "Quel nerf crânien émerge de la face postérieure du tronc cérébral ?", d: "Seul nerf crânien de la face postérieure du TC ?", r: "Le nerf trochléaire (IV), sous les colliculus inférieurs ; il contourne ensuite le pédoncule cérébral.", k: ["trochléaire|pathétique|IV|4"],
    o: [["Le IV (trochléaire)", 1], ["Le III (oculomoteur)", 0, "Fosse interpédonculaire, face antérieure."], ["Le VI (abducens)", 0, "Sillon bulbo-pontique."], ["Le XII (hypoglosse)", 0, "Sillon pré-olivaire."]], m: "Le IV est le seul nerf crânien à sortir en arrière (et à croiser la ligne médiane)." }],
  mq: { q: "La face postérieure du tronc cérébral :", o: [["Laisse voir le V4", 1], ["Porte les olives, reliefs du métencéphale", 0, "Les olives sont sur la face antérieure du bulbe (myélencéphale)."], ["Laisse voir les trois pédoncules cérébelleux", 1],
    ["Montre les pédoncules cérébraux délimitant un espace triangulaire où apparaissent les corps mamillaires", 0, "Face antérieure (fosse interpédonculaire)."], ["Montre l'émergence du 4e nerf crânien", 1]], e: "Réponses : a, c et e." } },
{ id: "s1q5", ch: "noyaux", t: "Sujet 1 · Question 5", pts: 1, sc: "QCM : fibres de la substance blanche.",
  qs: [
  { q: "Quels sont les trois types de fibres de la substance blanche des hémisphères ?", d: "Trois types de fibres de la substance blanche ?", rc: "Association (même hémisphère), commissurales (entre les deux : corps calleux), projection (cortex ↔ centres sous-jacents : capsule interne).", r: "Fibres d'association (même hémisphère), commissurales (relient les deux hémisphères : corps calleux, commissures) et de projection (cortex ↔ centres sous-jacents : capsule interne, faisceau cortico-spinal).", k: ["association|associative", "commissur", "projection"],
    o: [["Association, commissurales, projection", 1], ["Afférentes, efférentes, mixtes", 0], ["Myélinisées, amyéliniques, mixtes", 0], ["Pyramidales, extrapyramidales, cérébelleuses", 0]], m: "« A-C-P » : Associer dans l'hémisphère, Croiser entre hémisphères, Projeter vers le bas." }],
  mq: { q: "Les fibres de substance blanche :", o: [["Associatives : relient des régions du même hémisphère", 1], ["Commissurales : relient des gyri du même hémisphère", 0, "Elles relient les deux hémisphères."], ["De projection : forment le corps calleux", 0, "Le corps calleux est commissural."],
    ["Cortico-spinales : fibres de projection", 1], ["Associatives : forment le corps calleux", 0, "Commissurales."]], e: "Réponses : a et d." } },
{ id: "s1q6", ch: "lobes", t: "Sujet 1 · Question 6", pts: 1, sc: "QCM : limites des lobes.",
  qs: [
  { q: "Quelles sont les limites antérieure et postérieure du lobe pariétal (face latérale) ?", d: "Limites du lobe pariétal ?", rc: "Avant : sillon central ; arrière : sillon pariéto-occipital ; bas : sillon latéral.", r: "En avant le sillon central (scissure de Rolando), en arrière le sillon pariéto-occipital (et sa ligne de prolongement), en bas le sillon latéral.", k: ["central|rolando", "pariéto-occipital|parieto-occipital"],
    o: [["Sillon central en avant, sillon pariéto-occipital en arrière", 1], ["Sillon latéral en avant, sillon calcarin en arrière", 0], ["Sillon précentral en avant, sillon cingulaire en arrière", 0], ["Sillon central en arrière, sillon latéral en avant", 0]] }],
  mq: { q: "Les lobes du cerveau :", o: [["Le pariétal est limité en avant par la scissure centrale et en arrière par le sillon pariéto-occipital", 1], ["L'insulaire est au fond de la scissure latérale", 1],
    ["Le limbique est l'insulaire", 0, "Deux lobes distincts : insula au fond du sillon latéral, lobe limbique sur la face médiale autour du corps calleux."], ["Le temporal est limité en bas par le sillon bulbo-protubérantiel", 0, "Ce sillon sépare le bulbe du pont."], ["Le frontal est limité en arrière par la scissure calcarine", 0, "Par le sillon central ; le sillon calcarin est occipital."]], e: "Réponses : a et b." } },
{ id: "s1q7", ch: "tronc", t: "Sujet 1 · Question 7", pts: 1, sc: "QCM : le cervelet.",
  qs: [
  { q: "Par quoi le cervelet est-il attaché au tronc cérébral ?", d: "Attache du cervelet au tronc cérébral ?", r: "Par trois paires de pédoncules cérébelleux : supérieurs (mésencéphale), moyens (pont) et inférieurs (bulbe).", k: ["pédoncule", "supérieur|moyen|inférieur"],
    o: [["Trois paires de pédoncules cérébelleux (supérieurs, moyens, inférieurs)", 1], ["Les pédoncules cérébraux", 0, "Ils relient le cerveau au tronc cérébral."], ["La tente du cervelet", 0, "Repli de dure-mère au-dessus du cervelet."], ["Le vermis", 0, "Partie médiane du cervelet."]] }],
  mq: { q: "Le cervelet :", o: [["Intervient dans le mouvement et l'équilibre", 1], ["Présente en partie antérieure le noyau flocculo-nodulaire", 1, "Juste au corrigé. À vérifier : il s'agit du lobe flocculo-nodulaire, pas d'un noyau."], ["Est attaché au tronc cérébral par les pédoncules cérébelleux supérieurs, moyens et inférieurs", 1],
    ["Est centré sur le V3", 0, "Il est en arrière du V4, dont il forme le toit."], ["A pour noyaux propres le noyau rouge et les noyaux amygdaliens", 0, "Noyau rouge : mésencéphale ; amygdale : télencéphale. Noyaux du cervelet : dentelé, emboliforme, globuleux, fastigial."]], e: "Réponses : a, b et c." } },

/* ---------------- Sujet 2 ---------------- */
{ id: "s2q1", ch: "cerveau", t: "Sujet 2 · Question 1", pts: 5.5, pl: "cours-sagittal", cc: [], sc: "Légender une coupe sagittale du cerveau et de la boîte crânienne (a à m).",
  qs: [
  { q: "Légender les treize éléments (a à m) de la coupe sagittale.", d: "Les 13 légendes de la coupe sagittale (sujet 2) ?", r: "a hypothalamus, b chiasma optique, c hypophyse, d sinus frontal, e pédoncules cérébraux, f pont, g bulbe rachidien, h cortex cérébral, i V3, j corps calleux, k sinus sphénoïdal, l tente du cervelet, m cervelet.",
    k: ["hypothalamus", "chiasma", "hypophyse", "sinus frontal", "pédoncule", "pont|protubérance", "bulbe|moelle allongée", "cortex", "V3|troisième ventricule|3e ventricule", "corps calleux", "sphénoïdal", "tente", "cervelet"],
    o: [["Hypothalamus, chiasma, hypophyse, sinus frontal et sphénoïdal, pédoncules cérébraux, pont, bulbe, cortex, V3, corps calleux, tente du cervelet, cervelet", 1], ["Thalamus, nerf optique, épiphyse, sinus maxillaire, pont, cervelet", 0], ["Hypothalamus, chiasma, hypophyse, faux du cerveau, sinus droit, V4", 0], ["Insula, claustrum, capsule interne, putamen", 0, "Structures d'une coupe horizontale."]] },
  { q: "Quel repli de dure-mère sépare le cervelet des lobes occipitaux ?", d: "Repli dural entre cervelet et lobes occipitaux ?", r: "La tente du cervelet.", k: ["tente"],
    o: [["La tente du cervelet", 1], ["La faux du cerveau", 0, "Entre les deux hémisphères."], ["La faux du cervelet", 0, "Entre les deux hémisphères cérébelleux."], ["La tente de l'hypophyse", 0, "Diaphragme sellaire, au-dessus de l'hypophyse."]] },
  { q: "Où se loge l'hypophyse et comment est-elle reliée à l'hypothalamus ?", d: "Loge de l'hypophyse et lien avec l'hypothalamus ?", rc: "Selle turcique du sphénoïde ; tige pituitaire (infundibulum).", r: "Dans la selle turcique du sphénoïde (le sinus sphénoïdal est en dessous), reliée à l'hypothalamus par la tige pituitaire (infundibulum), en arrière du chiasma optique.", k: ["selle turcique|sphénoïde", "tige|infundibulum"],
    o: [["Selle turcique du sphénoïde, tige pituitaire", 1], ["Fosse cérébelleuse de l'occipital, pédoncule", 0], ["Lame criblée de l'ethmoïde, bulbe olfactif", 0], ["Sinus frontal, fornix", 0]] }],
  mq: { q: "Sur une coupe sagittale médiane :", o: [["Le chiasma optique est en avant de la tige pituitaire", 1], ["L'hypothalamus forme le plancher du V3", 1], ["Le sinus sphénoïdal est sous la selle turcique", 1],
    ["Le pont est en arrière du cervelet", 0, "En avant : le cervelet est en arrière du pont et du bulbe."], ["L'hypophyse est au-dessus du chiasma", 0, "En dessous et en arrière, dans la selle turcique."]], e: "" } },
{ id: "s2q2", ch: "tronc", t: "Sujet 2 · Question 2", pts: 2.5, pl: "ventricules", plc: [1, 4, 5, 6, 7, 8], cc: [], sc: "Légender le système ventriculaire.",
  qs: [
  { q: "Citer dans l'ordre les cavités traversées par le LCR, des ventricules latéraux jusqu'à la moelle.", d: "Trajet du LCR dans les ventricules ?", rc: "Ventricules latéraux → foramens de Monro → V3 → aqueduc de Sylvius → V4 → canal central.", r: "Ventricules latéraux, foramens interventriculaires (de Monro), V3, aqueduc cérébral (de Sylvius), V4, canal central de la moelle (le V4 s'ouvre aussi dans l'espace sous-arachnoïdien).",
    k: ["latéra", "monro|interventriculaire", "V3|troisième|3e", "aqueduc|sylvius", "V4|quatrième|4e", "canal central|épendyme"],
    o: [["Ventricules latéraux, foramens interventriculaires, V3, aqueduc, V4, canal central", 1], ["V3, ventricules latéraux, aqueduc, V4", 0, "Le LCR des ventricules latéraux passe d'abord dans le V3."], ["Ventricules latéraux, aqueduc, V3, V4", 0, "L'aqueduc est entre V3 et V4."], ["V4, aqueduc, V3, ventricules latéraux, canal central", 0]], m: "« Les Mots Trois Avant Quatre Cent » : Latéraux, Monro, V3, Aqueduc, V4, Canal central." }],
  mq: { q: "Le V4 :", o: [["Est situé entre le tronc cérébral en avant et le cervelet en arrière", 1], ["Communique avec le V3 par l'aqueduc cérébral", 1], ["Se prolonge vers le bas par le canal central", 1],
    ["Est situé dans le diencéphale", 0, "Rhombencéphale (pont et bulbe) ; le V3 est diencéphalique."], ["Communique directement avec les ventricules latéraux", 0, "Par l'intermédiaire du V3 et de l'aqueduc."]], e: "" } },
{ id: "s2q3", ch: "lobes", t: "Sujet 2 · Question 3", pts: 3, cc: [0], sc: "Citer les éléments du système limbique.",
  qs: [
  { q: "Citer les éléments du système limbique.", d: "Éléments du système limbique ?", rc: "Gyrus subcalleux, gyrus cingulaire, partie antéro-interne du gyrus parahippocampique (T5), hippocampe, fornix.", r: "Gyrus subcalleux, gyrus cingulaire (entre le sillon cingulaire et le bord dorsal du corps calleux), partie antéro-interne du gyrus parahippocampique (T5 : rhinencéphale), hippocampe, fornix.",
    k: ["subcalleux|sub-calleux|sous-calleux", "cingulaire", "parahippocamp|para-hippocamp|T5", "hippocampe", "fornix|trigone"],
    o: [["Gyrus subcalleux, cingulaire, parahippocampique, hippocampe, fornix", 1], ["Insula, claustrum, putamen, pallidum", 0, "Insula et noyaux gris centraux."], ["Thalamus, hypothalamus, épiphyse", 0, "Diencéphale."], ["Gyrus précentral, postcentral et angulaire", 0, "Face latérale."]],
    e: "À vérifier : la diapositive décrit le fornix comme une intercommunication entre tubercules mamillaires et noyaux amygdaliens ; le cours 3 et les manuels : faisceau de l'hippocampe vers le tubercule mamillaire.", m: "Autour du corps calleux, d'avant en arrière puis en bas : subcalleux, cingulaire, parahippocampique ; dedans : hippocampe, relié par le fornix." },
  { q: "Où se situe le gyrus cingulaire ?", d: "Situation du gyrus cingulaire ?", r: "Sur la face médiale de l'hémisphère, entre le sillon cingulaire et le bord dorsal du corps calleux.", k: ["cingulaire", "corps calleux"],
    o: [["Face médiale, entre sillon cingulaire et corps calleux", 1], ["Face latérale, au-dessus du sillon latéral", 0], ["Face inférieure, le long du sillon collatéral", 0, "Gyrus parahippocampique."], ["Au fond du sillon latéral", 0, "Insula."]] }],
  mq: { q: "Le système limbique :", o: [["Comprend le gyrus cingulaire", 1], ["Comprend l'hippocampe", 1], ["Comprend le fornix", 1],
    ["Comprend l'insula", 0, "Lobe insulaire, au fond du sillon latéral."], ["Comprend le noyau lenticulaire", 0, "Noyau gris central."]], e: "" } },
{ id: "s2q4", ch: "diencephale", t: "Sujet 2 · Question 4", pts: 3, cc: [0], sc: "Citer d'avant en arrière les éléments du plancher du V3.",
  qs: [
  { q: "Citer d'avant en arrière les éléments du plancher du V3.", d: "Plancher du V3, d'avant en arrière ?", rc: "Chiasma, tige pituitaire, tubercules mamillaires, tegmentum, aqueduc.", r: "Chiasma optique, infundibulum (tige pituitaire), tubercules mamillaires, tegmentum du mésencéphale, abouchement de l'aqueduc cérébral (de Sylvius).",
    k: ["chiasma", "infundibulum|tige", "mamillaire", "tegmentum|calotte", "aqueduc|sylvius"],
    o: [["Chiasma optique, tige pituitaire, tubercules mamillaires, tegmentum, aqueduc", 1], ["Tubercules mamillaires, chiasma, tige pituitaire, aqueduc", 0, "Le chiasma est le plus antérieur."], ["Lame terminale, commissure antérieure, fornix", 0, "Paroi antérieure du V3."], ["Thalamus, adhérence interthalamique, sillon hypothalamique", 0, "Parois latérales."]],
    m: "« Chez Tante Marie, Tout Arrive » : Chiasma, Tige, Mamillaires, Tegmentum, Aqueduc." }],
  mq: { q: "Le plancher du V3 :", o: [["Commence en avant par le chiasma optique", 1], ["Porte les tubercules mamillaires en arrière de la tige pituitaire", 1], ["Reçoit en arrière l'abouchement de l'aqueduc cérébral", 1],
    ["Est formé par les thalamus", 0, "Ils forment les parois latérales."], ["Porte l'épiphyse", 0, "Paroi postérieure (épithalamus)."]], e: "" } },
{ id: "s2q5", ch: "bases", t: "Sujet 2 · Question 5", pts: 1, sc: "QCM : le neurone.",
  qs: [
  { q: "Quel est le sens de circulation de l'influx dans un neurone ?", d: "Polarisation du neurone ?", rc: "Dendrites → corps cellulaire → axone → terminaisons.", r: "Dendrites (réception) → corps cellulaire → axone (conduction du PA) → terminaisons (libération des neurotransmetteurs) : le neurone est polarisé.", k: ["dendrite", "axone"],
    o: [["Dendrites, corps cellulaire, axone, terminaisons", 1], ["Axone, corps cellulaire, dendrites", 0], ["Dans les deux sens, indifféremment", 0, "Le neurone est polarisé."], ["Corps cellulaire, dendrites, axone", 0]] }],
  mq: { q: "Le neurone :", o: [["N'est pas polarisé", 0, "Il est polarisé : dendrites → corps cellulaire → axone."], ["Possède un corps cellulaire avec un noyau", 1], ["Transmet le PA par ses dendrites", 0, "Les dendrites reçoivent ; l'axone conduit le PA."],
    ["Est une cellule microgliale", 0, "La microglie est une cellule gliale."], ["Libère des neurotransmetteurs", 1]], e: "Réponses : b et e." } },
{ id: "s2q6", ch: "enveloppes", t: "Sujet 2 · Question 6", pts: 1, sc: "QCM : la moelle épinière.",
  qs: [
  { q: "À quel niveau se termine la moelle épinière chez l'adulte ?", d: "Fin de la moelle épinière (adulte) ?", r: "En L1-L2 (cône terminal), prolongée par le filum terminale ; le sac dural descend jusqu'en S2.", k: ["L1|L2"],
    o: [["En L1-L2", 1], ["En S2", 0, "Fin du sac dural et du filum terminale interne."], ["En L5", 0], ["Au coccyx", 0, "Ligament coccygien."]] }],
  mq: { q: "La moelle épinière :", o: [["Fait suite au myélencéphale (bulbe)", 1], ["Est formée de substance blanche et de substance grise", 1], ["Se termine en S2", 0, "S2 : fin du sac dural ; la moelle se termine en L1-L2."], ["Se termine en L5", 0], ["Se termine en L4", 0]], e: "Réponses : a et b." } },
{ id: "s2q7", ch: "cerveau", t: "Sujet 2 · Question 7", pts: 1, sc: "QCM : sillons de la face externe.",
  qs: [
  { q: "Quels sont les trois grands sillons de la face externe (latérale) de l'hémisphère ?", d: "Grands sillons de la face latérale ?", r: "Sillon central (scissure de Rolando), sillon latéral (scissure de Sylvius), sillon pariéto-occipital.", k: ["central|rolando", "latéral|sylvius", "pariéto-occipital|parieto-occipital"],
    o: [["Central, latéral, pariéto-occipital", 1], ["Central, cingulaire, calcarin", 0, "Cingulaire et calcarin : face médiale."], ["Latéral, collatéral, olfactif", 0, "Collatéral et olfactif : face inférieure."], ["Précentral, postcentral, calleux", 0]] }],
  mq: { q: "La face externe de l'hémisphère est divisée par :", o: [["Le sillon pariéto-occipital", 1], ["Le sillon cingulaire", 0, "Face médiale."], ["Le sillon calcarin", 0, "Face médiale du lobe occipital."], ["La scissure centrale (de Rolando)", 1], ["La scissure latérale (de Sylvius)", 1]], e: "Réponses : a, d et e." } },
{ id: "s2q8", ch: "enveloppes", t: "Sujet 2 · Question 8", pts: 1, sc: "QCM : les méninges.",
  qs: [
  { q: "Citer les méninges de dehors en dedans et l'espace où circule le LCR.", d: "Méninges de dehors en dedans ? Où circule le LCR ?", rc: "Dure-mère, arachnoïde, pie-mère ; LCR dans l'espace sous-arachnoïdien.", r: "Dure-mère, arachnoïde, pie-mère ; le LCR circule dans l'espace sous-arachnoïdien, entre arachnoïde et pie-mère.", k: ["dure", "arachnoïde|arachnoide", "pie", "sous-arachnoïdien|sous arachnoïdien|sous-arachnoidien"],
    o: [["Dure-mère, arachnoïde, pie-mère ; LCR dans l'espace sous-arachnoïdien", 1], ["Pie-mère, arachnoïde, dure-mère ; LCR dans l'espace épidural", 0], ["Dure-mère, pie-mère, arachnoïde ; LCR sous la pie-mère", 0], ["Arachnoïde, dure-mère, pie-mère ; LCR dans l'espace sous-dural", 0]], m: "« DAP » de dehors en dedans : Dure, Arachnoïde, Pie (la pie colle au cerveau)." }],
  mq: { q: "Les méninges :", o: [["La pie-mère se prolonge par le filum terminale qui s'insère sur le coccyx", 0, "Faux au corrigé : le filum terminale s'arrête vers S2 ; le ligament coccygien le prolonge jusqu'au coccyx."], ["La dure-mère est avasculaire et non innervée", 0, "Elle est vascularisée et innervée."],
    ["L'espace sous-arachnoïdien est entre la pie-mère et l'arachnoïde", 1], ["La faux du cervelet est formée par le feuillet interne de la dure-mère", 1], ["Le LCR circule dans l'espace épidural", 0, "Dans l'espace sous-arachnoïdien et les ventricules."]], e: "Réponses : c et d." } },

/* ---------------- QCM posés en cours ---------------- */
{ id: "cq1", ch: "tronc", t: "QCM du cours · Tronc cérébral", sc: "QCM posé en cours (« À vous de jouer »).", qs: [],
  mq: { q: "Le tronc cérébral :", o: [["Comprend de haut en bas le métencéphale, le pont et la moelle allongée", 0, "De haut en bas : mésencéphale, pont (métencéphale), moelle allongée (myélencéphale)."], ["Se continue en haut avec la moelle épinière par la moelle allongée", 0, "En bas avec la moelle épinière ; en haut avec le diencéphale."],
    ["A pour partie inférieure le bulbe, ou thalamus", 0, "Bulbe = moelle allongée ; le thalamus est diencéphalique."], ["Reçoit sur sa face postérieure l'insertion du cervelet", 1, "Par les pédoncules cérébelleux."], ["A pour niveau moyen le pont, ou mésencéphale", 0, "Le pont est le métencéphale."]], e: "Réponse : d." } },
{ id: "cq2", ch: "bases", t: "QCM du cours · Macroglie", sc: "QCM posé en cours.", qs: [],
  mq: { q: "Sont des cellules macrogliales du SNC :", o: [["Les cellules de Schwann", 0, "Cellules gliales du SNP (classées dans la macroglie du SNP par certains manuels)."], ["Les astrocytes", 1], ["Les neurones", 0], ["Les oligodendrocytes", 1], ["Les macrophages", 0, "La microglie joue ce rôle, mais ce n'est pas de la macroglie."]], e: "Réponses : b et d." } },
{ id: "cq3", ch: "enveloppes", t: "QCM du cours · Base du crâne", sc: "QCM posé en cours.", qs: [],
  mq: { q: "Participent à la base du crâne :", o: [["Le frontal", 1], ["Le pariétal", 0, "Os de la voûte."], ["L'occipital", 1], ["Le temporal", 1, "Par le rocher. À vérifier : la liste du cours cite frontal, ethmoïde, sphénoïde et occipital, sans le temporal."], ["Le sphénoïde", 1]], e: "Réponses : a, c, d et e." } },
{ id: "cq4", ch: "enveloppes", t: "QCM du cours · Méninges", sc: "QCM posé en cours.", qs: [],
  mq: { q: "Les méninges :", o: [["Entourent uniquement la boîte crânienne", 0, "Elles entourent l'encéphale et la moelle épinière."], ["La dure-mère est la plus interne", 0, "La plus externe."], ["La pie-mère est entre l'os et la dure-mère", 0, "La pie-mère est la plus interne, au contact du tissu nerveux."],
    ["L'arachnoïde est la plus interne", 0, "Intermédiaire."], ["La pie-mère se termine par le filum terminale", 1]], e: "Réponse : e." } },
{ id: "cq5", ch: "cerveau", t: "QCM du cours · Cortex cérébral", sc: "QCM posé en cours.", qs: [],
  mq: { q: "Le cortex cérébral :", o: [["Est situé à la périphérie du cerveau", 1], ["Est formé de substance blanche", 0, "De substance grise."], ["Est formé d'axones", 0, "Surtout de corps cellulaires ; les axones myélinisés forment la substance blanche."], ["Appartient au mésencéphale", 0, "Au télencéphale."], ["Est plissé en gyri et recouvert de pie-mère", 1]], e: "Réponses : a et e." } },
{ id: "cq6", ch: "cerveau", t: "QCM du cours · Scissures", sc: "QCM posé en cours.", qs: [],
  mq: { q: "Les scissures :", o: [["La scissure de Sylvius sépare les lobes frontal et pariétal", 0, "C'est le sillon central ; la scissure de Sylvius sépare le lobe temporal des lobes frontal et pariétal."], ["La scissure latérale marque la jonction entre lobes temporal et frontal", 1],
    ["La scissure centrale est la scissure calcarine", 0, "Centrale = Rolando ; calcarine = face médiale du lobe occipital."], ["La scissure de Rolando laisse voir l'insula", 0, "L'insula apparaît en écartant les lèvres du sillon latéral."], ["La scissure de Rolando sépare les gyri précentral et postcentral", 1]], e: "Réponses : b et e." } },
{ id: "cq7", ch: "lobes", t: "QCM du cours · Aires primaires", sc: "QCM posé en cours.", qs: [],
  mq: { q: "Les aires primaires :", o: [["Aire olfactive : lobe occipital", 0, "Lobe temporal (face médiale, uncus)."], ["Aire visuelle : lobe temporal", 0, "Lobe occipital, de part et d'autre du sillon calcarin."], ["Aire motrice : lobe frontal", 1, "Gyrus précentral."],
    ["Aire sensitive : lobe insulaire", 0, "Lobe pariétal, gyrus postcentral."], ["Aire gustative : lobe pariétal", 1, "Selon le cours (pied du gyrus postcentral) ; les manuels y associent aussi l'insula."]], e: "Réponses : c et e." } },
{ id: "cq8", ch: "lobes", t: "QCM du cours · Lobes", sc: "QCM posé en cours.", qs: [],
  mq: { q: "Les lobes :", o: [["Le frontal est limité en arrière par la scissure calcarine", 0, "Par le sillon central."], ["Le pariétal est limité en avant par la scissure centrale et en arrière par le sillon pariéto-occipital", 1],
    ["Le temporal est limité en bas par la scissure latérale", 0, "En haut."], ["L'insulaire est au fond de la scissure latérale", 1], ["Le limbique est l'insulaire", 0, "Deux lobes distincts."]], e: "Réponses : b et d." } }
];

/* chapitres qui ont des annales (filtres de l'onglet Annales) */
H.ccCas = [...new Set(H.cas.map((c) => c.ch))];

/* toutes les questions sous une même forme (QCM du cours, questions et QCM des annales) */
H.questions = function () {
  const multi = (o) => o.filter((x) => x[1]).length > 1;
  const l = H.qcm.map((q) => ({ id: q.id, ch: q.ch, q: q.q, o: q.o, e: q.e || "", m: "", r: "", multi: multi(q.o), src: "cours", cas: null }));
  for (const c of H.cas) {
    c.qs.forEach((x, i) => l.push({ id: c.id + "-" + i, ch: c.ch, q: x.q, o: x.o, e: x.e || "", m: x.m || "", r: x.r, multi: false, src: "cas", cas: c }));
    if (c.mq) l.push({ id: c.id + "-m", ch: c.ch, q: c.mq.q, o: c.mq.o, e: c.mq.e || "", m: "", r: "", multi: multi(c.mq.o), src: "cas", cas: c });
  }
  return l;
};
})();
