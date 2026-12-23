/* Physiologie endocrinienne, urinaire et reproduction (P2) : questions d'annales, reprises souvent d'une année à l'autre.
   Réponses rédigées à partir des réponses qui circulent entre étudiants et du cours ; réponses fausses ou incomplètes : champ e, qui commence
   par « Corrigé : » ou « Correction : ». Barème inconnu : aucun point affiché.
   { id, ch, t: titre (« Thème · Question N »), sc: sujet en quelques mots, en: énoncé complet quand la question a plusieurs parties,
     qs: [{ q, d: déclencheur (recto des cartes), rc: réponse courte (onglet Résumé, sinon r), r: réponse attendue,
       k: mots-clés (variantes séparées par « | » ; « 3:a|b/c|d » = trois éléments attendus
       parmi la liste, synonymes séparés par « / »), o: [texte, bonne, pourquoi], e, m }],
     mq: question à plusieurs réponses { q, o, e } }.
   Les id ne changent jamais et ne contiennent pas de tiret (progression : <id>-0, <id>-1…, <id>-m). */
(function () {
"use strict";
const H = window.PHYSIOENDOC;
if (!H) return;

/* thèmes des annales : lettre des identifiants → nom court */
H.themes = { e: "Endocrinien", u: "Urinaire", m: "Masculin", f: "Féminin" };

H.cas = [
/* ================================================================ système endocrinien */
{ id: "e1", ch: "glandes", t: "Endocrinien · Question 1", sc: "ADH : production, libération, action.",
  en: "Quels sont le lieu de production de l'ADH, son lieu de sécrétion, son lieu d'action, son mode d'action et sa conséquence clinique ?",
  qs: [
  { q: "Où l'ADH est-elle produite, et où est-elle libérée ?", d: "ADH : lieu de production, lieu de libération ?",
    r: "Produite par des neurones de l'hypothalamus. Stockée, puis libérée dans le sang, par la neurohypophyse (lobe postérieur de l'hypophyse).",
    k: ["hypothalamus", "neurohypophyse|post hypophyse|posthypophyse|lobe postérieur"],
    o: [["Produite par l'hypothalamus, libérée par la neurohypophyse", 1], ["Produite et libérée par la neurohypophyse", 0, "La neurohypophyse ne fabrique pas d'hormone."], ["Produite par l'hypothalamus, libérée par l'adénohypophyse", 0, "L'adénohypophyse fabrique ses propres hormones."], ["Produite et libérée par la corticosurrénale", 0, "Aldostérone."]],
    m: "L'hypothalamus fabrique, la neurohypophyse garde et libère : un réservoir." },
  { q: "Où et comment l'ADH agit-elle ?", d: "ADH : lieu et mode d'action ?",
    r: "Sur le tubule collecteur (canal collecteur) du rein. Elle augmente sa perméabilité à l'eau, par la mise en place de canaux à eau (aquaporines) : l'eau est réabsorbée.",
    k: ["collecteur", "perméabilité|aquaporine|réabsor"],
    o: [["Tubule collecteur : elle le rend perméable à l'eau", 1], ["Tubule contourné proximal : elle réabsorbe le glucose", 0], ["Tubule contourné distal : elle échange Na⁺ contre K⁺", 0, "Aldostérone."], ["Glomérule : elle augmente la filtration", 0]] },
  { q: "Quelle est la conséquence clinique ?", d: "ADH : conséquence clinique ?",
    r: "La diurèse diminue : urine peu abondante et concentrée. L'eau retenue ramène l'osmolarité du plasma à la normale.",
    k: ["diurèse|volume d'urine|moins d'urine|peu abondante", "concentr|osmolarité|eau"],
    o: [["Diurèse diminuée, urine concentrée", 1], ["Diurèse augmentée, urine diluée", 0, "Effet de l'absence d'ADH."], ["Glycosurie", 0, "Présence de glucose dans l'urine : autre mécanisme."], ["Baisse de la pression artérielle", 0, "L'eau retenue la soutient."]],
    e: "Le corrigé qui circule donne ici le stimulus (hausse de l'osmolarité du plasma) à la place de la conséquence. Les deux sont à savoir." }],
  mq: { q: "À propos de l'ADH :", o: [["Elle est produite dans l'hypothalamus", 1], ["Elle est libérée par la neurohypophyse", 1], ["Elle agit sur le tubule collecteur", 1], ["Elle augmente la diurèse", 0, "Elle la diminue : hormone antidiurétique."], ["Elle est stimulée par une baisse de l'osmolarité du plasma", 0, "Par une hausse."]], e: "" } },

{ id: "e2", ch: "hormones", t: "Endocrinien · Question 2", sc: "Rôle du système endocrinien.",
  qs: [{ q: "Quel est le rôle principal du système endocrinien ?", d: "Rôle principal du système endocrinien ?",
    r: "Le maintien de l'homéostasie, avec le système nerveux.", k: ["homéostasie"],
    o: [["Le maintien de l'homéostasie", 1], ["La croissance uniquement", 0, "Un de ses effets, pas son rôle principal."], ["La digestion", 0], ["La commande des mouvements", 0, "Système nerveux."]] }] },

{ id: "e3", ch: "hormones", t: "Endocrinien · Question 3", sc: "Glandes endocrines et organes à activité endocrine.",
  en: "Citer trois glandes endocrines et deux organes ou tissus qui possèdent aussi une activité endocrine.",
  qs: [
  { q: "Citer trois glandes endocrines.", d: "Trois glandes endocrines ?",
    r: "Trois parmi : thyroïde, parathyroïdes, surrénales, hypophyse, glande pinéale.", k: ["3:parathyroïd|surrénal|hypophyse|pinéale/épiphyse|thyroïde"],
    o: [["Thyroïde, surrénales, parathyroïdes", 1], ["Glandes salivaires, sudoripares et sébacées", 0, "Exocrines."], ["Foie, vésicule biliaire, pancréas exocrine", 0], ["Prostate, vésicules séminales, glandes bulbo-urétrales", 0, "Exocrines."]] },
  { q: "Citer deux organes ou tissus qui ont aussi une activité endocrine.", d: "Deux organes à activité endocrine ?",
    r: "Deux parmi : ovaires, testicules, pancréas, hypothalamus, reins, cœur, tube digestif, foie, tissu adipeux, placenta.", k: ["2:ovaire|testicule|pancréas|hypothalamus|rein|cœur/coeur|estomac/intestin/digestif|foie|adipeux|placenta|thymus|peau"],
    o: [["Ovaires et testicules", 1], ["Glandes sudoripares et salivaires", 0, "Exocrines seulement."], ["Vessie et uretères", 0, "Voies urinaires, sans rôle endocrine au cours."], ["Trachée et œsophage", 0]] }],
  mq: { q: "Ont une activité endocrine :", o: [["La thyroïde", 1], ["L'ovaire", 1], ["Le rein", 1, "EPO, forme active de la vitamine D."], ["La glande salivaire", 0, "Exocrine."], ["La vessie", 0]], e: "" } },

{ id: "e4", ch: "hormones", t: "Endocrinien · Question 4", sc: "Définition d'une hormone.",
  qs: [{ q: "Définir ce qu'est une hormone.", d: "Définition d'une hormone ?",
    r: "Messager chimique qui, libéré dans une partie du corps, régule l'activité de cellules situées dans diverses autres parties de l'organisme.",
    k: ["messager|substance chimique", "libér|sécrét", "régul|modifi", "cellule", "autres parties|autre partie|à distance|éloign"],
    o: [["Messager chimique libéré dans une partie du corps, qui régule l'activité de cellules d'autres parties", 1], ["Protéine qui transporte l'oxygène", 0, "Hémoglobine."], ["Signal électrique de l'axone", 0, "Potentiel d'action."], ["Enzyme du tube digestif", 0]],
    e: "Définition à savoir par cœur d'après les notes de cours.", m: "Quatre mots à placer : messager, libéré ici, régule, cellules ailleurs." }] },

{ id: "e5", ch: "hormones", t: "Endocrinien · Question 5", sc: "Hormones liposolubles et hydrosolubles.",
  en: "Quelles sont les différences principales entre les hormones liposolubles et les hormones hydrosolubles (circulation et cibles) ?",
  qs: [
  { q: "Comment circulent-elles dans le sang ?", d: "Lipo ou hydrosolubles : circulation ?",
    r: "Hydrosolubles : circulent librement dans le plasma, milieu aqueux. Liposolubles : liées à des protéines de transport.",
    k: ["libre", "protéine de transport|protéines de transport|protéine"],
    o: [["Hydrosolubles libres ; liposolubles liées à des protéines de transport", 1], ["Hydrosolubles liées à des protéines ; liposolubles libres", 0, "Inversion."], ["Toutes libres dans le plasma", 0], ["Toutes dans les globules rouges", 0]] },
  { q: "Où se trouvent leurs récepteurs ?", d: "Lipo ou hydrosolubles : place des récepteurs ?",
    r: "Hydrosolubles : à la surface de la cellule cible, sur la membrane plasmique. Liposolubles : dans le cytoplasme ou dans le noyau.",
    k: ["surface|membrane", "cytoplasme", "noyau"],
    o: [["Hydrosolubles : membrane ; liposolubles : cytoplasme ou noyau", 1], ["Hydrosolubles : noyau ; liposolubles : membrane", 0, "Inversion."], ["Toutes : membrane plasmique", 0], ["Toutes : noyau", 0]],
    m: "Lipo traverse les lipides de la membrane : récepteur dedans. Hydro reste dehors : récepteur dehors." }],
  mq: { q: "Les hormones liposolubles :", o: [["Traversent la bicouche lipidique", 1], ["Circulent liées à des protéines de transport", 1], ["Ont un récepteur dans le cytoplasme ou le noyau", 1], ["Utilisent un second messager", 0, "Hormones hydrosolubles."], ["Comprennent l'insuline", 0, "Hormone hydrosoluble."]], e: "" } },

{ id: "e6", ch: "action", t: "Endocrinien · Question 6", sc: "Mode d'action d'une hormone liposoluble.",
  qs: [{ q: "Décrire brièvement les étapes entre l'arrivée d'une hormone liposoluble et la réponse physiologique de la cellule cible.", d: "Hormone liposoluble : les 4 étapes ?",
    rc: "1. Diffusion dans la cellule. 2. Liaison au récepteur, le complexe modifie l'expression génique. 3. L'ARNm sort du noyau et les ribosomes fabriquent des protéines. 4. Les nouvelles protéines modifient l'activité de la cellule.",
    r: "1. L'hormone diffuse du sang vers la cellule et traverse la bicouche lipidique. 2. Elle se lie à son récepteur, dans le cytoplasme ou le noyau ; le complexe activé modifie l'expression des gènes. 3. L'ARN messager formé quitte le noyau et les ribosomes le traduisent en protéines. 4. Ces nouvelles protéines modifient l'activité de la cellule : c'est la réponse physiologique.",
    k: ["diffus", "récepteur", "expression|gène|génique|ADN", "ARN", "ribosome|protéine", "réponse|activité"],
    o: [["Diffusion, liaison au récepteur et modification de l'expression génique, ARNm et protéines, réponse", 1], ["Liaison à la membrane, second messager, cascade enzymatique, réponse", 0, "Hormone hydrosoluble."], ["Transport par une protéine G, entrée de l'AMPc, réponse", 0], ["Liaison à la membrane, ARNm, second messager, réponse", 0]],
    e: "Annoncé au partiel d'après les notes de cours.", m: "D-R-A-P : Diffusion, Récepteur, ARNm, Protéines." }],
  mq: { q: "Une hormone liposoluble :", o: [["Diffuse à travers la membrane plasmique", 1], ["Forme un complexe avec son récepteur", 1], ["Modifie l'expression des gènes", 1], ["Aboutit à la synthèse de nouvelles protéines", 1], ["Agit en quelques millisecondes", 0, "La synthèse de protéines demande au moins quelques minutes."]], e: "" } },

{ id: "e7", ch: "hormones", t: "Endocrinien · Question 7", sc: "Catégories chimiques d'hormones.",
  qs: [{ q: "Quelles sont les deux catégories chimiques d'hormones ? Donner un exemple pour chacune.", d: "Deux catégories chimiques, un exemple chacune ?",
    r: "Hormones liposolubles, par exemple les hormones stéroïdes (testostérone, cortisol). Hormones hydrosolubles, par exemple les hormones peptidiques (ADH, ocytocine).",
    k: ["liposoluble", "hydrosoluble", "stéroïd|thyroïd|testostérone|cortisol|aldostérone|œstrogène|oestrogène|progestérone|NO", "peptid|protéi|aminé|insuline|ADH|ocytocine|adrénaline"],
    o: [["Liposolubles (stéroïdes) et hydrosolubles (peptidiques)", 1], ["Endocrines et exocrines", 0, "Types de glandes."], ["Circulantes et locales", 0, "Classement selon la distance d'action."], ["Liposolubles (insuline) et hydrosolubles (testostérone)", 0, "Exemples inversés."]],
    e: "Corrigé : le corrigé qui circule écrit « hormone peptique » ; le terme exact est peptidique (peptique se dit de l'estomac)." }],
  mq: { q: "Hormones et catégories exactes :", o: [["Testostérone : liposoluble", 1], ["Hormones thyroïdiennes : liposolubles", 1], ["ADH : hydrosoluble", 1], ["Adrénaline : liposoluble", 0, "Hydrosoluble."], ["Cortisol : hydrosoluble", 0, "Stéroïde : liposoluble."]], e: "" } },

{ id: "e8", ch: "action", t: "Endocrinien · Question 8", sc: "Capacité de réponse d'une cellule cible.",
  qs: [{ q: "La capacité de réponse d'une cellule à une hormone dépend de trois éléments. Lesquels ?", d: "Réponse à une hormone : 3 facteurs ?",
    r: "La quantité de récepteurs de la cellule cible. La concentration de l'hormone dans le sang. L'influence exercée par d'autres hormones.",
    k: ["récepteur", "concentration|taux", "autres hormones|autre hormone|interaction"],
    o: [["Quantité de récepteurs, concentration de l'hormone, influence d'autres hormones", 1], ["Âge, sexe, masse corporelle", 0], ["Pression artérielle, température, pH", 0], ["Taille de la glande, calibre du conduit, débit du sang", 0]],
    e: "Annoncé au partiel d'après les notes de cours.", m: "R-C-A : Récepteurs, Concentration, Autres hormones." }],
  mq: { q: "Interactions entre hormones :", o: [["Permissif : une hormone prépare la pleine action d'une autre", 1], ["Synergique : l'effet commun est plus intense que chaque effet seul", 1], ["Antagoniste : les effets s'opposent", 1], ["Insuline et glucagon sont synergiques", 0, "Antagonistes."], ["Un effet permissif détruit l'autre hormone", 0]], e: "" } },

{ id: "e9", ch: "action", t: "Endocrinien · Question 9", sc: "Stimulus de la sécrétion hormonale.",
  qs: [{ q: "Quels sont les trois types de stimulus qui régissent la sécrétion hormonale ?", d: "Sécrétion hormonale : 3 types de stimulus ?",
    r: "Les fluctuations des composantes chimiques du sang. Les autres hormones. Les signaux du système nerveux.",
    k: ["chimique|composante|glycémie|calcémie|sang", "autres hormones|autre hormone|hormone", "système nerveux|SN|nerveu|nerf"],
    o: [["Chimie du sang, autres hormones, signaux du système nerveux", 1], ["Lumière, bruit, température de l'air", 0], ["Contraction musculaire, digestion, sommeil", 0], ["Pression, volume, débit", 0]],
    e: "Annoncé au partiel d'après les notes de cours. Exemples : glycémie et insuline ; ACTH et cortisol ; sympathique et adrénaline.", m: "S-H-N : Sang, Hormones, Nerfs." }],
  mq: { q: "Associations exactes entre stimulus et sécrétion :", o: [["Hausse de la glycémie : insuline", 1], ["ACTH : cortisol", 1], ["Système nerveux sympathique : adrénaline", 1], ["TSH : testostérone", 0, "La LH stimule la testostérone ; la TSH stimule la thyroïde."], ["Baisse de la glycémie : insuline", 0, "Glucagon."]], e: "" } },

{ id: "e10", ch: "glandes", t: "Endocrinien · Question 10", sc: "Cellules de l'adénohypophyse.",
  qs: [{ q: "Citer cinq types de cellules présentes dans l'adénohypophyse et une hormone sécrétée par chacune.", d: "Adénohypophyse : 5 cellules, leurs hormones ?",
    r: "Somatotropes : GH (hormone de croissance). Lactotropes : prolactine. Thyréotropes : TSH. Gonadotropes : FSH et LH. Corticotropes : ACTH.",
    k: ["somatotrope", "GH|croissance", "lactotrope|mammotrope", "prolactine|PRL", "thyréotrope|thyrotrope", "TSH", "gonadotrope", "LH|FSH", "corticotrope", "ACTH"],
    o: [["Somatotropes GH, lactotropes prolactine, thyréotropes TSH, gonadotropes FSH et LH, corticotropes ACTH", 1], ["Somatotropes TSH, lactotropes GH, thyréotropes prolactine, gonadotropes ACTH, corticotropes LH", 0], ["Alpha glucagon, bêta insuline, delta somatostatine, F, G", 0, "Îlot pancréatique."], ["Leydig testostérone, Sertoli inhibine, granulosa, thèque, lutéales", 0, "Gonades."]],
    m: "Le nom de la cellule donne sa cible : gonado = gonades, thyréo = thyroïde, cortico = corticosurrénale, lacto = lait, somato = corps." }],
  mq: { q: "Adénohypophyse :", o: [["Les cellules gonadotropes sécrètent la FSH et la LH", 1], ["Les cellules lactotropes sécrètent la prolactine", 1], ["Les cellules corticotropes sécrètent l'ACTH", 1], ["Les cellules somatotropes sécrètent l'ocytocine", 0, "Elles sécrètent la GH."], ["Elle reçoit les axones de l'hypothalamus", 0, "Neurohypophyse ; l'adénohypophyse reçoit le système porte."]], e: "" } },

/* ================================================================ système urinaire */
{ id: "u1", ch: "rein", t: "Urinaire · Question 1", sc: "Vascularisation du rein.",
  qs: [{ q: "Citer les étapes de la vascularisation rénale, de l'artère rénale jusqu'à la veine interlobulaire.", d: "De l'artère rénale à la veine interlobulaire ?",
    r: "Artère rénale, artères segmentaires, artères interlobaires, artères arquées (à la base des pyramides), artères interlobulaires, artériole glomérulaire afférente, capillaire glomérulaire, artériole glomérulaire efférente, capillaire péritubulaire, veine interlobulaire.",
    k: ["segmentaire", "interlobaire|inter lobaire", "arquée|arciforme", "interlobulaire|inter lobulaire", "afférente", "capillaire glomérulaire|glomérule", "efférente", "péritubulaire|péri tubulaire", "veine"],
    o: [["Rénale, segmentaires, interlobaires, arquées, interlobulaires, afférente, glomérule, efférente, péritubulaire, veine interlobulaire", 1], ["Rénale, segmentaires, arquées, interlobaires, interlobulaires, efférente, glomérule, afférente, péritubulaire, veine interlobulaire", 0, "Interlobaires avant arquées ; afférente avant efférente."], ["Rénale, interlobulaires, arquées, interlobaires, segmentaires, afférente, glomérule, efférente, péritubulaire, veine interlobulaire", 0], ["Rénale, segmentaires, interlobaires, arquées, interlobulaires, afférente, péritubulaire, efférente, glomérule, veine interlobulaire", 0, "Le glomérule est entre les deux artérioles."]],
    e: "Annoncé au partiel d'après les notes de cours.", m: "Si Il Arrive Ici : Segmentaires, Interlobaires, Arquées, Interlobulaires. Lobaire avant lobulaire, comme un lobe avant un lobule." }],
  mq: { q: "Vaisseaux du rein :", o: [["Les artères arquées suivent la base des pyramides", 1], ["Les artères interlobaires passent entre les pyramides", 1], ["Le capillaire glomérulaire est placé entre deux artérioles", 1], ["L'artériole efférente entre dans le glomérule", 0, "Elle en sort ; afférente = arrive."], ["Les capillaires péritubulaires se jettent dans une artère", 0, "Dans une veine interlobulaire."]], e: "" } },

{ id: "u2", ch: "rein", t: "Urinaire · Question 2", sc: "Débit sanguin rénal.",
  en: "Quel est le débit sanguin rénal de l'adulte et quelle fraction du débit cardiaque de repos représente-t-il ?",
  qs: [
  { q: "Quel est le débit sanguin rénal de l'adulte ?", d: "Débit sanguin rénal ?", r: "Environ 1 200 mL/min, soit 1,2 L/min.", k: ["1200|1 200|1,2"],
    o: [["1 200 mL/min", 1], ["120 mL/min", 0, "Ordre de grandeur du filtrat glomérulaire."], ["5 L/min", 0, "Débit cardiaque."], ["12 L/min", 0]] },
  { q: "Quelle fraction du débit cardiaque de repos représente-t-il ?", d: "Reins : part du débit cardiaque ?", r: "20 à 25 % du débit cardiaque de repos (5 à 6 L/min), pour 0,5 % de la masse du corps.", k: ["20|25|quart"],
    o: [["20 à 25 %", 1], ["0,5 %", 0, "Part de la masse corporelle."], ["5 à 10 %", 0], ["50 %", 0]], m: "Un quart du sang pour deux petits organes." }] },

{ id: "u3", ch: "fonctions", t: "Urinaire · Question 3", sc: "Rôle du système urinaire.",
  qs: [{ q: "Quel est le rôle principal du système urinaire ?", d: "Rôle principal du système urinaire ?", r: "Assurer l'homéostasie du sang (homéostasie sanguine).", k: ["homéostasie"],
    o: [["Assurer l'homéostasie du sang", 1], ["Stocker l'eau", 0], ["Fabriquer les globules rouges", 0, "Moelle osseuse, stimulée par l'EPO du rein."], ["Digérer les protéines", 0]] }] },

{ id: "u4", ch: "fonctions", t: "Urinaire · Question 4", sc: "Principales fonctions du rein.",
  qs: [{ q: "Quelles sont les principales fonctions du système urinaire ?", d: "Principales fonctions du rein (7) ?",
    r: "Excrétion des déchets et des substances étrangères. Régulation de l'eau et des électrolytes. Régulation du pH sanguin. Régulation de la pression artérielle. Régulation de la glycémie. Contrôle de l'érythropoïèse. Activation de la vitamine D.",
    k: ["déchet|excrétion|étrangère", "eau|électrolyte|ion", "pH", "pression", "glycémie|glucose", "érythropoï|EPO|globule", "vitamine D"],
    o: [["Déchets, eau et ions, pH, pression, glycémie, érythropoïèse, vitamine D", 1], ["Déchets, digestion, respiration, pression, température", 0], ["Production d'insuline, d'ADH, de cortisol et de rénine", 0, "Seule la rénine vient du rein."], ["Stockage du glycogène, production de bile, coagulation", 0, "Foie."]],
    m: "Quatre régulations (eau, pH, pression, glycémie), une excrétion, deux activations (globules rouges, vitamine D)." }],
  mq: { q: "Fonctions du rein :", o: [["Excréter l'urée et la créatinine", 1], ["Retenir ou éliminer l'eau", 1], ["Sécréter l'EPO", 1], ["Terminer l'activation de la vitamine D", 1], ["Produire la bile", 0, "Foie."]], e: "" } },

{ id: "u5", ch: "fonctions", t: "Urinaire · Question 5", sc: "Système rénine-angiotensine-aldostérone.",
  en: "Décrire chaque étape du système rénine-angiotensine. Quel est son but final ?",
  qs: [
  { q: "Que fait la rénine, et d'où vient-elle ?", d: "Rénine : origine et action ?", r: "Enzyme produite par le rein. Elle transforme l'angiotensinogène, formé par le foie, en angiotensine I.",
    k: ["rein", "angiotensinogène", "foie", "angiotensine I|angiotensine 1"],
    o: [["Enzyme du rein : angiotensinogène du foie → angiotensine I", 1], ["Enzyme du foie : angiotensine I → angiotensine II", 0], ["Hormone de la surrénale : retient le sodium", 0, "Aldostérone."], ["Enzyme des poumons : angiotensinogène → angiotensine II", 0]] },
  { q: "Comment l'angiotensine II se forme-t-elle ?", d: "Formation de l'angiotensine II ?", r: "L'enzyme de conversion, présente surtout dans les poumons, transforme l'angiotensine I en angiotensine II.", k: ["enzyme de conversion|ECA", "poumon|pulmonaire"],
    o: [["Par l'enzyme de conversion des poumons, à partir de l'angiotensine I", 1], ["Par la rénine, à partir de l'angiotensinogène", 0, "Elle donne l'angiotensine I."], ["Par l'aldostérone, dans le tubule distal", 0], ["Par le foie, à partir de l'albumine", 0]] },
  { q: "Quels sont les effets de l'angiotensine II ?", d: "Angiotensine II : 3 effets ?", r: "Vasoconstriction. Stimulation de la sécrétion d'aldostérone par la corticosurrénale. Inhibition de la sécrétion de rénine (rétro-inhibition).", k: ["vasoconstriction", "aldostérone", "inhib"],
    o: [["Vasoconstriction, stimulation de l'aldostérone, inhibition de la rénine", 1], ["Vasodilatation, inhibition de l'aldostérone", 0], ["Stimulation de la rénine et de l'insuline", 0], ["Filtration glomérulaire et diurèse augmentées", 0]], m: "V-A-R : Vaisseaux serrés, Aldostérone, Rénine freinée." },
  { q: "Quel est le but final du système ?", d: "SRAA : but final ?", r: "Relever le volume sanguin et la pression artérielle quand la pression baisse dans l'artère rénale.", k: ["pression", "volume|perfusion|sodium|eau"],
    o: [["Relever le volume sanguin et la pression artérielle", 1], ["Faire baisser la pression artérielle", 0], ["Éliminer l'excès de sodium", 0, "Il est au contraire retenu."], ["Augmenter la glycémie", 0]],
    e: "Correction : le corrigé qui circule ne répond pas à cette partie de la question." }],
  mq: { q: "Système rénine-angiotensine-aldostérone :", o: [["La rénine est produite par le rein", 1], ["L'angiotensinogène vient du foie", 1], ["L'enzyme de conversion se trouve surtout dans les poumons", 1], ["L'angiotensine II stimule la sécrétion d'aldostérone", 1], ["Une hausse de pression dans l'artère rénale le déclenche", 0, "Une baisse."]], e: "" } },

{ id: "u6", ch: "nephron", t: "Urinaire · Question 6", sc: "Parties du néphron et leur action.",
  en: "Citer les différentes parties d'un néphron et au moins une action par segment.",
  qs: [
  { q: "Quelles sont les deux grandes parties du néphron, et que fait la première ?", d: "Néphron : 2 parties, rôle de la première ?", r: "Le corpuscule rénal (glomérule et capsule glomérulaire), qui filtre le plasma, puis le tubule rénal.", k: ["corpuscule|glomérule", "capsule", "filtr", "tubul|tube"],
    o: [["Corpuscule rénal, qui filtre le plasma, et tubule rénal", 1], ["Pyramide, qui filtre le plasma, et colonne", 0], ["Bassinet, qui stocke, et uretère", 0], ["Cortex, qui réabsorbe, et médulla, qui filtre", 0]] },
  { q: "Que fait le tubule contourné proximal ?", d: "Rôle du tubule contourné proximal ?", r: "Réabsorption massive : une grande partie de l'eau et des ions, la totalité du glucose et des acides aminés.", k: ["réabsor", "eau|liquide", "ion|glucose|acides aminés|sodium"],
    o: [["Réabsorption massive d'eau, d'ions, de glucose et d'acides aminés", 1], ["Filtration du plasma", 0, "Corpuscule."], ["Réabsorption d'eau réglée par l'ADH", 0, "Tubule collecteur."], ["Échange Na⁺ contre K⁺ réglé par l'aldostérone", 0, "Tubule distal."]] },
  { q: "Que fait l'anse du néphron (de Henle) ?", d: "Rôle de l'anse du néphron ?", r: "Branche descendante : perte d'eau. Branche ascendante : sortie de sodium (et de chlore), sans eau.", k: ["descendante", "eau", "ascendante", "sodium|Na|NaCl"],
    o: [["Descendante : sortie d'eau ; ascendante : sortie de Na⁺", 1], ["Descendante : sortie de Na⁺ ; ascendante : sortie d'eau", 0, "Inversion."], ["Filtration dans les deux branches", 0], ["Réabsorption du glucose", 0, "Tubule proximal."]] },
  { q: "Que fait le tubule contourné distal ?", d: "Rôle du tubule contourné distal ?", r: "Réabsorption de Na⁺ en échange d'un K⁺ ou d'un H⁺, sous l'influence de l'aldostérone.", k: ["Na|sodium", "K|potassium|H+|H⁺", "aldostérone|échange"],
    o: [["Réabsorption de Na⁺ en échange de K⁺ ou H⁺", 1], ["Réabsorption de tout le glucose", 0, "Tubule proximal."], ["Sortie d'eau sans sodium", 0, "Branche descendante."], ["Sécrétion d'ADH", 0, "Neurohypophyse."]],
    e: "À compléter par le tubule collecteur, absent du corrigé qui circule : réabsorption d'eau réglée par l'ADH." }],
  mq: { q: "Associations exactes :", o: [["Corpuscule rénal : filtration", 1], ["Tubule proximal : réabsorption du glucose", 1], ["Tubule distal : action de l'aldostérone", 1], ["Tubule collecteur : action de l'ADH", 1], ["Anse, branche ascendante : sortie d'eau", 0, "Imperméable à l'eau."]], e: "" } },

{ id: "u7", ch: "miction", t: "Urinaire · Question 7", sc: "Composition de l'urine.",
  en: "Citer cinq éléments présents dans l'urine en temps normal et quatre éléments dont la présence est anormale.",
  qs: [
  { q: "Citer cinq éléments normaux de l'urine.", d: "Urine : 5 éléments normaux ?", r: "Eau, urée (et ammoniac), acide urique, créatinine, ions (Na⁺, K⁺, Cl⁻).", k: ["eau", "urée|ammoniac", "acide urique", "créatinine", "ion|sodium|potassium|chlore|Na|K"],
    o: [["Eau, urée, acide urique, créatinine, ions", 1], ["Eau, glucose, protéines, lipides, ions", 0], ["Urée, hémoglobine, bilirubine, lipides, eau", 0], ["Eau, globules rouges, urée, glucose, ions", 0]] },
  { q: "Citer quatre éléments dont la présence est anormale.", d: "Urine : 4 éléments anormaux ?", r: "Quatre parmi : glucose, protéines, lipides, hémoglobine, globules rouges, globules blancs, bilirubine.", k: ["4:glucose|protéine/albumine|lipide|hémoglobine|globules rouges/globule rouge/hématie/sang|globules blancs/globule blanc/leucocyte|bilirubine"],
    o: [["Glucose, lipides, hémoglobine, globules rouges", 1], ["Urée, créatinine, ions, eau", 0, "Éléments normaux."], ["Acide urique, sodium, potassium, chlore", 0, "Éléments normaux."], ["Eau, ammoniac, urée, protéines", 0]] }],
  mq: { q: "Présence anormale dans l'urine :", o: [["Lipides", 1], ["Hémoglobine", 1], ["Globules rouges", 1], ["Créatinine", 0, "Normale."], ["Ions Na⁺ et K⁺", 0, "Normaux."]], e: "" } },

{ id: "u8", ch: "miction", t: "Urinaire · Question 8", sc: "Mécanisme anti-reflux.",
  en: "Quel est le mécanisme qui empêche le reflux de l'urine dans les uretères ? Quel est le risque si ce reflux peut se produire ?",
  qs: [
  { q: "Quel mécanisme empêche le reflux de l'urine dans les uretères ?", d: "Mécanisme anti-reflux ?", r: "Les uretères traversent en oblique le muscle de la vessie (détrusor). Quand la vessie se remplit, la pression comprime ces orifices obliques et ferme le passage.", k: ["oblique", "muscle|détrusor|paroi", "pression|remplit|remplissage", "comprim|ferm"],
    o: [["Trajet oblique des uretères dans la paroi vésicale, comprimé au remplissage", 1], ["Sphincter volontaire de chaque uretère", 0, "Il n'en existe pas."], ["Aspiration par l'urètre", 0], ["Position de la vessie plus haute que les reins", 0]] },
  { q: "Quel est le risque si ce mécanisme fait défaut ?", d: "Risque du reflux ?", r: "La remontée de bactéries vers les reins : infection du rein, ou pyélonéphrite.", k: ["bactéri|infection|pyélonéphrite", "rein"],
    o: [["Remontée de bactéries vers le rein, pyélonéphrite", 1], ["Glycosurie", 0], ["Baisse de la pression artérielle", 0], ["Polyurie par manque d'ADH", 0]] }] },

{ id: "u9", ch: "fonctions", t: "Urinaire · Question 9", sc: "Aldostérone.",
  en: "Quels sont le lieu de production de l'aldostérone, l'élément qui stimule sa sécrétion, son lieu d'action, son action et ses conséquences cliniques ?",
  qs: [
  { q: "Où l'aldostérone est-elle produite, et par quoi est-elle stimulée ?", d: "Aldostérone : production, stimulus ?", r: "Produite par la corticosurrénale (cortex de la surrénale). Stimulée par l'angiotensine II.", k: ["corticosurrénale|cortex surrénal|cortex de la surrénale|zone glomérulée", "angiotensine II|angiotensine 2|angiotensine"],
    o: [["Corticosurrénale, stimulée par l'angiotensine II", 1], ["Médullosurrénale, stimulée par le sympathique", 0, "Adrénaline."], ["Hypothalamus, stimulé par l'osmolarité", 0, "ADH."], ["Rein, stimulé par la baisse de pression", 0, "Rénine."]] },
  { q: "Où et comment l'aldostérone agit-elle ?", d: "Aldostérone : lieu, action ?", r: "Au niveau du tubule contourné distal : elle favorise la réabsorption du sodium, en échange de K⁺ ou de H⁺.", k: ["distal", "sodium|Na", "réabsor"],
    o: [["Tubule contourné distal : réabsorption du sodium", 1], ["Tubule contourné proximal : réabsorption du glucose", 0], ["Tubule collecteur : canaux à eau", 0, "ADH."], ["Glomérule : filtration", 0]] },
  { q: "Quelle est la conséquence clinique ?", d: "Aldostérone : conséquence clinique ?", r: "L'eau suit le sodium : le volume sanguin augmente et la pression artérielle s'élève.", k: ["pression", "augment|élèv|hausse"],
    o: [["La pression artérielle augmente", 1], ["La pression artérielle baisse", 0], ["La diurèse augmente", 0, "L'eau est retenue avec le sodium."], ["La glycémie augmente", 0]] }],
  mq: { q: "À propos de l'aldostérone :", o: [["Elle est sécrétée par la corticosurrénale", 1], ["Elle est stimulée par l'angiotensine II", 1], ["Elle fait réabsorber le sodium", 1], ["Elle augmente la pression artérielle", 1], ["Elle est stockée dans la neurohypophyse", 0, "ADH et ocytocine."]], e: "" } },

{ id: "u10", ch: "fonctions", t: "Urinaire · Question 10", sc: "Fonction principale et missions du rein.",
  en: "Citer la fonction principale du rein et cinq autres missions.",
  qs: [
  { q: "Quelle est la fonction principale du rein ?", d: "Fonction principale du rein ?", r: "Le maintien de l'homéostasie sanguine.", k: ["homéostasie"],
    o: [["Le maintien de l'homéostasie sanguine", 1], ["La production de l'urée", 0, "Foie."], ["Le stockage de l'urine", 0, "Vessie."], ["La sécrétion d'ADH", 0, "Neurohypophyse."]] },
  { q: "Citer cinq autres missions du rein.", d: "Cinq missions du rein ?", r: "Cinq parmi : excrétion des déchets et des substances étrangères ; régulation de l'eau et des électrolytes ; du pH sanguin ; de la glycémie ; de la pression artérielle ; sécrétion d'EPO ; activation de la vitamine D.", k: ["5:déchet/étrangère/excrétion|électrolyte/eau/ion|pH|glycémie|pression|EPO/érythropoï/globules rouges|vitamine D"],
    o: [["Excrétion des déchets, régulation de l'eau, du pH, de la pression, sécrétion d'EPO", 1], ["Digestion, respiration, circulation, immunité, reproduction", 0], ["Sécrétion d'insuline, de cortisol, d'ADH, de TSH et de LH", 0], ["Stockage du fer, production de bile, coagulation, glycogène, urée", 0, "Foie."]] }] },

{ id: "u11", ch: "fonctions", t: "Urinaire · Question 11", sc: "ADH.",
  en: "Quels sont le lieu de production de l'ADH, l'élément qui stimule sa sécrétion, son lieu d'action, son action et ses conséquences cliniques ?",
  qs: [
  { q: "Quel élément stimule la sécrétion d'ADH ?", d: "ADH : stimulus ?", r: "Une hausse de l'osmolarité du plasma, détectée par l'hypothalamus. Une baisse du volume sanguin la stimule aussi.", k: ["osmolarité|osmolalité|concentr|déshydrat"],
    o: [["Une hausse de l'osmolarité du plasma", 1], ["Une baisse de l'osmolarité du plasma", 0], ["Une hausse de la glycémie", 0, "Insuline."], ["L'angiotensinogène", 0]],
    e: "Correction : le corrigé qui circule oublie le stimulus." },
  { q: "Où l'ADH est-elle fabriquée, stockée et libérée ?", d: "ADH : fabrication, stockage ?", r: "Fabriquée dans l'hypothalamus ; stockée et libérée par la neurohypophyse.", k: ["hypothalamus", "neurohypophyse|post hypophyse|posthypophyse|lobe postérieur"],
    o: [["Fabriquée dans l'hypothalamus, stockée et libérée par la neurohypophyse", 1], ["Fabriquée dans la neurohypophyse, stockée dans l'hypothalamus", 0, "Inversion."], ["Fabriquée et libérée par la corticosurrénale", 0, "Aldostérone."], ["Fabriquée et libérée par le rein", 0, "Le rein est sa cible."]] },
  { q: "Quelle est son action, et avec quelles conséquences ?", d: "ADH : action et conséquences ?", r: "Elle augmente la perméabilité à l'eau du canal collecteur : l'eau est réabsorbée et la diurèse diminue (urine peu abondante, concentrée).", k: ["collecteur", "perméabilité|réabsor|aquaporine", "diurèse|urine"],
    o: [["Canal collecteur plus perméable à l'eau, diurèse diminuée", 1], ["Canal collecteur imperméable à l'eau, diurèse augmentée", 0, "Absence d'ADH."], ["Tubule distal : sodium réabsorbé, diurèse inchangée", 0, "Aldostérone."], ["Glomérule : filtration arrêtée", 0]], m: "Anti-Diurétique : contre la diurèse." }],
  mq: { q: "En l'absence d'ADH :", o: [["Le tubule collecteur est imperméable à l'eau", 1], ["L'urine est diluée", 1], ["La diurèse augmente", 1], ["L'urine est concentrée", 0, "C'est l'effet de l'ADH."], ["Le sodium n'est plus filtré", 0]], e: "" } },

/* ================================================================ appareil masculin */
{ id: "m1", ch: "spermato", t: "Masculin · Question 1", sc: "Durée de la spermatogenèse.",
  qs: [{ q: "Quelle est la durée de la spermatogenèse ?", d: "Durée de la spermatogenèse ?", r: "65 à 75 jours. Elle se poursuit de la puberté jusqu'au décès.", k: ["65", "75"],
    o: [["65 à 75 jours", 1], ["24 à 72 heures", 0], ["28 jours", 0, "Cycle de la femme."], ["9 mois", 0]], e: "Annoncé au partiel d'après les notes de cours." }] },

{ id: "m2", ch: "spermato", t: "Masculin · Question 2", sc: "Survie des spermatozoïdes.",
  en: "Quelle est la durée de vie d'un spermatozoïde dans les voies génitales masculines et féminines ?",
  qs: [
  { q: "Survie dans les voies génitales masculines ?", d: "Spermatozoïde : survie chez l'homme ?", r: "Plusieurs mois.", k: ["mois"],
    o: [["Plusieurs mois", 1], ["48 à 72 heures", 0, "Voies génitales féminines."], ["Quelques minutes", 0], ["Plusieurs années", 0]] },
  { q: "Survie dans les voies génitales féminines ?", d: "Spermatozoïde : survie chez la femme ?", r: "48 à 72 heures.", k: ["48|72|2 à 3 jours|deux à trois jours"],
    o: [["48 à 72 heures", 1], ["Plusieurs mois", 0, "Voies génitales masculines."], ["2 heures", 0], ["28 jours", 0]] }] },

{ id: "m3", ch: "spermato", t: "Masculin · Question 3", sc: "Production quotidienne.",
  qs: [{ q: "Quel est le nombre de spermatozoïdes formés chaque jour ?", d: "Spermatozoïdes formés par jour ?", r: "Environ 300 millions.", k: ["300"],
    o: [["Environ 300 millions", 1], ["Environ 3 000", 0], ["Environ 40 000", 0, "Ovocytes I présents à la puberté."], ["Environ 3 milliards", 0]] }] },

{ id: "m4", ch: "spermato", t: "Masculin · Question 4", sc: "Sperme : volume, concentration, pH.",
  en: "Quels sont le volume moyen d'un éjaculat, sa concentration en spermatozoïdes et son pH ?",
  qs: [
  { q: "Volume moyen d'un éjaculat ?", d: "Volume d'un éjaculat ?", r: "2,5 à 5 mL.", k: ["2,5|2.5"],
    o: [["2,5 à 5 mL", 1], ["0,5 à 1 mL", 0], ["15 à 20 mL", 0], ["50 à 150 mL", 0, "Flux menstruel."]] },
  { q: "Concentration en spermatozoïdes ?", d: "Spermatozoïdes par mL ?", r: "50 à 150 millions par mL.", k: ["50", "150"],
    o: [["50 à 150 millions par mL", 1], ["50 000 à 150 000 par mL", 0], ["300 millions par mL", 0, "Production quotidienne."], ["1 à 2 millions par mL", 0]] },
  { q: "pH du sperme ?", d: "pH du sperme ?", r: "Légèrement alcalin : 7,2 à 7,7.", k: ["alcalin|basique", "7,2|7.2|7,7|7.7"],
    o: [["7,2 à 7,7, légèrement alcalin", 1], ["4,5 à 8", 0, "Urine."], ["3,5 à 4,5", 0, "Vagin, milieu acide."], ["9 à 10", 0]] }] },

{ id: "m5", ch: "spermato", t: "Masculin · Question 5", sc: "Périodes d'action de la testostérone.",
  en: "Quelles sont les deux périodes de la vie pendant lesquelles la testostérone et son dérivé agissent principalement ? Citer au moins un effet pour chacune.",
  qs: [
  { q: "Quels effets pendant le développement prénatal ?", d: "Testostérone : effets prénataux ?", r: "La testostérone favorise la descente des testicules. La dihydrotestostérone favorise la formation des organes génitaux externes.", k: ["descente|testicule", "dihydrotestostérone|DHT", "organes génitaux externes|externes"],
    o: [["Descente des testicules, formation des organes génitaux externes", 1], ["Mue de la voix, pilosité", 0, "Puberté."], ["Début de la spermatogenèse", 0, "Puberté."], ["Fermeture du canal artériel", 0]] },
  { q: "Quels effets à la puberté ?", d: "Testostérone : effets à la puberté ?", r: "Développement des caractères sexuels secondaires et des organes génitaux, étapes finales de la spermatogenèse.", k: ["caractères sexuels|secondaires|pilosité|voix|organes génitaux"],
    o: [["Développement des caractères sexuels secondaires", 1], ["Descente des testicules", 0, "Avant la naissance."], ["Formation des organes génitaux externes", 0, "Avant la naissance, par la dihydrotestostérone."], ["Arrêt de la production de LH", 0]] }],
  mq: { q: "Testostérone et dihydrotestostérone :", o: [["Avant la naissance, la testostérone favorise la descente des testicules", 1], ["Avant la naissance, la dihydrotestostérone forme les organes génitaux externes", 1], ["À la puberté, les caractères sexuels secondaires apparaissent", 1], ["La dihydrotestostérone vient de la LH", 0, "Elle vient de la transformation de la testostérone."], ["La testostérone n'agit qu'après 18 ans", 0]], e: "Annoncé au partiel d'après les notes de cours." } },

{ id: "m6", ch: "spermato", t: "Masculin · Question 6", sc: "Production de la testostérone.",
  en: "Dans quelle cellule la testostérone est-elle produite, et quelle hormone hypophysaire stimule sa sécrétion ?",
  qs: [
  { q: "Quelle cellule produit la testostérone ?", d: "Cellule qui produit la testostérone ?", r: "La cellule de Leydig (cellule interstitielle), entre les tubules séminifères contournés.", k: ["Leydig|interstitielle"],
    o: [["La cellule de Leydig", 1], ["La cellule de Sertoli", 0, "Soutien et barrière hémato-testiculaire."], ["La spermatogonie", 0], ["La cellule gonadotrope", 0, "Elle sécrète la LH et la FSH."]], m: "Leydig et LH : même initiale. Sertoli et Soutien : même initiale." },
  { q: "Quelle hormone hypophysaire stimule sa sécrétion ?", d: "Hormone qui stimule la testostérone ?", r: "La LH, sécrétée par l'adénohypophyse.", k: ["LH|lutéinisante"],
    o: [["La LH", 1], ["La FSH", 0, "Elle stimule les cellules de Sertoli."], ["L'ACTH", 0, "Corticosurrénale."], ["La prolactine", 0, "Sécrétion de lait."]] }] },

{ id: "m7", ch: "masculin", t: "Masculin · Question 7", sc: "Fin de la maturation des spermatozoïdes.",
  qs: [{ q: "Dans quelle structure la maturation des spermatozoïdes se termine-t-elle ?", d: "Maturation des spermatozoïdes : où se termine-t-elle ?", r: "Dans l'épididyme (conduit épididymaire), en 10 à 14 jours.", k: ["épididym"],
    o: [["L'épididyme", 1], ["Le conduit efférent", 0, "Réponse du corrigé qui circule : il ne fait que relier le rete testis à l'épididyme."], ["Le rete testis", 0], ["La vésicule séminale", 0, "Elle sécrète la plus grande partie du sperme."]],
    e: "Corrigé : la réponse qui circule est « conduit efférent ». Le cours donne la maturation dans le conduit de l'épididyme, en 10 à 14 jours, comme la revue de Sullivan et Mieusset (2016). En cas de doute, demander confirmation à l'enseignant." }] },

{ id: "m8", ch: "spermato", t: "Masculin · Question 8", sc: "Cellules des tubules séminifères.",
  en: "Citer les trois types principaux de cellules présentes dans et autour des tubules séminifères contournés, et leur rôle principal.",
  qs: [
  { q: "Quel est le rôle des cellules spermatogéniques ?", d: "Cellules spermatogéniques : rôle ?", r: "Dans le tubule : des cellules souches, arrivées dans le testicule à la 5e semaine de grossesse, deviennent les spermatogonies, qui produisent les spermatozoïdes.", k: ["souche|spermatogonie", "spermatozoïde|différenci|produi"],
    o: [["Elles donnent les spermatozoïdes", 1], ["Elles sécrètent la testostérone", 0, "Leydig."], ["Elles forment la barrière hémato-testiculaire", 0, "Sertoli."], ["Elles contractent le tubule", 0]] },
  { q: "Quel est le rôle des cellules de Sertoli ?", d: "Cellules de Sertoli : rôle ?", r: "Dans le tubule : cellules de soutien. Elles forment la barrière hémato-testiculaire entre le sang et les spermatozoïdes en formation.", k: ["barrière|hémato", "soutien|soutiennent|nourri|protèg"],
    o: [["Soutien et barrière hémato-testiculaire", 1], ["Sécrétion de testostérone", 0, "Leydig."], ["Sécrétion de fructose", 0, "Vésicules séminales."], ["Stockage des spermatozoïdes", 0, "Épididyme, conduit déférent."]] },
  { q: "Quel est le rôle des cellules de Leydig ?", d: "Cellules de Leydig : rôle ?", r: "Autour des tubules : elles sécrètent la testostérone, qui commande les étapes finales de la spermatogenèse.", k: ["testostérone"],
    o: [["Sécrétion de testostérone", 1], ["Production des spermatozoïdes", 0, "Cellules spermatogéniques."], ["Barrière hémato-testiculaire", 0, "Sertoli."], ["Sécrétion de FSH", 0, "Adénohypophyse."]] }],
  mq: { q: "Cellules du testicule :", o: [["Les cellules de Leydig sont situées entre les tubules", 1], ["Les cellules de Sertoli forment la barrière hémato-testiculaire", 1], ["Les spermatogonies viennent de cellules germinales arrivées à la 5e semaine", 1], ["Les cellules de Leydig soutiennent les cellules germinales", 0, "Sertoli."], ["Les cellules de Sertoli deviennent des spermatozoïdes", 0]], e: "Annoncé au partiel d'après les notes de cours." } },

{ id: "m9", ch: "masculin", t: "Masculin · Question 9", sc: "Du testicule au méat urétral.",
  qs: [{ q: "Citer, dans l'ordre, les structures situées entre le testicule et le méat urétral, glandes sexuelles comprises.", d: "Du testicule au méat, glandes comprises ?",
    r: "Testicule (tubules séminifères), rete testis, canalicules efférents, épididyme, conduit déférent, vésicule séminale, conduit éjaculateur, prostate et urètre prostatique, urètre membranacé, glandes bulbo-urétrales, urètre spongieux, méat urétral.",
    k: ["rete testis|réseau testiculaire", "efférent", "épididyme", "déférent", "vésicule", "éjaculateur", "prostate", "membranac", "bulbo|Cowper", "spongieu"],
    o: [["Rete testis, canalicules efférents, épididyme, conduit déférent, conduit éjaculateur, urètre prostatique, membranacé, spongieux", 1], ["Épididyme, rete testis, conduit déférent, canalicules efférents, conduit éjaculateur, urètre spongieux, membranacé, prostatique", 0], ["Canalicules efférents, épididyme, rete testis, urètre prostatique, conduit déférent, urètre spongieux", 0], ["Rete testis, épididyme, canalicules efférents, conduit éjaculateur, conduit déférent, urètre", 0, "Les canalicules efférents précèdent l'épididyme."]],
    e: "Correction : le corrigé qui circule donne la liste à l'envers (du méat au testicule) et oublie la partie membranacée de l'urètre, entre la prostate et le corps spongieux.",
    m: "SEVEN UP, en anglais : Seminiferous tubules, Epididymis, Vas deferens, Ejaculatory duct, (Nothing), Urethra, Penis." }],
  mq: { q: "Glandes sexuelles annexes et leur place :", o: [["Le conduit de la vésicule séminale rejoint le conduit déférent", 1], ["La prostate entoure le début de l'urètre", 1], ["Les glandes bulbo-urétrales sont situées sous la prostate", 1], ["La prostate est au-dessus de la vessie", 0, "En dessous."], ["Les vésicules séminales s'ouvrent dans l'urètre spongieux", 0, "Par le conduit éjaculateur, dans l'urètre prostatique."]], e: "" } },

/* ================================================================ appareil féminin */
{ id: "f1", ch: "ovogenese", t: "Féminin · Question 1", sc: "Ovocytes présents à la puberté.",
  qs: [{ q: "Quel est le nombre d'ovocytes I présents à la puberté ?", d: "Ovocytes I à la puberté ?", r: "Environ 40 000.", k: ["40 000|40000|40.000"],
    o: [["40 000", 1], ["400", 0, "Nombre d'ovulations d'une vie."], ["200 000 à 2 000 000", 0, "À la naissance, par ovaire."], ["4 millions", 0]], m: "40 000 à la puberté, 400 ovulés : cent fois moins." }] },

{ id: "f2", ch: "ovogenese", t: "Féminin · Question 2", sc: "Ovocyte I et spermatocyte I.",
  qs: [{ q: "Quelle est la différence principale entre l'ovocyte I et le spermatocyte I dans leur évolution finale ?", d: "Ovocyte I ou spermatocyte I : évolution finale ?", r: "Un ovocyte I donne un seul gamète (et des globules polaires). Un spermatocyte I donne quatre gamètes.", k: ["un seul|1 seul|1 gamète|un gamète", "quatre|4"],
    o: [["L'ovocyte I donne un gamète, le spermatocyte I en donne quatre", 1], ["L'ovocyte I donne quatre gamètes, le spermatocyte I un seul", 0, "Inversion."], ["Les deux donnent quatre gamètes", 0], ["Les deux donnent deux gamètes", 0]] }] },

{ id: "f3", ch: "ovogenese", t: "Féminin · Question 3", sc: "Reprise de l'ovogenèse.",
  en: "À quel moment l'ovogenèse reprend-elle, et sous l'influence de quelles hormones ?",
  qs: [
  { q: "À quel moment l'ovogenèse reprend-elle ?", d: "Reprise de l'ovogenèse : quand ?", r: "À la puberté, puis chaque mois jusqu'à la ménopause.", k: ["puberté"],
    o: [["À la puberté", 1], ["À la naissance", 0, "Elle est alors arrêtée en prophase I."], ["À la ménopause", 0], ["À la fécondation", 0, "La seconde division s'y termine."]] },
  { q: "Sous l'influence de quelles hormones ?", d: "Reprise de l'ovogenèse : hormones ?", r: "La FSH et la LH, gonadotrophines sécrétées par l'adénohypophyse.", k: ["FSH", "LH"],
    o: [["FSH et LH", 1], ["Progestérone et relaxine", 0], ["Ocytocine et prolactine", 0], ["TSH et ACTH", 0]] }] },

{ id: "f4", ch: "cycle", t: "Féminin · Question 4", sc: "Durée, étapes et phases du cycle.",
  en: "Quelle est la durée arbitrairement retenue pour le cycle de reproduction de la femme ? Quelles sont ses quatre étapes et les phases correspondantes des cycles ovarien et menstruel ?",
  qs: [
  { q: "Quelle durée est retenue ?", d: "Durée retenue du cycle ?", r: "28 jours.", k: ["28"], o: [["28 jours", 1], ["21 jours", 0], ["30 jours", 0], ["14 jours", 0, "Phase postovulatoire."]] },
  { q: "Quelles sont les quatre étapes ?", d: "Quatre étapes du cycle ?", r: "Phase menstruelle, phase préovulatoire, ovulation, phase postovulatoire.", k: ["menstruelle|règles", "préovulatoire|pré ovulatoire", "ovulation", "postovulatoire|post ovulatoire"],
    o: [["Menstruelle, préovulatoire, ovulation, postovulatoire", 1], ["Folliculaire, proliférative, lutéale, sécrétoire", 0, "Phases des cycles ovarien et menstruel."], ["Prophase, métaphase, anaphase, télophase", 0, "Mitose."], ["Primordiale, primaire, secondaire, mûre", 0, "Stades du follicule."]] },
  { q: "Quelles phases du cycle ovarien correspondent ?", d: "Phases du cycle ovarien ?", r: "Phase folliculaire = phase menstruelle et phase préovulatoire. Phase lutéale = phase postovulatoire.", k: ["folliculaire", "lutéale"],
    o: [["Folliculaire : menstruelle et préovulatoire ; lutéale : postovulatoire", 1], ["Folliculaire : postovulatoire ; lutéale : préovulatoire", 0, "Inversion."], ["Proliférative : préovulatoire ; sécrétoire : postovulatoire", 0, "Cycle menstruel."], ["Folliculaire : tout le cycle", 0]] },
  { q: "Quelles phases du cycle menstruel correspondent ?", d: "Phases du cycle menstruel ?", r: "Phase proliférative = phase préovulatoire. Phase sécrétoire = phase postovulatoire.", k: ["proliférative", "sécrétoire"],
    o: [["Proliférative : préovulatoire ; sécrétoire : postovulatoire", 1], ["Proliférative : postovulatoire ; sécrétoire : préovulatoire", 0, "Inversion."], ["Folliculaire et lutéale", 0, "Cycle ovarien."], ["Basale et fonctionnelle", 0, "Couches de l'endomètre."]], m: "Ovaire : Folliculaire puis Lutéale. Utérus : Prolifère puis Sécrète." }],
  mq: { q: "Correspondances exactes :", o: [["Phase postovulatoire : phase lutéale de l'ovaire", 1], ["Phase postovulatoire : phase sécrétoire de l'endomètre", 1], ["Phase préovulatoire : phase proliférative de l'endomètre", 1], ["Phase menstruelle : phase lutéale de l'ovaire", 0, "Folliculaire."], ["Phase préovulatoire : phase sécrétoire de l'endomètre", 0, "Proliférative."]], e: "" } },

{ id: "f5", ch: "feminin", t: "Féminin · Question 5", sc: "Rôles de l'utérus.",
  qs: [{ q: "Citer les différents rôles de l'utérus.", d: "Rôles de l'utérus (5) ?",
    r: "Siège de l'implantation de l'ovule fécondé. Siège du développement du fœtus pendant la grossesse. Source du flux menstruel en l'absence d'implantation. Participation à l'accouchement par ses contractions. Trajet des spermatozoïdes jusqu'aux trompes.",
    k: ["implantation|nidation", "fœtus|foetus|grossesse|développement", "menstru|règles", "accouchement|contraction", "spermatozoïde|trompes"],
    o: [["Implantation, développement du fœtus, flux menstruel, accouchement, trajet des spermatozoïdes", 1], ["Ovulation, fécondation, implantation, lactation, accouchement", 0, "Ovaire, trompe et sein."], ["Sécrétion de FSH et de LH, stockage des ovocytes", 0], ["Production de glaire, de lait et d'hormones thyroïdiennes", 0]],
    e: "Signalé « partiel ++ » dans les notes de cours.", m: "Dans l'ordre du temps : les spermatozoïdes passent, l'œuf s'implante, le fœtus grandit, l'accouchement ; sinon, les règles." }],
  mq: { q: "L'utérus est :", o: [["Le siège de l'implantation", 1], ["La source du flux menstruel", 1], ["Le trajet des spermatozoïdes vers les trompes", 1], ["Le siège normal de la fécondation", 0, "Ampoule de la trompe."], ["Le siège de l'ovulation", 0, "Ovaire."]], e: "" } },

{ id: "f6", ch: "ovogenese", t: "Féminin · Question 6", sc: "Lieu de la fécondation.",
  qs: [{ q: "Où la fécondation doit-elle se passer normalement ?", d: "Lieu normal de la fécondation ?", r: "Dans la trompe utérine, plus précisément dans l'ampoule.", k: ["trompe", "ampoule"],
    o: [["Dans l'ampoule de la trompe utérine", 1], ["Dans la cavité utérine", 0, "Lieu de la nidation."], ["Dans l'ovaire", 0], ["Dans le col de l'utérus", 0]] }] },

{ id: "f7", ch: "ovogenese", t: "Féminin · Question 7", sc: "Moment de la fécondation.",
  qs: [{ q: "À quel moment du cycle la fécondation peut-elle se produire ?", d: "Moment de la fécondation ?", r: "À tout moment dans les 24 heures qui suivent l'ovulation.", k: ["24", "ovulation"],
    o: [["Dans les 24 h qui suivent l'ovulation", 1], ["Dans les 7 jours qui suivent l'ovulation", 0, "C'est l'arrivée de l'œuf dans l'utérus."], ["Pendant les règles", 0], ["À tout moment du cycle", 0]] }] },

{ id: "f8", ch: "ovogenese", t: "Féminin · Question 8", sc: "Définition de la nidation.",
  qs: [{ q: "Qu'appelle-t-on la nidation ?", d: "Nidation : définition ?", r: "L'implantation de l'œuf fécondé, au stade de blastocyste, dans l'endomètre de l'utérus, 6 à 7 jours environ après l'ovulation.", k: ["implant|fixation|fixe", "endomètre|muqueuse|paroi|utérus"],
    o: [["L'implantation du blastocyste dans l'endomètre", 1], ["Le trajet de l'œuf de la trompe à l'utérus", 0, "Réponse du corrigé qui circule : c'est la migration."], ["La réunion des deux noyaux haploïdes", 0, "Fécondation."], ["La formation du corps jaune", 0]],
    e: "Corrigé : la réponse qui circule est « l'œuf qui se rend à l'utérus en 6 à 7 jours ». C'est la migration dans la trompe ; la nidation est l'implantation qui la suit. En cas de doute, citer les deux." }] },

{ id: "f9", ch: "ovogenese", t: "Féminin · Question 9", sc: "Lieu de la nidation.",
  qs: [{ q: "Où se passe la nidation ?", d: "Lieu de la nidation ?", r: "Dans l'utérus, au niveau de l'endomètre.", k: ["utérus|endomètre"],
    o: [["Dans l'utérus, au niveau de l'endomètre", 1], ["Dans l'ampoule de la trompe", 0, "Lieu de la fécondation."], ["Dans l'ovaire", 0], ["Dans le myomètre", 0, "Couche musculaire, plus profonde."]] }] },

{ id: "f10", ch: "feminin", t: "Féminin · Question 10", sc: "Glaire cervicale.",
  qs: [{ q: "Citer les trois rôles de la glaire cervicale.", d: "Glaire cervicale : 3 rôles ?",
    r: "Protection : barrière entre le vagin et l'utérus. Apport supplémentaire d'énergie aux spermatozoïdes. Facilitation de la capacitation, qui les rend capables de féconder.",
    k: ["protection|protège|barrière", "énergie|ravitaillement|nutri", "capacitation|capables de féconder"],
    o: [["Protection, énergie pour les spermatozoïdes, capacitation facilitée", 1], ["Lubrification, digestion, ovulation", 0], ["Nutrition du fœtus, sécrétion de FSH, contractions", 0], ["Blocage permanent des spermatozoïdes", 0, "Bouchon seulement en dehors de l'ovulation."]], m: "P-É-C : Protection, Énergie, Capacitation." }] },

{ id: "f11", ch: "cycle", t: "Féminin · Question 11", sc: "Définition du cycle de reproduction.",
  qs: [{ q: "Définir le cycle de reproduction.", d: "Cycle de reproduction : définition ?",
    rc: "Cycle ovarien, cycle menstruel, changements hormonaux qui les régissent et changements cycliques des seins et du col ; environ un mois.",
    r: "Ensemble formé par le cycle ovarien, le cycle menstruel, les changements hormonaux qui les régissent et les changements cycliques des seins et du col de l'utérus. Il dure environ un mois : ovogenèse et préparation de l'utérus à recevoir le zygote. Il est commandé par les hormones de l'hypothalamus, de l'adénohypophyse et des ovaires.",
    k: ["ovarien", "menstruel", "hormon", "sein|col", "mois|28 jours"],
    o: [["Cycle ovarien, cycle menstruel, hormones qui les règlent, changements des seins et du col", 1], ["Cycle menstruel seulement", 0], ["Suite des règles pendant une vie", 0], ["Fécondation, grossesse et accouchement", 0]] }] },

{ id: "f12", ch: "cycle", t: "Féminin · Question 12", sc: "Définition du cycle ovarien.",
  qs: [{ q: "Qu'est-ce que le cycle ovarien ?", d: "Cycle ovarien : définition ?", r: "La suite des changements de l'ovaire pendant la maturation de l'ovocyte, puis l'ovulation et la formation du corps jaune.", k: ["maturation|ovocyte|follicule", "ovulation"],
    o: [["Maturation de l'ovocyte dans l'ovaire, puis ovulation", 1], ["Changements de l'endomètre", 0, "Cycle menstruel."], ["Trajet de l'ovocyte dans la trompe", 0], ["Production de lait", 0]] }] },

{ id: "f13", ch: "cycle", t: "Féminin · Question 13", sc: "Définition du cycle menstruel.",
  qs: [{ q: "Qu'est-ce que le cycle menstruel ?", d: "Cycle menstruel : définition ?",
    r: "La série de changements de l'endomètre qui le prépare à recevoir le zygote. En l'absence de zygote, les hormones ovariennes chutent, ce qui déclenche la desquamation de la couche fonctionnelle : les règles.",
    k: ["endomètre", "zygote|œuf|fécond", "hormone|progestérone", "desquam|couche fonctionnelle|règles"],
    o: [["Changements de l'endomètre pour recevoir le zygote ; sinon, desquamation de la couche fonctionnelle", 1], ["Maturation de l'ovocyte et ovulation", 0, "Cycle ovarien."], ["Variations de la température seulement", 0], ["Changements du myomètre pendant la grossesse", 0]] }] },

{ id: "f14", ch: "feminin", t: "Féminin · Question 14", sc: "Composition de l'endomètre.",
  qs: [{ q: "Quelle est la composition de l'endomètre ?", d: "Endomètre : 2 couches ?",
    r: "Deux couches. La couche basale, permanente, reconstitue l'autre après chaque menstruation. La couche fonctionnelle, du côté de la cavité, est éliminée pendant les règles.",
    k: ["basale", "permanente", "fonctionnelle", "règles|menstru|élimin|desquam"],
    o: [["Couche basale permanente et couche fonctionnelle éliminée pendant les règles", 1], ["Couche fonctionnelle permanente et couche basale éliminée", 0, "Inversion."], ["Périmétrium et myomètre", 0, "Autres tuniques de l'utérus."], ["Une seule couche de muscle lisse", 0]], m: "Basale = base qui reste." }],
  mq: { q: "L'endomètre :", o: [["Comprend une couche basale permanente", 1], ["Comprend une couche fonctionnelle, éliminée pendant les règles", 1], ["Est très vascularisé", 1], ["Est la tunique externe de l'utérus", 0, "Tunique interne ; l'externe est le périmétrium."], ["Est fait de muscle lisse", 0, "Myomètre."]], e: "" } },

{ id: "f15", ch: "cycle", t: "Féminin · Question 15", sc: "Hormones du cycle de reproduction.",
  en: "Citer les hormones qui interviennent dans le cycle de reproduction de la femme et un rôle pour chacune.",
  qs: [
  { q: "Quel est le rôle de la FSH et celui de la LH ?", d: "FSH et LH : rôles ?", r: "FSH : croissance des follicules ovariques. LH : déclenchement de l'ovulation, puis formation du corps jaune.", k: ["FSH", "follicule", "LH", "ovulation|corps jaune"],
    o: [["FSH : croissance des follicules ; LH : ovulation et corps jaune", 1], ["FSH : ovulation ; LH : croissance de l'endomètre", 0], ["FSH : règles ; LH : lactation", 0], ["FSH et LH : contractions utérines", 0, "Ocytocine."]], m: "FSH comme Follicule, LH comme Libération." },
  { q: "Quel est le rôle des œstrogènes et celui de la progestérone ?", d: "Œstrogènes et progestérone : rôles ?", r: "Œstrogènes : développement et maintien des structures du système génital. Progestérone : préparation et maintien de l'endomètre pour l'implantation.", k: ["œstrogène|oestrogène|estrogène", "développement|maintien|structures|système génital", "progestérone", "endomètre"],
    o: [["Œstrogènes : développement des structures génitales ; progestérone : prépare et maintient l'endomètre", 1], ["Œstrogènes : ovulation ; progestérone : règles", 0], ["Œstrogènes : contractions ; progestérone : lactation", 0], ["Œstrogènes : freinent la FSH seulement ; progestérone : stimule la LH", 0]] },
  { q: "Quel est le rôle de la relaxine et celui de l'inhibine ?", d: "Relaxine et inhibine : rôles ?", r: "Relaxine : relâche le myomètre, ce qui facilite l'implantation. Inhibine : inhibe la sécrétion de FSH et, à un moindre degré, celle de LH.", k: ["relaxine", "myomètre|relâch", "inhibine", "FSH"],
    o: [["Relaxine : relâche le myomètre ; inhibine : inhibe la FSH", 1], ["Relaxine : contracte le myomètre ; inhibine : stimule la FSH", 0], ["Relaxine : ouvre le col ; inhibine : déclenche l'ovulation", 0], ["Relaxine : stoppe les règles ; inhibine : inhibe la progestérone", 0]], m: "Le nom dit tout : relaxine relâche, inhibine inhibe." }],
  mq: { q: "Hormones et rôles exacts :", o: [["FSH : croissance des follicules", 1], ["LH : ovulation", 1], ["Progestérone : maintien de l'endomètre", 1], ["Inhibine : freinage de la FSH", 1], ["Relaxine : contraction du myomètre", 0, "Relâchement."]], e: "" } }
];

/* sujets blancs par thème (toutes les questions du thème) ; les tirages au sort sont composés par app.js */
H.sujets = [
  { id: "te", t: "Système endocrinien", part: "endocrinien", duree: 25, cas: H.cas.filter((c) => c.id[0] === "e").map((c) => c.id) },
  { id: "tu", t: "Système urinaire", part: "urinaire", duree: 35, cas: H.cas.filter((c) => c.id[0] === "u").map((c) => c.id) },
  { id: "tm", t: "Reproduction : l'homme", part: "masculin", duree: 20, cas: H.cas.filter((c) => c.id[0] === "m").map((c) => c.id) },
  { id: "tf", t: "Reproduction : la femme", part: "feminin", duree: 35, cas: H.cas.filter((c) => c.id[0] === "f").map((c) => c.id) }
];

/* étiquette courte d'une annale : « Urinaire 5 » */
H.etiquette = (c) => H.themes[c.id[0]] + " " + c.id.slice(1);

/* chapitres qui ont des annales (filtres de l'onglet Annales) */
H.ccCas = Object.keys(H.chapitres).filter((ch) => H.cas.some((c) => c.ch === ch));

/* toutes les questions sous une même forme (QCM du cours, questions et QCM des annales) ; multi = plusieurs réponses exactes */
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
