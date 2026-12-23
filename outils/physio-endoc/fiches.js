/* Physiologie endocrinienne, urinaire et reproduction (P2) : fiches. Un chapitre = des blocs { id, t: titre, h: texte (HTML),
   s: schéma(s) de schemas.js ou de jeux.js (trajets « traj-… »), w: widget interactif (boucle, adh, miction, cycle), n: notes,
   p: 1 si l'enseignant l'a annoncé au partiel, pn: passages marqués « PARTIEL » ou « apprendre par cœur » dans les notes du
   propriétaire (cités ; le texte repris est entouré de <mark class="pn">), an: annales liées, x: 1 = complément absent des notes,
   large: 1 = schéma sous le texte }.
   Notes : [type, texte], type = memo (mnémotechnique), piege, verif (à vérifier), corr (corrigé : erreur des notes, du cours de prépa
   ou des réponses qui circulent), hors (hors cours). Sources : notes de cours (l'enseignant suit un manuel d'anatomie et de
   physiologie, jamais recopié), cours de prépa pour le rein. Les id ne changent jamais (progression).
   H.essentiel : points clés du Résumé. H.chiffres : { ch, q, r, m? }, tableau et cartes. H.marques : passages demandés aux annales. */
(function () {
"use strict";
const H = window.PHYSIOENDOC;
if (!H) return;
const tab = (tetes, lignes, c) => `<div class="tdefil"><table class="stack${tetes.length === 2 ? " t2" : ""}${c ? " " + c : ""}"><thead><tr>${tetes.map((t) => `<th>${t || '<span class="vh">Critère</span>'}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x, i) => `<td data-l="${tetes[i]}"><span>${x}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const ol = (l) => `<ol class="etapes">${l.map((x) => `<li>${x}</li>`).join("")}</ol>`;
const flux = (l) => `<ol class="fluxh">${l.map(([a, b]) => `<li><b>${a}</b>${b ? `<span>${b}</span>` : ""}</li>`).join("")}</ol>`;
const doi = (id, t) => `<a href="https://doi.org/${id}" target="_blank" rel="noopener">${t}</a>`;

H.fiches = {
/* ============================================================== hormones */
hormones: { resume: "Ce qu'est une hormone, qui la libère, comment on la classe : le vocabulaire de toute la partie endocrinienne.", blocs: [
  { id: "ho-role", t: "Rôle du système endocrinien", an: ["e2"],
    h: `<p><b>Rôle principal : le maintien de l'homéostasie</b>, avec le système nerveux. Les hormones règlent l'activité et la croissance des cellules cibles, et contrôlent leur métabolisme.</p>`
      + `<p>Au quotidien, elles interviennent dans :</p>`
      + ul(["l'activité des muscles lisses, du muscle cardiaque et de certaines glandes ;", "la croissance et le développement ;", "la reproduction ;", "les rythmes circadiens (sur 24 heures)."]) },
  { id: "ho-def", t: "Définition d'une hormone", p: 1, pn: ["Hormone : messager chimique qui, libéré dans une partie du corps, régule l'activité des cellules de diverses autres parties de l'organisme (apprendre par cœur)"], an: ["e4"],
    h: `<p class="def-forte"><mark class="pn"><b>Messager chimique</b> qui, <b>libéré</b> dans une partie du corps, <b>régule l'activité</b> de cellules situées dans diverses <b>autres parties</b> de l'organisme.</mark></p>`
      + flux([["Cellule endocrine", "libère l'hormone"], ["Liquide interstitiel", "entoure les cellules"], ["Sang", "la distribue à presque tout le corps"], ["Cellule cible", "porte le récepteur"]])
      + `<p>Pour la plupart des hormones, une très faible quantité suffit : leur taux dans le sang est bas.</p>`,
    n: [["memo", "Quatre mots à placer : <b>messager chimique</b>, <b>libéré</b> ici, <b>régule</b>, <b>ailleurs</b>."]] },
  { id: "ho-sn", t: "Système nerveux et système endocrinien",
    h: tab(["", "Système nerveux", "Système endocrinien"], [
        ["Messager", "Neurotransmetteur, libéré dans une synapse", "Hormone, le plus souvent transportée par le sang"],
        ["Début de l'effet", "Très rapide", "Plus lent : au moins quelques minutes pour la plupart"],
        ["Durée de l'effet", "Brève", "Plus longue"],
        ["Cellules touchées", "Muscles et glandes, autres neurones", "Portée beaucoup plus large : presque toutes les cellules"],
        ["Point commun", "Récepteur spécifique sur la cible", "Récepteur spécifique sur ou dans la cible"]])
      + `<p>Les deux systèmes assurent la communication entre les cellules et la coordination des fonctions du corps. Ils travaillent ensemble, comme un seul grand système intégré.</p><p><b>La noradrénaline</b> est à la fois un neurotransmetteur et une hormone de la médullosurrénale.</p>` },
  { id: "ho-glandes", t: "Glandes endocrines et exocrines", s: ["ilot"], p: 1, pn: ["Les glandes endocrines (partiel)"], an: ["e3"],
    h: tab(["", "Glande exocrine", "Glande endocrine"], [
        ["Où va le produit", "Dans une cavité, dans la lumière d'un organe ou à la surface du corps", "<mark class=\"pn\">Dans le liquide interstitiel, puis les capillaires, puis la circulation sanguine</mark>"],
        ["Conduit", "Oui", "Non"],
        ["Exemples", "Glandes salivaires, sudoripares, sébacées ; acinus du pancréas", "Thyroïde, parathyroïdes, surrénales, hypophyse, glande pinéale"]])
      + `<p><b>Organes ou tissus qui ont aussi une activité endocrine</b> : ovaires, testicules, pancréas, hypothalamus, reins, cœur, tube digestif, foie, tissu adipeux, placenta.</p>`,
    n: [["memo", "<b>Endo</b> = dedans : dans le sang. <b>Exo</b> = dehors : par un conduit, vers l'extérieur ou une cavité."],
      ["piege", "Le pancréas est mixte : l'îlot est endocrine (insuline, glucagon), les acinus sont exocrines (enzymes digestives)."]] },
  { id: "ho-recepteurs", t: "Récepteurs et cellules cibles",
    h: `<p>Le sang porte l'hormone partout, mais elle n'agit que sur les <b>cellules cibles</b> : celles qui possèdent ses <b>récepteurs spécifiques</b>. Ces récepteurs sont des protéines, fabriquées et détruites en permanence.</p>`
      + ul(["Une cellule cible porte en général <b>2 000 à 100 000 récepteurs</b> d'une même hormone.", "<b>Excès d'hormone</b> : le nombre de récepteurs <b>diminue</b>, la cellule répond moins.", "<b>Manque d'hormone</b> : le nombre de récepteurs peut <b>augmenter</b>, la cellule répond mieux."]),
    n: [["memo", "Comme une oreille : trop de bruit, elle se bouche ; un murmure, elle se tend."]] },
  { id: "ho-locales", t: "Hormones circulantes et hormones locales",
    h: tab(["Type", "Cible", "Exemple"], [
        ["Circulante", "Cellules à distance, atteintes par le sang", "La plupart des hormones"],
        ["Locale paracrine", "Cellules <b>voisines</b>", "Monoxyde d'azote (NO) : libéré par les cellules endothéliales, il relâche les myocytes lisses du vaisseau"],
        ["Locale autocrine", "La cellule <b>qui l'a libérée</b>", "Certains messagers de l'inflammation"]]),
    n: [["memo", "<b>Para</b> = à côté. <b>Auto</b> = soi-même."],
      ["corr", "Les notes écrivent que les hormones locales agissent « dans le sang ». C'est l'inverse : elles agissent <b>sur place, sans passer par le sang</b>."]] },
  { id: "ho-classes", t: "Classification chimique", p: 1, pn: ["Cette division chimique est aussi une division fonctionnelle (partiel)", "Apprendre les catégories, pas le contenu"], an: ["e7"],
    h: `<p>Deux catégories, selon la solubilité dans les lipides ou dans l'eau. <mark class="pn">Cette division chimique est aussi une <b>division fonctionnelle</b></mark> : les deux groupes ne circulent pas et n'agissent pas de la même façon.</p>`
      + tab(["Catégorie", "Classe", "Origine", "Exemples"], [
        ["<b>Liposoluble</b>", "Stéroïdes", "Cholestérol", "Cortisol, aldostérone, testostérone, œstrogènes, progestérone"],
        ["<b>Liposoluble</b>", "Hormones thyroïdiennes", "Tyrosine et iode", "T3, T4"],
        ["<b>Liposoluble</b>", "Monoxyde d'azote (NO)", "Gaz", "NO, aussi neurotransmetteur"],
        ["<b>Hydrosoluble</b>", "Aminées", "Acide aminé décarboxylé", "Adrénaline, noradrénaline, dopamine ; histamine ; sérotonine, mélatonine"],
        ["<b>Hydrosoluble</b>", "Peptidiques et protéiques", "Chaîne d'acides aminés (parfois avec des glucides)", "ADH, ocytocine, insuline"],
        ["<b>Hydrosoluble</b>", "Eicosanoïdes", "Acide arachidonique, 20 carbones", "Prostaglandines"]]),
    n: [["memo", "Liposolubles : <b>S-T-N</b> comme Stéroïdes, Thyroïdiennes, NO. Tout le reste est hydrosoluble."],
      ["corr", "Une réponse d'annale qui circule écrit « hormone peptique » : le terme exact est <b>peptidique</b>. Peptique se dit de l'estomac."]] },
  { id: "ho-transport", t: "Transport dans le sang", an: ["e5"],
    h: tab(["", "Hydrosoluble", "Liposoluble"], [
        ["Dans le plasma", "Circule librement : le plasma est un milieu aqueux", "Liée à une protéine de transport"],
        ["Récepteur", "À la surface de la cellule cible (membrane plasmique)", "Dans le cytoplasme ou le noyau de la cellule cible"]])
      + `<p>Trois fonctions des protéines de transport :</p>`
      + ol(["rendre l'hormone liposoluble temporairement soluble dans l'eau ;", "retarder son passage dans le filtre rénal, donc ralentir son élimination ;", "constituer une réserve d'hormone déjà présente dans le sang."])
      + `<p><b>Fraction libre</b> : 0,1 à 10 % de l'hormone liposoluble. Elle seule quitte le capillaire et atteint les cellules cibles ; les protéines de transport en libèrent alors de nouvelles molécules, ce qui la reconstitue.</p>`,
    n: [["memo", "<b>Lipo</b> traverse les <b>lipides</b> de la membrane : récepteur <b>dedans</b>. <b>Hydro</b> reste dans l'eau : récepteur <b>dehors</b>."]] }
] },

/* ============================================================== action */
action: { resume: "Quatre étapes pour une hormone liposoluble, une cascade pour une hormone hydrosoluble, trois stimulus et deux sortes de rétrocontrôle.", blocs: [
  { id: "ac-reponse", t: "Une réponse propre à chaque cellule",
    h: `<p>La réponse dépend à la fois de l'<b>hormone</b> et de la <b>cellule cible</b>. Exemple de l'insuline :</p>`
      + tab(["Cellule cible", "Réponse à l'insuline"], [["Foie et muscle", "Glucose mis en réserve sous forme de glycogène"], ["Tissu adipeux", "Fabrication de triglycérides"]])
      + `<p>La réponse n'est pas toujours la synthèse d'une nouvelle molécule. Ce peut être :</p>`
      + ul(["un changement de perméabilité de la membrane plasmique ;", "le transport d'une substance à travers cette membrane ;", "la contraction d'un muscle."])
      + `<p>Dans tous les cas, l'hormone a besoin d'un <b>récepteur</b>.</p>` },
  { id: "ac-lipo", t: "Action d'une hormone liposoluble", s: ["act-lipo"], p: 1, pn: ["PARTIEL : action des hormones liposolubles, en 4 étapes"], an: ["e6"],
    h: ol(["<mark class=\"pn\"><b>Diffusion</b></mark> : l'hormone passe du sang au liquide interstitiel, puis traverse la bicouche lipidique.",
      "<mark class=\"pn\"><b>Récepteur</b></mark> : dans la cellule cible, elle se lie à son récepteur (cytoplasme ou noyau) et l'active. Le complexe se fixe à l'ADN et modifie l'expression des gènes.",
      "<mark class=\"pn\"><b>ARNm</b></mark> : l'ADN est transcrit en ARN messager, qui quitte le noyau ; les ribosomes le traduisent en protéines.",
      "<mark class=\"pn\"><b>Réponse</b></mark> : ces nouvelles protéines modifient l'activité de la cellule."]),
    n: [["memo", "<b>D-R-A-P</b> : Diffusion, Récepteur, ARNm, Protéines."]] },
  { id: "ac-hydro", t: "Action d'une hormone hydrosoluble", s: ["act-hydro"],
    h: ol(["L'hormone, <b>premier messager</b>, se lie à un récepteur de la membrane plasmique : une protéine transmembranaire.",
      "Le récepteur activé fait apparaître un <b>second messager</b> dans la cellule, souvent l'AMP cyclique (AMPc).",
      "Le second messager active des enzymes en <b>cascade</b>.",
      "Les protéines ainsi modifiées donnent la <b>réponse</b>."])
      + `<p><b>Amplification</b> : une seule molécule d'hormone en active beaucoup d'autres à chaque étape. Une très faible concentration suffit donc.</p>`,
    n: [["piege", "Une hormone hydrosoluble n'entre pas dans la cellule et ne se fixe pas à l'ADN."]] },
  { id: "ac-inter", t: "Trois facteurs de la réponse, trois interactions", p: 1, pn: ["Interactions hormonales (partiel) : la capacité de réponse d'une cellule cible dépend de 3 choses"], an: ["e8"],
    h: `<p>La capacité de réponse d'une cellule cible dépend de :</p>`
      + ol(["<mark class=\"pn\">la <b>quantité de récepteurs</b></mark> ;", "<mark class=\"pn\">la <b>concentration</b> de l'hormone</mark> dans le sang ;", "<mark class=\"pn\">l'<b>influence</b> exercée par <b>d'autres hormones</b></mark>."])
      + tab(["Effet", "Définition", "Exemple"], [
        ["Permissif", "La présence, simultanée ou récente, d'une hormone est nécessaire à la pleine action d'une autre", "Hormones thyroïdiennes, puis adrénaline (libération des graisses)"],
        ["Synergique", "L'effet des deux ensemble est plus intense que l'effet de chacune", "FSH et œstrogènes : développement des ovocytes"],
        ["Antagoniste", "Les effets s'opposent", "Insuline et glucagon : glycémie"]]),
    n: [["memo", "<b>R-C-A</b> : Récepteurs, Concentration, Autres hormones."],
      ["corr", `Les notes écrivent que l'adrénaline seule augmente faiblement « la glycolise ». L'exemple porte sur la <b>lipolyse</b> : sans hormones thyroïdiennes, l'adrénaline libère peu les graisses (${doi("10.1210/jcem.78.4.8157718", "Wahrenberg et coll., 1994")}).`]] },
  { id: "ac-stimulus", t: "Ce qui déclenche la sécrétion", p: 1, pn: ["PARTIEL : la sécrétion d'hormone est régie par 3 types de stimulus"], an: ["e9"],
    h: tab(["Type de stimulus", "Exemple"], [
        ["<mark class=\"pn\">Fluctuation des <b>composantes chimiques du sang</b></mark>", "Glycémie haute : insuline. Calcémie basse : parathormone"],
        ["<mark class=\"pn\"><b>Autres hormones</b></mark>", "ACTH : cortisol. TSH : hormones thyroïdiennes"],
        ["<mark class=\"pn\">Signaux du <b>système nerveux</b></mark>", "Sympathique : adrénaline de la médullosurrénale"]])
      + `<p>La plupart des hormones sont libérées par <b>brèves décharges</b>, avec peu ou pas de sécrétion entre elles. Glande stimulée : décharges plus fréquentes, taux sanguin en hausse. Sans stimulation : taux en baisse.</p>`,
    n: [["memo", "<b>S-H-N</b> : Sang, Hormones, Nerfs."]] },
  { id: "ac-retro", t: "Rétro-inhibition et rétroactivation", w: "boucle",
    h: tab(["", "Rétro-inhibition", "Rétroactivation"], [
        ["Autre nom", "Rétrocontrôle négatif", "Rétrocontrôle positif"],
        ["Effet", "Corrige la valeur réglée dans le <b>sens inverse</b> de la modification de départ", "<b>Renforce</b> la modification de départ"],
        ["Fréquence", "La plupart des régulations hormonales", "Quelques cas"],
        ["Exemple", "Insuline et glycémie", "Ocytocine pendant l'accouchement"]]),
    n: [["memo", "Négatif = un thermostat qui corrige. Positif = une boule de neige qui grossit jusqu'à un événement final : la naissance, l'ovulation."]] },
  { id: "ac-troubles", t: "Origine des troubles endocriniens",
    h: ul(["<b>Hyposécrétion</b> : pas assez d'hormone. Exemple : manque d'insuline du diabète de type 1.", "<b>Hypersécrétion</b> : trop d'hormone. Exemple : hyperthyroïdie.", "<b>Récepteurs défectueux</b> : l'hormone est là, la cellule ne répond pas ou répond mal."]) }
] },

/* ============================================================== glandes */
glandes: { resume: "L'hypothalamus commande, l'hypophyse relaie, les glandes répondent.", blocs: [
  { id: "gl-hypothalamus", t: "Hypothalamus : la jonction",
    h: `<p>L'hypothalamus est la <b>plus importante jonction</b> entre le système nerveux et le système endocrinien. L'hypophyse a longtemps été appelée « glande maîtresse », mais elle lui obéit.</p>`
      + tab(["Reçoit des informations", "Règle"], [["Système limbique, cortex cérébral, thalamus, formation réticulaire, viscères, rétine", "Système nerveux autonome, température, faim, soif, comportement sexuel, réactions de défense (peur, colère)"]])
      + `<p>Les émotions et la douleur modifient donc son activité, puis celle des glandes.</p><p>Au moins <b>9 hormones hypothalamiques</b> et <b>7 hormones de l'adénohypophyse</b> : ces 16 hormones interviennent dans presque toutes les facettes du métabolisme.</p>` },
  { id: "gl-liens", t: "Deux liaisons avec l'hypophyse", s: ["hypophyse"],
    h: tab(["", "Adénohypophyse (lobe antérieur)", "Neurohypophyse (lobe postérieur)"], [
        ["Liaison", "Sang : <b>système porte</b> hypothalamo-hypophysaire", "Nerfs : <b>axones</b> venus de l'hypothalamus"],
        ["Fabrique des hormones", "Oui, sept", "<b>Non</b> : elle stocke et libère"],
        ["Hormones libérées", "GH, TSH, FSH, LH, prolactine, ACTH, MSH", "<b>ADH et ocytocine</b>"]])
      + `<p><b>Système porte</b> : un premier réseau de capillaires reçoit les hormones de l'hypothalamus ; des veines portes les conduisent à un second réseau, au contact des cellules de l'adénohypophyse.</p>`,
    n: [["memo", "Lobe <b>antérieur</b> = <b>atelier</b> (il fabrique). Lobe <b>postérieur</b> = <b>placard</b> (il garde)."]] },
  { id: "gl-adeno", t: "Adénohypophyse : cinq cellules, sept hormones", an: ["e10"],
    h: tab(["Cellules", "Hormones", "Cible et effet"], [
        ["Somatotropes", "<b>GH</b> (hormone de croissance)", "Les tissus cibles libèrent des somatomédines (IGF) : croissance"],
        ["Lactotropes", "<b>Prolactine</b>", "Glande mammaire : production du lait"],
        ["Thyréotropes", "<b>TSH</b>", "Thyroïde : sécrétion de T3 et T4"],
        ["Gonadotropes", "<b>FSH</b> et <b>LH</b> (gonadotrophines)", "Ovaires et testicules"],
        ["Corticotropes", "<b>ACTH</b> et MSH", "Corticosurrénale : sécrétion de cortisol"]]),
    n: [["memo", "Le nom de la cellule donne sa cible : <b>gonado</b> = gonades, <b>thyréo</b> = thyroïde, <b>cortico</b> = corticosurrénale, <b>lacto</b> = lait, <b>somato</b> = corps."]] },
  { id: "gl-hormones-h", t: "Les neuf hormones de l'hypothalamus", x: 1,
    h: tab(["Hormone", "Effet sur l'adénohypophyse"], [
        ["GHRH", "Stimule la GH"], ["GHIH (somatostatine)", "Inhibe la GH"], ["TRH", "Stimule la TSH"], ["CRH", "Stimule l'ACTH"], ["GnRH", "Stimule la FSH et la LH"], ["PRH", "Stimule la prolactine"], ["PIH (dopamine)", "Inhibe la prolactine"],
        ["ADH et ocytocine", "Aucun : elles descendent par les axones jusqu'à la neurohypophyse"]]),
    n: [["memo", "<b>R</b>H = <b>R</b>elâche (libération). <b>I</b>H = <b>I</b>nhibe."], ["hors", "Le cours donne le nombre (au moins neuf) sans la liste."]] },
  { id: "gl-adh", t: "ADH, hormone antidiurétique", s: ["traj-adh"], an: ["e1", "u11"],
    h: tab(["À savoir", "Réponse"], [
        ["Production", "<b>Hypothalamus</b>"],
        ["Stockage et libération", "<b>Neurohypophyse</b>"],
        ["Stimulus", "Hausse de l'<b>osmolarité du plasma</b> (déshydratation) ; aussi baisse du volume sanguin"],
        ["Lieu d'action", "<b>Tubule collecteur</b> (canal collecteur) du rein"],
        ["Action", "Augmente la <b>perméabilité à l'eau</b> : l'eau est réabsorbée"],
        ["Conséquence", "<b>Diurèse diminuée</b> : urine peu abondante et concentrée"]]),
    n: [["memo", "Anti-Diurétique : contre la diurèse. Moins d'eau dans l'urine, plus d'eau dans le sang."],
      ["corr", "Les notes écrivent « ADH produite par la corticosurrénale » dans le système rénine-angiotensine : il s'agit de l'<b>aldostérone</b>. L'ADH vient de l'hypothalamus."]] },
  { id: "gl-ocytocine", t: "Ocytocine",
    h: ul(["Produite par l'hypothalamus, libérée par la neurohypophyse, comme l'ADH.", "<b>Accouchement</b> : elle contracte le myomètre. Les contractions étirent le col, ce qui augmente encore sa sécrétion : <b>rétroactivation</b>.", "Allaitement : elle provoque l'éjection du lait."]),
    n: [["piege", "Prolactine = <b>production</b> du lait. Ocytocine = <b>éjection</b> du lait."]] },
  { id: "gl-thyroide", t: "Thyroïde et parathyroïdes", s: ["thyroide"],
    h: `<p>La thyroïde est très vascularisée et formée de <b>follicules</b>, qui produisent les hormones thyroïdiennes.</p>`
      + tab(["Source", "Hormone", "Effet", "Commande"], [
        ["Follicules de la thyroïde", "T3 et T4", "Augmentent le métabolisme de base, la croissance", "TSH"],
        ["Cellules parafolliculaires", "Calcitonine", "Fait baisser la calcémie", "Calcémie haute"],
        ["Quatre parathyroïdes", "Parathormone (PTH)", "Fait monter la calcémie", "Calcémie basse"]]),
    n: [["memo", "<b>C</b>alcitonine : le <b>c</b>alcium va dans l'os. <b>P</b>TH : elle <b>p</b>rend le calcium dans l'os."], ["hors", "Les notes s'arrêtent aux follicules ; calcitonine et parathormone sont des compléments."]] },
  { id: "gl-surrenale", t: "Glandes surrénales", s: ["surrenale"], an: ["u9"],
    h: tab(["Région", "Hormones", "Commande"], [
        ["Cortex, zone glomérulée", "<b>Aldostérone</b> : sodium et eau", "Angiotensine II"],
        ["Cortex, zone fasciculée", "<b>Cortisol</b> : glucose, réponse au stress", "ACTH"],
        ["Cortex, zone réticulée", "Androgènes", "ACTH"],
        ["Médulla (médullosurrénale)", "<b>Adrénaline et noradrénaline</b>", "Système nerveux sympathique"]]),
    n: [["memo", "De la surface vers le centre : <b>G-F-R</b>, pour le <b>sel</b>, le <b>sucre</b>, le <b>sexe</b>."], ["hors", "Les zones du cortex sont un complément ; le cours retient corticosurrénale (aldostérone) et médullosurrénale (noradrénaline, adrénaline)."]] },
  { id: "gl-autres", t: "Autres sources d'hormones", x: 1, an: ["e3"],
    h: tab(["Source", "Hormone", "Effet principal"], [
        ["Pancréas, cellules alpha", "Glucagon", "Élève la glycémie"],
        ["Pancréas, cellules bêta", "Insuline", "Abaisse la glycémie"],
        ["Glande pinéale", "Mélatonine", "Rythme veille-sommeil"],
        ["Rein", "EPO, forme active de la vitamine D", "Globules rouges, calcium"],
        ["Cœur", "Peptide natriurétique auriculaire", "Fait baisser la pression artérielle"],
        ["Ovaires", "Œstrogènes, progestérone, inhibine, relaxine", "Cycle de reproduction"],
        ["Testicules", "Testostérone, inhibine", "Spermatogenèse, caractères sexuels"],
        ["Placenta", "hCG", "Maintien du corps jaune"]]) }
] },

/* ============================================================== rein */
rein: { resume: "Deux organes de 150 g qui reçoivent un quart du débit cardiaque : situation, coupe, vaisseaux.", blocs: [
  { id: "re-situation", t: "Situation et dimensions", s: ["urinaire"],
    h: ul(["Organes <b>pairs</b>, <b>rétropéritonéaux</b>, en forme de haricot.", "Entre <b>T12 et L3</b>, protégés en partie par les <b>11e et 12e côtes</b>.", "Rein <b>droit plus bas</b> que le gauche, à cause du foie.", "<b>10 à 12 cm</b> de haut, <b>5 à 7 cm</b> de large, <b>3 cm</b> d'épaisseur ; <b>135 à 150 g</b>."])
      + `<p>Le rein associe un <b>filtre peu sélectif</b> et un <b>système de réabsorption</b> : réabsorption massive d'abord, ajustement fin de la composition de l'urine ensuite.</p>` },
  { id: "re-enveloppes", t: "Trois enveloppes, de la profondeur à la surface",
    h: ol(["<b>Capsule fibreuse</b> : tissu conjonctif dense, dans le prolongement de la couche externe de l'uretère. Elle maintient la forme du rein.",
      "<b>Capsule adipeuse</b> : graisse qui protège le rein et le maintient en place.",
      "<b>Fascia rénal</b> : tissu conjonctif dense qui attache le rein aux structures voisines et à la paroi abdominale."]),
    n: [["memo", "<b>F-A-F</b> : Fibreuse, Adipeuse, Fascia."]] },
  { id: "re-coupe", t: "Cortex, médulla et lobe rénal", s: ["rein-coupe"],
    h: ul(["<b>Cortex</b> : zone superficielle, rougeâtre. Il s'avance entre les pyramides par les <b>colonnes rénales</b> (de Bertin).",
      "<b>Médulla</b> : zone profonde, brunâtre, faite de <b>8 à 18 pyramides</b>. Base vers le cortex, sommet (<b>papille</b>) vers le hile.",
      "<b>Lobe rénal</b> : une pyramide, le cortex correspondant et la moitié de chaque colonne voisine.",
      "<b>Parenchyme</b> : cortex et pyramides, partie fonctionnelle du rein.",
      "<b>Hile</b> : passage du bassinet, des vaisseaux et des nerfs."]) },
  { id: "re-voies", t: "De la papille à la vessie",
    h: flux([["Papille", "sommet de la pyramide"], ["Calice mineur", "un par papille, 8 à 18"], ["Calice majeur", "2 ou 3 par rein"], ["Bassinet", "pelvis rénal"], ["Uretère", "vers la vessie"], ["Vessie", ""]]),
    n: [["memo", "Du plus petit au plus grand : <b>mineur</b> avant <b>majeur</b>, comme dans la vie."]] },
  { id: "re-debit", t: "Débit sanguin rénal", p: 1, pn: ["PARTIEL : les 2 reins ne représentent que 0,5 % de la masse corporelle totale, ils reçoivent 20-25 % du débit cardiaque au repos"], an: ["u2"],
    h: `<p>Le rein nettoie le sang et règle son volume et sa composition : il doit en recevoir beaucoup.</p>`
      + ul(["<mark class=\"pn\"><b>0,5 %</b> de la masse corporelle</mark> pour les deux reins.", "<mark class=\"pn\"><b>20 à 25 %</b> du débit cardiaque de repos</mark> (5 à 6 L/min).", "Débit sanguin rénal : <b>1 200 mL/min</b>."]),
    n: [["corr", "Les notes écrivent « 1-2 L/min » : lire <b>1,2 L/min</b>, soit 1 200 mL/min, valeur de l'annale et du cours de prépa."]] },
  { id: "re-arteres", t: "Trajet du sang dans le rein", s: ["rein-vaisseaux", "traj-rein"], p: 1, pn: ["PARTIEL : de l'artère rénale à la veine interlobulaire"], an: ["u1"],
    h: ol(["<mark class=\"pn\">Artère rénale</mark>", "<mark class=\"pn\">Artères <b>segmentaires</b></mark>", "<mark class=\"pn\">Artères <b>interlobaires</b></mark>, entre les pyramides", "<mark class=\"pn\">Artères <b>arquées</b></mark>, à la base des pyramides", "<mark class=\"pn\">Artères <b>interlobulaires</b></mark>, dans le cortex",
      "<mark class=\"pn\">Artériole glomérulaire <b>afférente</b></mark>", "<mark class=\"pn\">Capillaire <b>glomérulaire</b></mark>", "<mark class=\"pn\">Artériole glomérulaire <b>efférente</b></mark>", "<mark class=\"pn\">Capillaire <b>péritubulaire</b></mark>", "<mark class=\"pn\">Veine <b>interlobulaire</b></mark>"]),
    n: [["memo", "<b>S</b>i <b>I</b>l <b>A</b>rrive <b>I</b>ci : Segmentaires, Interlobaires, Arquées, Interlobulaires."],
      ["piege", "Inter<b>lobaire</b> (entre deux lobes) vient avant inter<b>lobulaire</b> (entre deux lobules, plus petits). <b>A</b>fférente = <b>A</b>rrive ; <b>E</b>fférente = <b>E</b>xit."]] },
  { id: "re-glomerule", t: "Un réseau capillaire unique, un nerf vasomoteur",
    h: `<p>Le capillaire glomérulaire est unique dans le corps :</p>` + ol(["il est placé <b>entre deux artérioles</b> ;", "il appartient à <b>deux systèmes</b>, cardiovasculaire et urinaire."])
      + `<p>Le <b>nerf rénal</b> entre avec l'artère. Surtout <b>sympathique</b>, il règle le calibre des vaisseaux (rôle vasomoteur).</p>` }
] },

/* ============================================================== néphron */
nephron: { resume: "Filtrer beaucoup, réabsorber presque tout, ajuster le reste : 180 L filtrés, 1 à 2 L d'urine.", blocs: [
  { id: "ne-unite", t: "Le néphron, unité fonctionnelle du rein",
    h: `<p>Le néphron filtre le sang, lui rend les substances utiles, laisse les substances inutiles et produit l'urine.</p>`
      + ul(["Environ <b>un million</b> de néphrons par rein.", "Leur nombre est <b>fixé dès la naissance</b>.", "Signes d'insuffisance rénale quand la fonction passe <b>sous 25 %</b> : les néphrons restants s'adaptent.", "Après l'ablation d'un rein, l'autre s'<b>hypertrophie</b> et atteint <b>80 %</b> de la filtration des deux reins."]),
    n: [["corr", `Les notes écrivent « un millier de néphrons » : il s'agit d'environ <b>un million</b> par rein. Moyenne mesurée : 617 000, très variable d'une personne à l'autre (${doi("10.1002/ar.1092320205", "Nyengaard et Bendtsen, 1992")}).`]] },
  { id: "ne-parties", t: "Deux parties, deux régions du rein", s: ["nephron", "corpuscule"], an: ["u6"],
    h: tab(["Partie", "Composition", "Situation"], [
        ["<b>Corpuscule rénal</b>", "Glomérule et capsule glomérulaire (de Bowman)", "Cortex"],
        ["<b>Tubule rénal</b>", "Tubule contourné proximal, anse du néphron (de Henle), tubule contourné distal", "Tubules contournés : cortex. Anse : médulla"],
        ["Tubule collecteur", "Reçoit plusieurs néphrons", "Plonge dans la médulla, jusqu'à la papille"]]),
    n: [["memo", "<b>P</b>roximal = <b>p</b>roche du glomérule ; <b>d</b>istal = à <b>d</b>istance."]] },
  { id: "ne-filtration", t: "Filtration glomérulaire", an: ["u6"],
    h: ul(["<b>Fraction de filtration</b> : <b>20 %</b> du plasma qui traverse le glomérule passe dans la capsule.", "Volume filtré par jour : environ <b>150 L</b> chez la femme, <b>180 L</b> chez l'homme.", "<b>99 %</b> retournent au sang : il reste <b>1 à 2 L d'urine</b>.", "Filtre <b>peu sélectif</b> : toutes les petites molécules passent. Le filtrat a la composition du plasma, sans les grosses protéines."])
      + tab(["Passe librement", "Ne passe pas"], [["Eau, ions, glucose, acides aminés, urée, créatinine", "Grosses protéines, globules rouges et blancs, lipides"]])
      + `<p><b>Autorégulation</b> : quand la pression artérielle varie brusquement, le débit sanguin rénal reste constant jusqu'à environ <b>80 mmHg</b>.</p>`,
    n: [["corr", "Les notes et le cours de prépa donnent 150 L pour l'homme et 180 L pour la femme : les deux valeurs sont inversées."]] },
  { id: "ne-tcp", t: "Tubule contourné proximal : réabsorption massive", an: ["u6"],
    h: ul(["<b>Eau</b> et ions : NaCl, KCl, bicarbonate de sodium. Réabsorption <b>active</b> des ions, l'eau suit.", "<b>Glucose et acides aminés : réabsorbés en totalité</b>.", "Bicarbonate : réabsorbé presque en totalité.", "De nombreux médicaments y sont, au contraire, <b>sécrétés</b> dans l'urine."])
      + `<p>À la sortie, il reste <b>30 %</b> du volume filtré, à la <b>même osmolarité</b> que le plasma : ni concentration, ni dilution.</p>`,
    n: [["corr", `« Glucose 1,8 g/min » dans les notes : le repère est une <b>concentration</b>. Au-delà d'environ <b>1,8 g par litre de sang</b>, la réabsorption est dépassée et du glucose passe dans l'urine (${doi("10.1111/j.1464-5491.2009.02894.x", "Gerich, 2010")}).`]] },
  { id: "ne-anse", t: "Anse du néphron", an: ["u6"],
    h: tab(["Branche", "Ce qui sort du tubule", "Pourquoi"], [
        ["Descendante", "<b>L'eau</b>", "La médulla est de plus en plus concentrée : elle attire l'eau"],
        ["Ascendante", "<b>Le sodium et le chlore</b>", "Paroi <b>imperméable à l'eau</b> : le sel sort seul"]]),
    n: [["memo", "On <b>descend</b> à la plage : l'eau s'en va. On <b>remonte</b> : le sel s'en va."],
      ["corr", `Le cours de prépa décrit une « entrée d'eau » dans la branche ascendante : elle est imperméable à l'eau (${doi("10.2215/CJN.08750812", "Dantzler et coll., 2014")}).`]] },
  { id: "ne-tcd", t: "Tubule contourné distal et appareil juxtaglomérulaire", an: ["u6", "u9"],
    h: `<p><b>Réabsorption de Na⁺</b> en échange d'un ion <b>K⁺ ou H⁺</b>, sous l'influence de l'<b>aldostérone</b>.</p>`
      + `<p>Une partie du tubule distal touche l'artériole afférente : c'est la <b>macula densa</b>. Avec les cellules de l'artériole qui libèrent la rénine, elle forme l'<b>appareil juxtaglomérulaire</b>.</p>`,
    n: [["corr", "Les notes placent la réabsorption de sodium sous aldostérone dans le TCP : elle a lieu dans le tubule contourné <b>distal</b>, comme dans l'annale."],
      ["verif", `Les travaux récents étendent l'action de l'aldostérone à la fin du tubule distal et au tubule collecteur (${doi("10.1007/s40620-019-00684-1", "Rossi et coll., 2020")}). Réponse attendue à l'examen : tubule contourné distal.`]] },
  { id: "ne-collecteur", t: "Tubule collecteur : l'eau sous contrôle de l'ADH", w: "adh", an: ["e1", "u11"],
    h: `<p>Le tubule collecteur descend dans une médulla de plus en plus concentrée. Il porte des canaux à eau, les <b>aquaporines</b>, sensibles à l'<b>ADH</b>.</p>`,
    n: [["memo", "ADH présente : robinet ouvert <b>vers le sang</b>, urine rare et foncée. ADH absente : l'eau reste dans l'urine, claire et abondante."]] },
  { id: "ne-bilan", t: "Bilan, segment par segment", s: ["nephron-pas"], an: ["u6"],
    h: tab(["Segment", "Action principale", "Réglage"], [
        ["Corpuscule rénal", "<b>Filtration</b> du plasma", "Pression du sang, autorégulation"],
        ["Tubule proximal", "Réabsorption <b>massive</b> : eau, ions, glucose, acides aminés", "Aucun réglage fin"],
        ["Anse, branche descendante", "Sortie d'<b>eau</b>", "Concentration de la médulla"],
        ["Anse, branche ascendante", "Sortie de <b>NaCl</b>", ""],
        ["Tubule distal", "<b>Na⁺</b> contre K⁺ ou H⁺", "<b>Aldostérone</b>"],
        ["Tubule collecteur", "Réabsorption d'<b>eau</b>", "<b>ADH</b>"]]),
    n: [["piege", "Les corrigés d'annale s'arrêtent souvent au tubule distal : ajouter le <b>tubule collecteur</b> et l'ADH."]] },
  { id: "ne-destin", t: "Le sort de chaque substance",
    h: tab(["Substance", "Filtrée", "Ensuite", "Dans l'urine"], [
        ["Glucose", "Oui", "Réabsorbé en totalité (tubule proximal)", "Absent"],
        ["Acides aminés", "Oui", "Réabsorbés en totalité (tubule proximal)", "Absents"],
        ["Urée", "Oui", "En partie réabsorbée", "Présente"],
        ["Créatinine", "Oui", "Ni réabsorbée ni sécrétée, d'après le cours", "Présente"],
        ["Grosses protéines", "Non", "", "Absentes"],
        ["Lipides", "Non", "", "Absents : une lipurie est toujours pathologique"]]),
    n: [["verif", `Une petite partie de la créatinine est en réalité sécrétée par le tubule (${doi("10.1038/ki.1985.205", "Shemesh et coll., 1985")}). Réponse du cours : ni réabsorbée ni sécrétée.`],
      ["hors", "La clairance, traitée en prépa, n'est pas demandée au partiel."]] }
] },

/* ============================================================== fonctions du rein */
fonctions: { resume: "Homéostasie du sang : sept missions, et deux hormones qui règlent le sel et l'eau.", blocs: [
  { id: "fo-missions", t: "Fonction principale et sept missions", an: ["u3", "u4", "u10"],
    h: `<p class="def-forte"><b>Fonction principale : le maintien de l'homéostasie sanguine.</b></p>`
      + ol(["<b>Excrétion</b> des déchets et des substances étrangères", "Régulation de l'<b>eau et des électrolytes</b>", "Régulation du <b>pH</b> sanguin", "Régulation de la <b>pression artérielle</b>", "Régulation de la <b>glycémie</b>", "Contrôle de l'<b>érythropoïèse</b> (EPO)", "Activation de la <b>vitamine D</b>"]),
    n: [["memo", "<b>1</b> excrétion, <b>4</b> régulations (eau, pH, pression, glycémie), <b>2</b> activations (globules rouges, vitamine D)."]] },
  { id: "fo-dechets", t: "Déchets et substances étrangères",
    h: tab(["Déchet", "Origine"], [
        ["Ammoniac et <b>urée</b>", "Désamination des acides aminés ; le foie transforme l'ammoniac en urée"],
        ["<b>Acide urique</b>", "Acides nucléiques"], ["<b>Créatinine</b>", "Créatine des muscles"], ["<b>Bilirubine</b>", "Hémoglobine"],
        ["Substances étrangères", "Médicaments, drogues, toxines de l'environnement"]]),
    n: [["memo", "Acide urique : acides nucléiques, deux « acides » qui vont ensemble. Bili<b>rub</b>ine : <b>rub</b>is, le rouge du sang."]] },
  { id: "fo-ions", t: "Eau, ions et pH",
    h: ul(["Le rein conserve ou élimine l'eau : il maintient l'<b>osmolarité du plasma</b> autour de <b>300 mosmol/L</b>.", "Il stabilise la composition du sang en ions.", "<b>pH</b> : il excrète des <b>H⁺</b> et retient les <b>HCO₃⁻</b>. L'urine est donc en général acide."]) },
  { id: "fo-glycemie", t: "Glycémie",
    h: `<p>Le rein peut fabriquer du glucose à partir de la <b>glutamine</b>, un acide aminé : c'est la <b>néoglucogenèse</b>. Le foie reste l'organe principal de cette régulation.</p>`,
    n: [["corr", `Le cours de prépa cite les acides gras parmi les sources de ce glucose. Les acides gras n'en donnent pas : le rein utilise surtout le lactate, la glutamine et le glycérol (${doi("10.2337/diacare.24.2.382", "Gerich et coll., 2001")}).`]] },
  { id: "fo-epo", t: "EPO et vitamine D",
    h: tab(["", "EPO (érythropoïétine)", "Vitamine D active"], [
        ["Rôle du rein", "La sécrète, dans le cortex", "Termine son activation"],
        ["Effet", "Stimule la production des <b>globules rouges</b> dans la moelle osseuse", "Absorption digestive du <b>calcium</b> ; fixation sur l'os ; résorption osseuse en présence de parathormone"]]),
    n: [["memo", "Rein malade : anémie (manque d'EPO) et os fragiles (manque de vitamine D active)."]] },
  { id: "fo-sraa", t: "Système rénine-angiotensine-aldostérone", s: ["sraa"], an: ["u5", "u9"],
    h: `<p><b>Déclencheurs</b> : baisse de la pression dans l'artère rénale, stimulation sympathique.</p>`
      + ol(["Le <b>rein</b> libère la <b>rénine</b>, une enzyme.", "La rénine transforme l'<b>angiotensinogène</b>, produit par le <b>foie</b>, en <b>angiotensine I</b>.", "L'<b>enzyme de conversion</b>, surtout dans les <b>poumons</b>, la transforme en <b>angiotensine II</b>.",
        "L'<b>angiotensine II</b> provoque une <b>vasoconstriction</b>, stimule la sécrétion d'<b>aldostérone</b> et <b>inhibe la rénine</b>.", "L'<b>aldostérone</b> fait réabsorber le sodium : l'eau suit."])
      + `<p class="def-forte"><b>But final</b> : relever le <b>volume sanguin</b> et la <b>pression artérielle</b>.</p>`,
    n: [["memo", "Rein, foie, poumons, surrénale, rein : le tour des organes. Angiotensine <b>I</b> = <b>i</b>nactive."],
      ["piege", "La question « Quel est son but final ? » n'a pas de réponse dans le corrigé qui circule."]] },
  { id: "fo-aldo", t: "Aldostérone", an: ["u9"],
    h: tab(["À savoir", "Réponse"], [
        ["Production", "<b>Corticosurrénale</b>"], ["Stimulus", "<b>Angiotensine II</b>"], ["Lieu d'action", "<b>Tubule contourné distal</b>"],
        ["Action", "Réabsorption du <b>sodium</b>, en échange de K⁺ ou de H⁺"], ["Conséquence", "L'eau suit : volume sanguin et <b>pression artérielle augmentés</b>"]]) },
  { id: "fo-duo", t: "ADH ou aldostérone", an: ["e1", "u9", "u11"],
    h: tab(["", "ADH", "Aldostérone"], [
        ["Production", "Hypothalamus", "Corticosurrénale"], ["Libération", "Neurohypophyse", "Corticosurrénale"], ["Stimulus", "Osmolarité du plasma en hausse", "Angiotensine II"],
        ["Cible", "Tubule <b>collecteur</b>", "Tubule contourné <b>distal</b>"], ["Réabsorbe", "<b>L'eau</b>", "<b>Le sodium</b>, l'eau suit"], ["Nature", "Peptidique, hydrosoluble", "Stéroïde, liposoluble"], ["Diurèse", "Diminuée", "Diminuée"], ["Pression artérielle", "Soutenue", "Augmentée"]]),
    n: [["memo", "A<b>D</b>H : <b>d</b>e l'eau. Aldo<b>s</b>térone : du <b>s</b>el."]] }
] },

/* ============================================================== miction */
miction: { resume: "Ce que contient l'urine, pourquoi elle ne remonte pas, comment la vessie se vide.", blocs: [
  { id: "mi-urine", t: "Composition de l'urine", an: ["u7"],
    h: `<p><b>95 % d'eau, 5 % de solutés.</b> Jaune plus ou moins foncé ; <b>pH de 4,5 à 8</b>, plutôt acide, selon l'alimentation.</p>`
      + tab(["Présence normale", "Présence anormale"], [["Eau ; <b>urée</b> (soluté le plus abondant) et ammoniac ; acide urique ; créatinine ; ions Na⁺, K⁺, Cl⁻", "Glucose ; protéines ; lipides ; globules rouges ; globules blancs ; hémoglobine ; bilirubine"]]),
    n: [["corr", `Couleur : les notes citent l'« urobilirubine ». Le pigment jaune est l'<b>urobiline</b>, qui dérive de la bilirubine (${doi("10.1038/s41564-023-01549-x", "Hall et coll., 2024")}).`],
      ["verif", `Odeur : le cours l'attribue à l'ammoniac. L'urine fraîche en contient peu ; il apparaît surtout quand des bactéries dégradent l'urée après l'émission (${doi("10.1016/S0043-1354(03)00065-4", "Udert et coll., 2003")}).`]] },
  { id: "mi-anormal", t: "Ce que peut signaler un élément anormal", x: 1,
    h: tab(["Élément", "Cause possible"], [["Glucose", "Glycémie trop haute : réabsorption dépassée"], ["Protéines", "Filtre glomérulaire abîmé"], ["Lipides", "Maladie du filtre ; toujours pathologique"], ["Globules rouges", "Calcul, infection, lésion des voies urinaires"], ["Globules blancs", "Infection urinaire"], ["Hémoglobine", "Destruction de globules rouges dans le sang"], ["Bilirubine", "Atteinte du foie ou des voies biliaires"]]) },
  { id: "mi-reflux", t: "Mécanisme anti-reflux", s: ["vessie"], p: 1, pn: ["Partiel : le mécanisme anti-reflux est lié à l'abouchement oblique des uretères dans le muscle de la vessie (détrusor)"], an: ["u8"],
    h: ol(["<mark class=\"pn\">Les uretères traversent <b>en oblique</b> le muscle de la vessie, le <b>détrusor</b></mark>.", "<mark class=\"pn\">La vessie se remplit : la <b>pression</b> comprime ces orifices obliques</mark>.", "Le passage se ferme : l'urine ne remonte pas."])
      + `<p><b>Si le mécanisme fait défaut</b> : reflux, remontée de bactéries, infection du rein (<b>pyélonéphrite</b>).</p>`,
    n: [["corr", "Les notes situent l'arrivée des uretères sur la face « postéro-supérieure ». Ils s'ouvrent à la <b>base</b> de la vessie, en arrière et en bas : aux deux angles supérieurs du trigone."],
      ["memo", "Un tuyau pincé sous un matelas qui gonfle : plus la vessie se remplit, plus il se ferme."]] },
  { id: "mi-remplissage", t: "Phase statique : le remplissage", p: 1, pn: ["Partiel, la miction : avant la phase dynamique, il y a une phase statique de remplissage"],
    h: `<p>La vessie se remplit peu à peu, avec un étirement faible de sa paroi. L'urine est retenue par <b>deux réflexes spinaux</b> :</p>`
      + tab(["Réflexe", "Centre", "Effet"], [
        ["<b>Sympathique</b>", "Moelle, <b>T11 à L3</b>", "Détrusor <b>relâché</b>, sphincter lisse de l'urètre <b>contracté</b>"],
        ["<b>Somatique</b>", "Moelle sacrée, <b>S3</b>", "Sphincter externe (strié) de l'urètre <b>contracté</b>"]]),
    n: [["memo", "<b>S</b>ympathique : <b>s</b>tocke. <b>P</b>arasympathique : fait <b>p</b>ipi."],
      ["verif", `Les travaux de référence donnent T11 à L2 pour le sympathique, S2 à S4 pour le parasympathique et le somatique (${doi("10.1038/nrn2401", "Fowler et coll., 2008")}). Réponses du cours : T11 à L3, S2-S3 et S3.`]] },
  { id: "mi-vidange", t: "Phase dynamique : la miction", w: "miction",
    h: ol(["La vessie contient <b>200 à 400 mL</b> : la pression sur la paroi augmente fortement.", "Les <b>mécanorécepteurs</b> envoient des influx vers le <b>centre parasympathique</b> (<b>S2-S3</b>).", "Réponse parasympathique : <b>détrusor contracté</b>, <b>sphincter lisse relâché</b>.", "Le sphincter externe s'ouvre, si la personne l'autorise."])
      + `<p>La miction associe des contractions involontaires et volontaires : vessie, urètre, muscles profonds du plancher pelvien.</p>` },
  { id: "mi-controle", t: "Contrôle volontaire et centres supérieurs",
    h: ul(["Le contrôle volontaire se limite à <b>autoriser ou refuser</b> la miction.", "Il porte sur le <b>sphincter externe</b> de l'urètre et les <b>muscles du plancher pelvien</b>, commandés par le cortex cérébral.", "L'apprentissage de la propreté est l'apprentissage de ce contrôle.", "Autres centres qui interviennent : <b>thalamus, hypothalamus, système limbique</b>. D'où l'effet du froid, du stress ou des émotions."]),
    n: [["piege", "Détrusor et sphincter interne sont des muscles <b>lisses</b> : aucune commande volontaire."]] }
] },

/* ============================================================== appareil masculin */
masculin: { resume: "Gonades, conduits, glandes annexes : le trajet des spermatozoïdes, du testicule au méat.", blocs: [
  { id: "ma-parties", t: "Trois parties, trois rôles", s: ["genital-m"],
    h: tab(["Partie", "Organes", "Rôle"], [
        ["<b>Gonades</b>", "Testicules", "Produire les spermatozoïdes et sécréter la testostérone"],
        ["<b>Conduits</b>", "Épididyme, conduit déférent, conduit éjaculateur, urètre", "Transporter, stocker et faire mûrir les spermatozoïdes"],
        ["<b>Glandes sexuelles annexes</b>", "Vésicules séminales, prostate, glandes bulbo-urétrales", "Produire la partie liquide du sperme, qui nourrit les spermatozoïdes"]]) },
  { id: "ma-scrotum", t: "Scrotum et température",
    h: ul(["Structure de soutien des testicules : peau marquée par le <b>raphé</b>, fascia, <b>septum</b> qui sépare les deux loges.", "<b>Dartos</b> : muscle lisse, dans la paroi du scrotum. <b>Crémaster</b> : muscle lié à chaque testicule.", "Température inférieure de <b>2 à 3 °C</b> à celle du corps : la spermatogenèse est <b>sensible à la chaleur</b>."])
      + tab(["Température", "Dartos et crémaster", "Testicules"], [["Froid", "Contractés", "Remontent, se réchauffent"], ["Chaud", "Relâchés", "Descendent, se refroidissent"]]) },
  { id: "ma-descente", t: "Descente des testicules et cryptorchidie",
    h: `<p>Les testicules se forment près des reins et descendent dans le scrotum par les <b>canaux inguinaux</b>, au cours de la seconde moitié du <b>7e mois</b> de grossesse. Ils entraînent un feuillet du péritoine, qui forme leur séreuse.</p>`
      + ul(["<b>Hydrocèle</b> : épanchement de liquide dans cette séreuse, présent chez certains nouveau-nés.", "Anasarque : épanchement dans toutes les séreuses.", "<b>Cryptorchidie</b> : testicule non descendu. <b>3 %</b> des naissances à terme, <b>30 %</b> des prématurés, descente spontanée dans <b>80 %</b> des cas.", "Testicule resté dans l'abdomen : risque de <b>stérilité</b> et de <b>cancer</b> augmenté."]),
    n: [["verif", `Le cours donne un risque de cancer 30 à 50 fois plus élevé. Une méta-analyse de 2013 le chiffre à environ <b>3 fois</b> (2,9) pour une cryptorchidie isolée (${doi("10.1136/archdischild-2012-302051", "Lip et coll., 2013")}).`]] },
  { id: "ma-testicule", t: "Testicule", s: ["testicule"],
    h: ul(["Glande ovale de <b>5 cm</b> de long, <b>10 à 15 g</b>.", "<b>Albuginée</b> : capsule fibreuse, dont les cloisons divisent le testicule en <b>200 à 300 lobules</b>.", "Chaque lobule contient <b>1 à 3 tubules séminifères contournés</b> (TSC), de <b>50 à 60 cm</b> chacun.", "Les TSC se jettent dans le <b>rete testis</b>, réseau de conduits relié à l'épididyme par les <b>canalicules efférents</b>."]) },
  { id: "ma-epididyme", t: "Épididyme : la maturation s'y termine", an: ["m7"],
    h: ul(["Organe de <b>4 cm</b>, en forme de virgule, sur le bord postéro-supérieur du testicule : <b>tête, corps, queue</b>.", "Conduit épididymaire pelotonné de <b>6 m</b>.", "<b>Maturation des spermatozoïdes en 10 à 14 jours</b> : ils y acquièrent leur mobilité et leur pouvoir fécondant.", "Stockage possible pendant plusieurs mois."]),
    n: [["corr", `Annale « Dans quelle structure se termine la maturation ? » : la réponse qui circule est « conduit efférent ». Le cours donne le <b>conduit de l'épididyme</b>, comme les travaux sur l'homme (${doi("10.1093/humupd/dmw015", "Sullivan et Mieusset, 2016")}).`],
      ["verif", `Temps de passage mesuré chez l'homme : environ 3 jours, variable (${doi("10.1016/s0022-5347(17)55377-x", "Amann et Howards, 1980")}). Réponse du cours : 10 à 14 jours.`]] },
  { id: "ma-deferent", t: "Conduit déférent, cordon spermatique, urètre",
    h: ul(["<b>Conduit déférent</b> : <b>45 cm</b>. Il stocke et transporte les spermatozoïdes, et s'élargit en <b>ampoule</b> près de la prostate.", "<b>Cordon spermatique</b> : conduit déférent, artère et veines testiculaires, nerfs, vaisseaux lymphatiques, muscle crémaster.", "<b>Conduit éjaculateur</b> : réunion du conduit déférent et du conduit de la vésicule séminale. Il s'ouvre dans l'urètre prostatique.", "<b>Urètre</b> : parties <b>prostatique</b>, <b>membranacée</b> (périnée), puis <b>spongieuse</b>, jusqu'au méat."]),
    n: [["corr", "Les notes écrivent « conduit spermatique » : le terme exact est <b>cordon spermatique</b>. Elles définissent la varicocèle comme un « œdème » : c'est une <b>dilatation des veines</b> du cordon."]] },
  { id: "ma-glandes", t: "Glandes sexuelles annexes",
    h: tab(["Glande", "Liquide", "Part du sperme", "Rôle"], [
        ["<b>Vésicules séminales</b> (5 cm)", "Alcalin, riche en <b>fructose</b>", "60 %", "Énergie ; neutralise l'acidité de l'urètre et du vagin"],
        ["<b>Prostate</b> (4 × 3 × 2 cm, balle de golf)", "<b>Laiteux</b>, légèrement acide", "25 %", "Participe à la mobilité et à la survie des spermatozoïdes"],
        ["<b>Glandes bulbo-urétrales</b> (de Cowper)", "Alcalin et <b>muqueux</b>", "Faible", "Pendant l'excitation : neutralise l'urètre, lubrifie"]])
      + `<p>La prostate grossit jusqu'à la puberté, plus vite jusqu'à 30 ans, se stabilise jusqu'à 45 ans, puis peut grossir de nouveau.</p>`,
    n: [["corr", "Les notes écrivent que les vésicules neutralisent « l'alcalinité » : leur liquide <b>alcalin</b> neutralise l'<b>acidité</b>. « Cooper » : lire <b>Cowper</b>."],
      ["hors", "La valeur de 60 % est notée « ne pas apprendre »."]] },
  { id: "ma-trajet", t: "Du testicule au méat urétral", s: ["traj-sperme"], an: ["m9"],
    h: ol(["Testicule : <b>tubules séminifères contournés</b>, puis <b>rete testis</b>", "<b>Canalicules efférents</b>", "<b>Épididyme</b>", "<b>Conduit déférent</b> et son ampoule", "<b>Vésicule séminale</b>, dont le conduit rejoint le déférent", "<b>Conduit éjaculateur</b>", "<b>Prostate</b> et urètre prostatique", "Urètre <b>membranacé</b>, avec les <b>glandes bulbo-urétrales</b>", "Urètre <b>spongieux</b>", "<b>Méat urétral</b>"]),
    n: [["corr", "Le corrigé qui circule donne la liste à l'envers et oublie la partie membranacée de l'urètre."]] },
  { id: "ma-penis", t: "Pénis, érection, éjaculation",
    h: `<p>Trois corps érectiles : <b>deux corps caverneux</b> et <b>un corps spongieux</b>, qui contient l'urètre.</p>`
      + tab(["Étape", "Commande", "Effet"], [
        ["Érection", "Réflexe <b>parasympathique</b>, S2 à S4", "Libération de <b>NO</b> : le muscle lisse des artérioles se relâche, le sang remplit les corps érectiles"],
        ["Éjaculation", "Réflexe <b>sympathique</b>, L1-L2", "Sperme poussé vers l'urètre ; <b>sphincter lisse fermé</b> à la base de la vessie"],
        ["Éjaculation", "Réflexe <b>somatique</b>", "Contraction des muscles du périnée"]]),
    n: [["memo", "<b>P</b>arasympathique : <b>p</b>ointe (érection). <b>S</b>ympathique : <b>s</b>ortie (éjaculation)."],
      ["corr", `Les notes associent le réflexe parasympathique à une contraction des muscles lisses de l'urètre. Il commande l'<b>érection</b> ; le sympathique contracte le muscle lisse des voies génitales (${doi("10.1111/j.1743-6109.2011.02450.x", "Giuliano, 2011")}).`]] }
] },

/* ============================================================== spermatogenèse */
spermato: { resume: "Environ soixante-dix jours pour passer de la spermatogonie au spermatozoïde, sous la commande de deux hormones hypophysaires.", blocs: [
  { id: "sp-cellules", t: "Trois types de cellules", p: 1, pn: ["PARTIEL : 2 types de cellules dans le TSC, les cellules spermatogéniques et les cellules de Sertoli", "PARTIEL : rôle des cellules de Sertoli"], an: ["m6", "m8"],
    h: tab(["Cellule", "Place", "Rôle"], [
        ["<mark class=\"pn\"><b>Spermatogénique</b></mark>", "Dans le tubule", "Cellules germinales venues du sac vitellin, arrivées dans le testicule à la <b>5e semaine</b> ; deviennent les spermatogonies, puis les spermatozoïdes"],
        ["<mark class=\"pn\"><b>Sertoli</b></mark> (soutien)", "Dans le tubule", "Soutient les cellules, accompagne et oriente la libération des spermatozoïdes ; forme la <b>barrière hémato-testiculaire</b>"],
        ["<b>Leydig</b> (interstitielle)", "<b>Entre</b> les tubules", "Sécrète la <b>testostérone</b>, qui commande les étapes finales de la spermatogenèse"]])
      + `<p><b>Barrière hémato-testiculaire</b> : elle empêche le système immunitaire de réagir aux antigènes des spermatozoïdes.</p>`,
    n: [["memo", "<b>S</b>ertoli = <b>S</b>outien. <b>L</b>eydig = <b>L</b>H, et testostérone."]] },
  { id: "sp-etapes", t: "De la spermatogonie au spermatozoïde", s: ["spermatogenese"], p: 1, pn: ["PARTIEL : durée de la spermatogenèse 65-75 j ; les spermatogonies sont des cellules diploïdes 2n"], an: ["m1"],
    h: `<p><mark class="pn"><b>Durée : 65 à 75 jours</b></mark>, de la puberté jusqu'au décès.</p>`
      + tab(["Cellule", "Chromosomes", "Événement"], [
        ["Spermatogonie", "<mark class=\"pn\"><b>2n</b> = 46</mark>", "Mitoses. Type A : reste cellule souche. Type B : entre dans la spermatogenèse. Environ un milliard dans les deux testicules"],
        ["Spermatocyte I", "2n = 46, à deux chromatides", "Franchit la barrière. <b>Crossing-over</b> entre homologues, puis <b>méiose I</b>"],
        ["Deux spermatocytes II", "<b>n</b> = 23, à deux chromatides", "<b>Méiose II</b> : les chromatides se séparent"],
        ["Quatre spermatides", "n = 23, à une chromatide", "Toutes différentes ; se transforment"],
        ["Quatre spermatozoïdes", "n = 23", "Libérés dans la lumière du tubule"]]),
    n: [["corr", "Les notes écrivent « mitose haploïde, méiose diploïde ». C'est l'inverse : la <b>mitose garde 2n</b>, la <b>méiose donne n</b>."],
      ["verif", `Durée mesurée chez l'homme avec un traceur : 64 ± 8 jours (${doi("10.1016/S0022-5347(05)00053-4", "Misell et coll., 2006")}). Réponse attendue : 65 à 75 jours.`]] },
  { id: "sp-spermatozoide", t: "Structure du spermatozoïde",
    h: tab(["Partie", "Contenu", "Rôle"], [
        ["<b>Tête</b>", "Noyau à 23 chromosomes, coiffé par l'<b>acrosome</b>", "Porter l'ADN ; les enzymes de l'acrosome aident à pénétrer l'ovocyte"],
        ["<b>Flagelle</b>", "Col, <b>pièce intermédiaire</b> riche en <b>mitochondries</b>, puis pièce principale et pièce terminale", "Se déplacer ; les mitochondries fournissent l'énergie"]]) },
  { id: "sp-chiffres", t: "Production et survie", an: ["m2", "m3"],
    h: ul(["<b>300 millions</b> de spermatozoïdes formés chaque jour.", "Survie : <b>plusieurs mois</b> dans les voies génitales masculines.", "Survie : <b>48 à 72 heures</b> dans les voies génitales féminines."]),
    n: [["memo", "Des <b>mois</b> chez lui, <b>deux ou trois jours</b> chez elle."],
      ["verif", `Production mesurée : 45 à 207 millions par jour (${doi("10.1016/s0022-5347(17)55377-x", "Amann et Howards, 1980")}). Grossesses observées après un rapport jusqu'à 5 jours avant l'ovulation (${doi("10.1056/NEJM199512073332301", "Wilcox et coll., 1995")}). Réponses attendues : 300 millions, 48 à 72 h.`]] },
  { id: "sp-sperme", t: "Sperme", an: ["m4"],
    h: tab(["Caractère", "Valeur"], [["Volume d'un éjaculat", "<b>2,5 à 5 mL</b>"], ["Concentration", "<b>50 à 150 millions</b> de spermatozoïdes par mL"], ["pH", "<b>7,2 à 7,7</b>, légèrement alcalin"], ["Seuil de fertilité du cours", "20 millions par mL"], ["Coagulation", "En 5 minutes, puis liquéfaction en une quinzaine de minutes"]]),
    n: [["verif", `Seuil : la limite basse retenue depuis 2021 est de 16 millions par mL (${doi("10.1111/andr.12983", "Campbell et coll., 2021")}). Réponse du cours : 20 millions.`]] },
  { id: "sp-testosterone", t: "Testostérone et dihydrotestostérone", p: 1, pn: ["Partiel : pendant le développement prénatal, la testostérone favorise la descente des testicules ; pendant la puberté, les caractères sexuels secondaires"], an: ["m5", "m6"],
    h: `<p>Les cellules de Leydig sécrètent la <b>testostérone</b> ; une partie est transformée en <b>dihydrotestostérone</b> (DHT).</p>`
      + tab(["Période", "Effets"], [
        ["<mark class=\"pn\"><b>Développement prénatal</b></mark>", "<mark class=\"pn\">Testostérone : <b>descente des testicules</b></mark>. Dihydrotestostérone : <b>formation des organes génitaux externes</b>"],
        ["<mark class=\"pn\"><b>Puberté</b></mark>", "Développement et volume des organes génitaux ; <mark class=\"pn\"><b>caractères sexuels secondaires</b></mark> ; étapes finales de la spermatogenèse"]]) },
  { id: "sp-commande", t: "Commande par l'hypophyse", s: ["traj-testo"], an: ["m6"],
    h: tab(["Hormone", "Cellule cible", "Effet"], [["<b>LH</b>", "<b>Leydig</b>", "Sécrétion de testostérone"], ["<b>FSH</b>", "<b>Sertoli</b>", "Sécrétion de la protéine liant les androgènes (ABP)"]])
      + `<p>Rétro-inhibition : la testostérone freine la LH, l'inhibine des cellules de Sertoli freine la FSH.</p>`,
    n: [["corr", "Les notes écrivent que l'ABP « transporte la testostérone vers le reste » du corps. Elle la <b>retient près des tubules</b>, où sa concentration doit rester élevée."]] }
] },

/* ============================================================== appareil féminin */
feminin: { resume: "L'ovaire libère, la trompe capte, l'utérus accueille.", blocs: [
  { id: "fe-organes", t: "Organes et rôles", s: ["genital-f"],
    h: tab(["Organe", "Rôle"], [["<b>Ovaires</b>", "Produire les gamètes ; sécréter les œstrogènes et la progestérone"], ["<b>Trompes utérines</b>", "Capter l'ovocyte ; siège de la fécondation"], ["<b>Utérus</b>", "Implantation, grossesse, règles, accouchement"], ["<b>Vagin</b>", "Reçoit les spermatozoïdes ; passage des règles et de l'enfant"]])
      + `<p>Les ovaires descendent jusqu'au détroit supérieur du bassin au <b>3e mois</b> du développement.</p>` },
  { id: "fe-ovaire", t: "Ovaire, de la surface à la profondeur", s: ["ovaire"],
    h: ol(["<b>Épithélium germinal</b> : en continuité avec le péritoine.", "<b>Albuginée</b> : capsule blanchâtre de tissu conjonctif dense.", "<b>Cortex</b> : follicules ovariques et tissu de soutien.", "<b>Médulla</b> : tissu conjonctif lâche, vaisseaux sanguins et lymphatiques, nerfs."])
      + ul(["<b>Follicule</b> : un ovocyte entouré de cellules qui le nourrissent, le protègent et sécrètent des œstrogènes.", "<b>Follicule de De Graaf</b> : follicule mûr, qui expulse l'ovocyte II à l'ovulation.", "<b>Corps jaune</b> : reste du follicule après l'ovulation ; il sécrète de la progestérone et des œstrogènes.", "<b>Corps blanc</b> : cicatrice du corps jaune."]),
    n: [["verif", `Les notes décrivent un tissu de soutien fait surtout de myocytes lisses. Les travaux récents décrivent surtout des cellules de type <b>fibroblaste</b> (${doi("10.1530/REP-19-0501", "Kinnear et coll., 2020")}).`]] },
  { id: "fe-trompe", t: "Trompes utérines",
    h: ul(["Environ <b>10 cm</b>, dans le pli du ligament large.", "<b>Infundibulum</b> : extrémité externe, en entonnoir, ouverte dans la cavité pelvienne. Bordée de <b>franges</b> ; l'une est fixée à l'ovaire, les autres créent un mouvement qui attire l'ovocyte.", "<b>Ampoule</b> : partie la plus longue et la plus large, siège normal de la <b>fécondation</b>.", "<b>Isthme</b> : partie étroite, contre l'utérus."]) },
  { id: "fe-uterus", t: "Utérus : forme et position", s: ["uterus"],
    h: ul(["Femme nulligeste (jamais enceinte) : <b>7 cm</b> de long, <b>5 cm</b> de large, <b>2,5 cm</b> d'épaisseur.", "<b>Fundus</b> : partie supérieure. <b>Corps</b> : contient la cavité utérine. <b>Col</b> : s'ouvre dans le vagin.", "<b>Antéversion</b> : l'utérus bascule en avant, au-dessus de la vessie.", "Plus petit après la ménopause (atrophie)."]) },
  { id: "fe-roles", t: "Cinq rôles de l'utérus", p: 1, pn: ["PARTIEL ++ : l'utérus a 5 fonctions"], an: ["f5"],
    h: ol(["<mark class=\"pn\"><b>Trajet des spermatozoïdes</b> déposés dans le vagin</mark>, vers les trompes", "<mark class=\"pn\">Siège de l'<b>implantation</b></mark> de l'ovule fécondé", "<mark class=\"pn\">Siège du <b>développement du fœtus</b></mark> pendant la grossesse", "<mark class=\"pn\">Participation à l'<b>accouchement</b></mark> par ses contractions", "<mark class=\"pn\">Source du <b>flux menstruel</b></mark> en l'absence d'implantation"]),
    n: [["memo", "Dans l'ordre du temps : il <b>laisse passer</b>, <b>accueille</b>, <b>nourrit</b>, <b>expulse</b> ; sinon, il <b>saigne</b>."],
      ["corr", "Les notes parlent d'implantation de la « morula » : l'embryon s'implante au stade suivant, celui de <b>blastocyste</b>."]] },
  { id: "fe-tuniques", t: "Trois tuniques, deux couches d'endomètre", an: ["f14"],
    h: tab(["Tunique", "Composition", "Rôle"], [
        ["<b>Périmétrium</b>", "Prolongement du péritoine", "Enveloppe externe"],
        ["<b>Myomètre</b>", "Trois feuillets de myocytes lisses", "Contractions sous l'effet de l'ocytocine : accouchement"],
        ["<b>Endomètre</b>", "Muqueuse très vascularisée, en <b>deux couches</b>", "Implantation ; règles"]])
      + ul(["<b>Couche basale</b> : <b>permanente</b> ; elle reconstitue l'autre couche après chaque menstruation.", "<b>Couche fonctionnelle</b> : tapisse la cavité ; <b>éliminée</b> pendant les règles."]),
    n: [["memo", "<b>Bas</b>ale : la <b>bas</b>e, elle reste."]] },
  { id: "fe-vaisseaux", t: "Vascularisation de l'utérus", s: ["traj-uterus"],
    h: ol(["<b>Artère utérine</b>, née de l'artère iliaque interne", "<b>Artères arquées</b>, dans le myomètre", "<b>Artères radiales</b>", "<b>Artérioles droites</b> : couche basale. <b>Artérioles spiralées</b> : couche fonctionnelle"])
      + `<p>Trois raisons d'une vascularisation abondante : croissance d'une nouvelle <b>couche fonctionnelle</b>, <b>nidation</b>, formation du <b>placenta</b>.</p>`,
    n: [["memo", "<b>D</b>roites : <b>d</b>urables (couche basale). <b>S</b>piralées : <b>s</b>aignent."]] },
  { id: "fe-glaire", t: "Glaire cervicale", an: ["f10"],
    h: `<p>Sécrétée par la muqueuse du col : eau, sels minéraux, glycoprotéines, lipides, enzymes. <b>20 à 60 mL par jour</b>.</p>`
      + ol(["<b>Protection</b> : barrière entre le vagin et l'utérus", "<b>Énergie</b> : apport supplémentaire aux spermatozoïdes", "<b>Capacitation</b> facilitée : les spermatozoïdes deviennent capables de féconder"])
      + tab(["Moment", "Glaire"], [["Ovulation", "Moins visqueuse, plus alcaline : elle laisse passer les spermatozoïdes"], ["Reste du cycle", "Épaisse : elle forme un bouchon"]]),
    n: [["memo", "<b>P-É-C</b> : Protection, Énergie, Capacitation."]] }
] },

/* ============================================================== ovogenèse */
ovogenese: { resume: "Commencée avant la naissance, terminée à la fécondation : l'histoire d'un ovocyte.", blocs: [
  { id: "ov-naissance", t: "Avant la naissance",
    h: ol(["<b>6e semaine</b> : les cellules germinales migrent du sac vitellin vers le cortex de l'ovaire et deviennent des <b>ovogonies</b>, cellules souches diploïdes (2n).", "Les ovogonies se divisent par millions ; la plupart dégénèrent : c'est l'<b>atrésie</b>.", "Les survivantes grossissent, deviennent des <b>ovocytes I</b> et entrent en méiose I.", "Elles s'arrêtent en <b>prophase I</b>, jusqu'à la puberté au moins.", "Chaque ovocyte I s'entoure d'une couche unique de cellules : l'ensemble est le <b>follicule primordial</b>."]),
    n: [["piege", "L'ovogenèse <b>commence</b> avant la naissance et <b>reprend</b> à la puberté."]] },
  { id: "ov-chiffres", t: "De la naissance à la ménopause", an: ["f1"],
    h: tab(["Moment", "Ovocytes I"], [["Naissance", "<b>200 000 à 2 000 000</b> par ovaire"], ["Puberté", "<b>40 000</b>"], ["Ovulés au cours de la vie", "<b>400</b>"]])
      + `<p>Tous les autres disparaissent par atrésie.</p>`,
    n: [["memo", "40 000 présents, 400 libérés : <b>1 sur 100</b>."],
      ["verif", `Modèle fondé sur des comptages : environ 300 000 follicules par ovaire à la naissance (${doi("10.1371/journal.pone.0008772", "Wallace et Kelsey, 2010")}). Réponse attendue pour la puberté : 40 000.`]] },
  { id: "ov-reprise", t: "Reprise à la puberté", an: ["f3"],
    h: `<p>De la <b>puberté</b> à la ménopause, chaque mois, les gonadotrophines <b>FSH et LH</b>, sécrétées par l'adénohypophyse, relancent l'ovogenèse. Plusieurs follicules primordiaux reprennent leur développement ; en général, <b>un seul</b> arrive à maturité.</p>` },
  { id: "ov-follicule", t: "Croissance du follicule",
    h: tab(["Stade", "Ce qui apparaît"], [
        ["<b>Primordial</b>", "Ovocyte I et une seule couche de cellules aplaties"],
        ["<b>Primaire</b>", "Cellules de la <b>granulosa</b> ; <b>zone pellucide</b>, couche claire autour de l'ovocyte"],
        ["<b>Secondaire</b>", "<b>Thèques</b> interne et externe ; liquide folliculaire"],
        ["<b>Mûr</b> (de De Graaf)", "Grande cavité pleine de liquide ; plus de 20 mm"]])
      + `<p>Un follicule peut mettre plusieurs mois à mûrir.</p>`,
    n: [["corr", `Les notes font venir la thèque de la couche externe de la granulosa. Elle vient des cellules du <b>tissu conjonctif voisin</b> (stroma), attirées par le follicule (${doi("10.1530/REP-10-0094", "Young et McNeilly, 2010")}).`]] },
  { id: "ov-meiose", t: "Deux arrêts, deux reprises de la méiose",
    h: flux([["Avant la naissance", "ovocyte I, arrêt en prophase I"], ["Juste avant l'ovulation", "fin de la méiose I : ovocyte II et 1er globule polaire"], ["Ovulation", "ovocyte II, arrêt en métaphase II"], ["Fécondation", "fin de la méiose II : ovule et 2e globule polaire"]])
      + `<p>Les deux cellules de la méiose I sont <b>haploïdes</b> et de <b>taille inégale</b> : l'ovocyte II garde presque tout le cytoplasme.</p>`,
    n: [["memo", "<b>P</b>rophase I : <b>p</b>etite enfance. <b>M</b>étaphase II : <b>m</b>ise en attente du spermatozoïde."]] },
  { id: "ov-compare", t: "Ovocyte I et spermatocyte I", s: ["meiose"], an: ["f2"],
    h: tab(["", "Ovocyte I", "Spermatocyte I"], [["Gamètes produits", "<b>Un seul</b>, et des globules polaires", "<b>Quatre</b>"], ["Début", "Avant la naissance", "Puberté"], ["Fin de la méiose", "À la fécondation", "Dans le tubule séminifère"], ["Arrêt", "À la ménopause", "Aucun"]]) },
  { id: "ov-fecondation", t: "Fécondation", s: ["fecondation"], an: ["f6", "f7"],
    h: ul(["<b>Où</b> : dans la trompe, normalement dans l'<b>ampoule</b>. Possible aussi dans la cavité pelvienne.", "<b>Quand</b> : à tout moment dans les <b>24 heures</b> qui suivent l'ovulation.", "<b>Comment</b> : quelques heures après l'entrée du spermatozoïde, les deux noyaux <b>haploïdes</b> s'unissent. L'ovule fécondé devient le <b>zygote</b>, diploïde."]),
    n: [["piege", "La <b>fécondation</b> a lieu dans la trompe, la <b>nidation</b> dans l'utérus."]] },
  { id: "ov-nidation", t: "Migration et nidation", s: ["traj-ovocyte"], an: ["f8", "f9"],
    h: ol(["Le zygote se divise en descendant vers l'utérus : <b>segmentation</b>, puis <b>morula</b>.", "Il atteint sa destination <b>6 à 7 jours</b> après l'ovulation, au stade de <b>blastocyste</b>.", "<b>Nidation</b> : le blastocyste <b>s'implante dans l'endomètre</b>.", "L'embryon sécrète l'<b>hCG</b>, qui maintient le corps jaune."]),
    n: [["corr", "Annale « Qu'appelle-t-on la nidation ? » : la réponse qui circule décrit le trajet de l'œuf vers l'utérus (la <b>migration</b>). La nidation est l'<b>implantation</b> qui la suit."],
      ["verif", `Implantation datée par le dosage de l'hCG : 8 à 10 jours après l'ovulation dans la plupart des grossesses (${doi("10.1056/NEJM199906103402304", "Wilcox et coll., 1999")}). Réponse du cours : 6 à 7 jours.`]] }
] },

/* ============================================================== cycle */
cycle: { resume: "Vingt-huit jours, quatre étapes, deux cycles superposés et six hormones.", blocs: [
  { id: "cy-definition", t: "Trois définitions à ne pas mélanger", an: ["f11", "f12", "f13"],
    h: tab(["Cycle", "Définition"], [
        ["<b>De reproduction</b>", "Cycle ovarien, cycle menstruel, changements hormonaux qui les régissent et changements cycliques des seins et du col de l'utérus. Environ un mois."],
        ["<b>Ovarien</b>", "Maturation de l'ovocyte dans l'ovaire, puis ovulation"],
        ["<b>Menstruel</b> (utérin)", "Changements de l'endomètre qui le préparent à recevoir le zygote. Sans zygote, les hormones ovariennes chutent et la couche fonctionnelle se détache"]])
      + `<p>Le cycle est commandé par les hormones de l'<b>hypothalamus</b>, de l'<b>adénohypophyse</b> et des <b>ovaires</b>.</p>` },
  { id: "cy-phases", t: "Vingt-huit jours, quatre étapes", w: "cycle", large: 1, an: ["f4"],
    h: `<p>Durée retenue par convention : <b>28 jours</b> (en réalité, de 24 à 35 jours). Le <b>premier jour des règles</b> est le premier jour du cycle.</p>`
      + tab(["Étape", "Jours", "Cycle ovarien", "Cycle menstruel"], [["<b>Phase menstruelle</b>", "J1 à J5", "Folliculaire", "Règles"], ["<b>Phase préovulatoire</b>", "J6 à J13", "Folliculaire", "Proliférative"], ["<b>Ovulation</b>", "J14", "Libération de l'ovocyte II", ""], ["<b>Phase postovulatoire</b>", "J15 à J28", "Lutéale", "Sécrétoire"]]),
    n: [["memo", "Ovaire : <b>F</b>olliculaire puis <b>L</b>utéale. Utérus : <b>P</b>rolifère puis <b>S</b>écrète."],
      ["verif", `Sur 600 000 cycles enregistrés : durée moyenne de 29,3 jours, phase lutéale de 12,4 jours (${doi("10.1038/s41746-019-0152-7", "Bull et coll., 2019")}). Réponses attendues : 28 et 14 jours.`]] },
  { id: "cy-menstruelle", t: "Phase menstruelle, J1 à J5",
    h: ul(["<b>Ovaire</b> : la FSH fait passer plusieurs follicules primordiaux au stade primaire.", "<b>Utérus</b> : la <b>chute de la progestérone</b> (et des œstrogènes) libère des <b>prostaglandines</b>, qui contractent les <b>artérioles spiralées</b>. Privées de sang, les cellules de la couche fonctionnelle meurent et se détachent.", "<b>Flux menstruel</b> : <b>50 à 150 mL</b> de sang, de liquide tissulaire, de mucus et de cellules épithéliales.", "Endomètre aminci : <b>2 à 5 mm</b>."]) },
  { id: "cy-preovulatoire", t: "Phase préovulatoire, J6 à J13",
    h: ul(["Durée <b>variable</b> : elle explique l'essentiel des différences entre les cycles.", "<b>Ovaire</b> : les follicules secondaires grossissent, l'un devient <b>dominant</b>. Il sécrète tant d'œstrogènes qu'il <b>freine la FSH et la LH</b> : les autres follicules dégénèrent.", "À maturité, il dépasse <b>20 mm</b>.", "<b>Utérus</b> : les <b>œstrogènes</b> font reconstruire la couche fonctionnelle. Endomètre : <b>4 à 10 mm</b>."]) },
  { id: "cy-ovulation", t: "Ovulation, J14",
    h: ol(["Les œstrogènes atteignent un <b>pic</b>.", "À cette concentration, ils ne freinent plus : ils <b>stimulent la LH</b> (rétroactivation).", "Le <b>pic de LH</b> fait rompre le follicule mûr.", "L'<b>ovocyte II</b> est libéré dans la cavité pelvienne, puis capté par la trompe."]),
    n: [["memo", "<b>L</b>H comme <b>L</b>ibération."]] },
  { id: "cy-postovulatoire", t: "Phase postovulatoire, J15 à J28",
    h: ul(["Durée <b>presque constante : 14 jours</b>.", "<b>Ovaire</b> : le follicule rompu s'affaisse et devient, sous l'effet de la LH, le <b>corps jaune</b>. Il sécrète la <b>progestérone</b> et des œstrogènes pendant deux semaines, puis devient <b>corps blanc</b>.", "<b>Utérus</b> : la progestérone fait épaissir et sécréter l'endomètre : <b>12 à 18 mm</b>.", "<b>Sans fécondation</b> : les hormones ovariennes chutent, la FSH et la LH remontent, un nouveau cycle commence."]),
    n: [["corr", "Les notes écrivent que le corps jaune se maintient deux semaines « grâce à l'hCG ». Il dure deux semaines <b>sans</b> hCG ; l'hCG, sécrétée <b>en cas de grossesse</b>, prolonge sa vie."]] },
  { id: "cy-endometre", t: "L'endomètre au fil du cycle", s: ["endometre"], an: ["f13", "f14"],
    h: tab(["Moment", "Épaisseur", "Hormone dominante"], [["Fin des règles", "2 à 5 mm", "Toutes basses"], ["Fin de la phase préovulatoire", "4 à 10 mm", "Œstrogènes"], ["Fin de la phase postovulatoire", "12 à 18 mm", "Progestérone"]]),
    n: [["memo", "Œstrogènes : ils construisent les murs. Progestérone : elle aménage la maison et la garde prête."]] },
  { id: "cy-hormones", t: "Les hormones du cycle", an: ["f15"],
    h: tab(["Hormone", "Source", "Rôle"], [
        ["<b>FSH</b>", "Adénohypophyse", "Croissance des follicules ; sécrétion d'œstrogènes"],
        ["<b>LH</b>", "Adénohypophyse", "Déclenche l'<b>ovulation</b> ; forme le corps jaune"],
        ["<b>Œstrogènes</b>", "Follicules, corps jaune", "Développement et maintien des structures du système génital et des seins"],
        ["<b>Progestérone</b>", "Corps jaune", "Prépare et maintient l'<b>endomètre</b>"],
        ["<b>Relaxine</b>", "Corps jaune", "Relâche le <b>myomètre</b> : implantation facilitée"],
        ["<b>Inhibine</b>", "Follicules, corps jaune", "Inhibe la <b>FSH</b> et, à un moindre degré, la LH"]]),
    n: [["memo", "<b>F</b>SH : <b>f</b>ollicule. <b>L</b>H : <b>l</b>ibération. <b>Pro</b>gestérone : <b>pro</b> gestation. Relaxine relâche, inhibine inhibe."]] }
] }
};

/* ============================================================== essentiel (Résumé) */
H.essentiel = {
hormones: ["<b>Rôle</b> : maintien de l'homéostasie, avec le système nerveux.", "<b>Hormone</b> : messager chimique libéré dans une partie du corps, qui régule l'activité de cellules d'autres parties.", "<b>Endocrine</b> : vers le sang, sans conduit. <b>Exocrine</b> : par un conduit, vers une cavité ou la peau.", "<b>Liposolubles</b> (stéroïdes, thyroïdiennes, NO) : protéine de transport, récepteur dans le cytoplasme ou le noyau.", "<b>Hydrosolubles</b> (aminées, peptidiques, protéiques, eicosanoïdes) : circulent librement, récepteur sur la membrane.", "Fraction libre d'une hormone liposoluble : <b>0,1 à 10 %</b>."],
action: ["<b>Liposoluble</b>, quatre étapes : diffusion ; liaison au récepteur et expression des gènes ; ARNm et protéines ; réponse.", "<b>Hydrosoluble</b> : récepteur membranaire, second messager, cascade qui amplifie.", "<b>Capacité de réponse</b> : quantité de récepteurs, concentration de l'hormone, influence d'autres hormones.", "<b>Interactions</b> : effet permissif, synergique, antagoniste (insuline et glucagon).", "<b>Trois stimulus</b> : chimie du sang, autres hormones, système nerveux.", "<b>Rétro-inhibition</b> : le cas général. <b>Rétroactivation</b> : ocytocine pendant l'accouchement."],
glandes: ["<b>Hypothalamus</b> : principale jonction entre système nerveux et système endocrinien.", "<b>Adénohypophyse</b> : système porte ; somatotropes (GH), lactotropes (prolactine), thyréotropes (TSH), gonadotropes (FSH, LH), corticotropes (ACTH).", "<b>Neurohypophyse</b> : stocke et libère l'ADH et l'ocytocine, produites par l'hypothalamus.", "<b>ADH</b> : hausse de l'osmolarité ; tubule collecteur ; eau réabsorbée ; diurèse diminuée.", "<b>Corticosurrénale</b> : aldostérone, cortisol. <b>Médullosurrénale</b> : adrénaline, noradrénaline."],
rein: ["Rétropéritonéal, <b>T12 à L3</b>, rein droit plus bas ; 10 à 12 cm, 135 à 150 g.", "Enveloppes : <b>capsule fibreuse, capsule adipeuse, fascia rénal</b>.", "Cortex et colonnes ; médulla de <b>8 à 18 pyramides</b> ; papille, calice mineur, calice majeur, bassinet, uretère.", "<b>1 200 mL/min</b>, soit <b>20 à 25 %</b> du débit cardiaque, pour 0,5 % de la masse.", "<b>Artères</b> : rénale, segmentaires, interlobaires, arquées, interlobulaires ; afférente, glomérule, efférente, péritubulaire, veine interlobulaire."],
nephron: ["Environ <b>un million</b> de néphrons par rein, nombre fixé à la naissance.", "<b>Corpuscule</b> : filtre 20 % du plasma ; 150 à 180 L filtrés, 99 % réabsorbés, 1 à 2 L d'urine.", "<b>Tubule proximal</b> : réabsorption massive ; tout le glucose et tous les acides aminés.", "<b>Anse</b> : eau dans la branche descendante, sodium dans la branche ascendante.", "<b>Tubule distal</b> : Na⁺ contre K⁺ ou H⁺, sous aldostérone. <b>Tubule collecteur</b> : eau, sous ADH."],
fonctions: ["<b>Fonction principale</b> : homéostasie sanguine.", "<b>Missions</b> : déchets, eau et ions, pH, pression artérielle, glycémie, EPO, vitamine D.", "<b>Rénine</b> (rein) : angiotensinogène (foie) en angiotensine I ; <b>enzyme de conversion</b> (poumons) : angiotensine II.", "<b>Angiotensine II</b> : vasoconstriction, aldostérone stimulée, rénine inhibée. <b>But</b> : relever le volume sanguin et la pression.", "<b>Aldostérone</b> : corticosurrénale, angiotensine II, tubule distal, sodium, pression en hausse."],
miction: ["Urine : <b>95 % d'eau</b>, pH 4,5 à 8. Normal : urée, acide urique, créatinine, ions.", "Anormal : <b>glucose, protéines, lipides, hémoglobine, globules rouges ou blancs, bilirubine</b>.", "<b>Anti-reflux</b> : uretères obliques dans le détrusor, comprimés au remplissage. Sinon, risque de pyélonéphrite.", "<b>Remplissage</b> : sympathique T11 à L3 (détrusor relâché, sphincter lisse contracté) et somatique S3 (sphincter externe).", "<b>Miction</b> : 200 à 400 mL, mécanorécepteurs, parasympathique S2-S3."],
masculin: ["<b>Gonades</b> : spermatozoïdes et testostérone. <b>Conduits</b> : transport, stockage, maturation. <b>Glandes</b> : liquide du sperme.", "Scrotum : <b>2 à 3 °C</b> de moins que le corps.", "<b>Maturation</b> terminée dans l'<b>épididyme</b>, 10 à 14 jours.", "<b>Trajet</b> : rete testis, canalicules efférents, épididyme, déférent, conduit éjaculateur, urètre prostatique, membranacé, spongieux.", "<b>Vésicules séminales</b> : fructose, alcalin. <b>Prostate</b> : laiteux, légèrement acide. <b>Bulbo-urétrales</b> : mucus."],
spermato: ["Durée : <b>65 à 75 jours</b>, de la puberté au décès ; <b>300 millions</b> par jour.", "<b>Spermatogonie, spermatocyte I, spermatocytes II, spermatides, spermatozoïdes</b> : un spermatocyte I en donne quatre.", "<b>Sertoli</b> : soutien, barrière hémato-testiculaire, FSH. <b>Leydig</b> : testostérone, LH.", "Survie : plusieurs mois chez l'homme, <b>48 à 72 h</b> chez la femme.", "Sperme : <b>2,5 à 5 mL</b>, <b>50 à 150 millions/mL</b>, <b>pH 7,2 à 7,7</b>.", "Prénatal : descente des testicules, organes génitaux externes. Puberté : caractères sexuels secondaires."],
feminin: ["<b>Ovaire</b> : épithélium germinal, albuginée, cortex (follicules), médulla (vaisseaux).", "<b>Trompe</b> : 10 cm ; infundibulum et franges, ampoule, isthme.", "<b>Cinq rôles de l'utérus</b> : trajet des spermatozoïdes, implantation, développement du fœtus, accouchement, flux menstruel.", "<b>Endomètre</b> : couche basale permanente, couche fonctionnelle éliminée pendant les règles.", "<b>Glaire</b> : protection, énergie, capacitation."],
ovogenese: ["Commence avant la naissance, <b>arrêt en prophase I</b> ; reprend à la puberté sous <b>FSH et LH</b>.", "<b>40 000</b> ovocytes I à la puberté, <b>400</b> ovulations.", "Un ovocyte I donne <b>un seul gamète</b>, un spermatocyte I <b>quatre</b>.", "<b>Fécondation</b> : ampoule de la trompe, dans les <b>24 h</b> après l'ovulation.", "<b>Nidation</b> : implantation du blastocyste dans l'endomètre de l'utérus."],
cycle: ["<b>28 jours</b> : phase menstruelle, préovulatoire, ovulation, postovulatoire.", "Ovaire : phase <b>folliculaire</b> puis <b>lutéale</b>. Endomètre : <b>proliférative</b> puis <b>sécrétoire</b>.", "<b>FSH</b> : follicules. <b>LH</b> : ovulation, corps jaune. <b>Œstrogènes</b> : structures génitales. <b>Progestérone</b> : endomètre.", "<b>Relaxine</b> : relâche le myomètre. <b>Inhibine</b> : freine la FSH.", "<b>Règles</b> : chute des hormones ovariennes, desquamation de la couche fonctionnelle."]
};

/* ============================================================== chiffres */
H.chiffres = [
  { ch: "hormones", q: "Récepteurs d'une hormone par cellule cible", r: "2 000 à 100 000" },
  { ch: "hormones", q: "Fraction libre d'une hormone liposoluble", r: "0,1 à 10 %" },
  { ch: "glandes", q: "Hormones de l'hypothalamus", r: "Au moins 9" },
  { ch: "glandes", q: "Hormones de l'adénohypophyse", r: "7, par 5 types de cellules" },
  { ch: "rein", q: "Situation du rein", r: "T12 à L3" },
  { ch: "rein", q: "Dimensions du rein", r: "10 à 12 × 5 à 7 × 3 cm" },
  { ch: "rein", q: "Masse d'un rein", r: "135 à 150 g" },
  { ch: "rein", q: "Pyramides par rein", r: "8 à 18" },
  { ch: "rein", q: "Calices majeurs par rein", r: "2 ou 3" },
  { ch: "rein", q: "Débit sanguin rénal", r: "1 200 mL/min" },
  { ch: "rein", q: "Part du débit cardiaque reçue par les reins", r: "20 à 25 %", m: "Un quart du sang." },
  { ch: "rein", q: "Part de la masse corporelle des deux reins", r: "0,5 %" },
  { ch: "nephron", q: "Néphrons par rein", r: "Environ 1 million" },
  { ch: "nephron", q: "Fraction de filtration", r: "20 % du plasma" },
  { ch: "nephron", q: "Volume filtré par jour", r: "150 L (femme), 180 L (homme)" },
  { ch: "nephron", q: "Part du filtrat réabsorbée", r: "99 %" },
  { ch: "nephron", q: "Volume d'urine par jour", r: "1 à 2 L" },
  { ch: "nephron", q: "Volume restant à la sortie du tubule proximal", r: "30 %" },
  { ch: "nephron", q: "Seuil de l'autorégulation du débit rénal", r: "80 mmHg" },
  { ch: "nephron", q: "Fonction rénale sous laquelle les signes apparaissent", r: "25 %" },
  { ch: "nephron", q: "Filtration après l'ablation d'un rein", r: "80 %" },
  { ch: "fonctions", q: "Osmolarité du plasma", r: "300 mosmol/L" },
  { ch: "miction", q: "Eau dans l'urine", r: "95 %" },
  { ch: "miction", q: "pH de l'urine", r: "4,5 à 8" },
  { ch: "miction", q: "Volume qui déclenche la miction", r: "200 à 400 mL" },
  { ch: "miction", q: "Centre sympathique de la miction", r: "T11 à L3" },
  { ch: "miction", q: "Centre parasympathique de la miction", r: "S2-S3" },
  { ch: "masculin", q: "Écart de température du scrotum", r: "2 à 3 °C de moins" },
  { ch: "masculin", q: "Testicule : longueur, masse", r: "5 cm, 10 à 15 g" },
  { ch: "masculin", q: "Lobules par testicule", r: "200 à 300" },
  { ch: "masculin", q: "Cryptorchidie : à terme, chez les prématurés", r: "3 %, 30 %" },
  { ch: "masculin", q: "Longueur du conduit de l'épididyme", r: "6 m" },
  { ch: "masculin", q: "Durée de la maturation dans l'épididyme", r: "10 à 14 jours" },
  { ch: "masculin", q: "Longueur du conduit déférent", r: "45 cm" },
  { ch: "masculin", q: "Part de la prostate dans le sperme", r: "25 %" },
  { ch: "spermato", q: "Durée de la spermatogenèse", r: "65 à 75 jours" },
  { ch: "spermato", q: "Spermatozoïdes formés par jour", r: "300 millions" },
  { ch: "spermato", q: "Survie dans les voies génitales féminines", r: "48 à 72 h" },
  { ch: "spermato", q: "Volume d'un éjaculat", r: "2,5 à 5 mL" },
  { ch: "spermato", q: "Concentration du sperme", r: "50 à 150 millions par mL" },
  { ch: "spermato", q: "pH du sperme", r: "7,2 à 7,7" },
  { ch: "spermato", q: "Arrivée des cellules germinales dans le testicule", r: "5e semaine" },
  { ch: "feminin", q: "Longueur d'une trompe utérine", r: "10 cm" },
  { ch: "feminin", q: "Dimensions de l'utérus (nulligeste)", r: "7 × 5 × 2,5 cm" },
  { ch: "feminin", q: "Glaire cervicale par jour", r: "20 à 60 mL" },
  { ch: "ovogenese", q: "Arrivée des cellules germinales dans l'ovaire", r: "6e semaine" },
  { ch: "ovogenese", q: "Ovocytes I à la naissance, par ovaire", r: "200 000 à 2 000 000" },
  { ch: "ovogenese", q: "Ovocytes I à la puberté", r: "40 000" },
  { ch: "ovogenese", q: "Ovulations au cours de la vie", r: "400" },
  { ch: "ovogenese", q: "Fenêtre de fécondation après l'ovulation", r: "24 h" },
  { ch: "ovogenese", q: "Arrivée de l'embryon dans l'utérus", r: "6 à 7 jours après l'ovulation" },
  { ch: "cycle", q: "Durée retenue du cycle", r: "28 jours (24 à 35)" },
  { ch: "cycle", q: "Jour de l'ovulation", r: "J14" },
  { ch: "cycle", q: "Durée de la phase postovulatoire", r: "14 jours" },
  { ch: "cycle", q: "Flux menstruel", r: "50 à 150 mL" },
  { ch: "cycle", q: "Taille du follicule mûr", r: "Plus de 20 mm" },
  { ch: "cycle", q: "Endomètre après les règles", r: "2 à 5 mm" },
  { ch: "cycle", q: "Endomètre à la fin de la phase préovulatoire", r: "4 à 10 mm" },
  { ch: "cycle", q: "Endomètre à la fin du cycle", r: "12 à 18 mm" }
];

/* ============================================================== passages demandés aux annales : [bloc, texte (ou « liste: »), annale] */
H.marques = [
  ["ho-role", "Rôle principal", "e2"], ["ho-def", "Messager chimique", "e4"],
  ["ho-glandes", "Exemples", "e3"], ["ho-glandes", "Organes ou tissus", "e3"],
  ["ho-classes", "Deux catégories", "e7"], ["ho-transport", "Dans le plasma", "e5"], ["ho-transport", "À la surface de la cellule", "e5"],
  ["ac-lipo", "liste:Diffusion", "e6"], ["ac-inter", "liste:quantité de récepteurs", "e8"], ["ac-stimulus", "liste:Fluctuation", "e9"],
  ["gl-adeno", "liste:Somatotropes", "e10"], ["gl-adh", "liste:Neurohypophyse", "e1"], ["gl-adh", "liste:Neurohypophyse", "u11"], ["gl-surrenale", "zone glomérulée", "u9"],
  ["re-debit", "20 à 25 %", "u2"], ["re-debit", "1 200 mL/min", "u2"], ["re-arteres", "liste:segmentaires", "u1"],
  ["ne-parties", "liste:Corpuscule rénal", "u6"], ["ne-bilan", "liste:Corpuscule rénal", "u6"],
  ["fo-missions", "Fonction principale", "u3"], ["fo-missions", "Fonction principale", "u10"], ["fo-missions", "liste:Excrétion", "u4"], ["fo-missions", "liste:Excrétion", "u10"],
  ["fo-sraa", "liste:libère la rénine", "u5"], ["fo-sraa", "But final", "u5"], ["fo-aldo", "liste:Corticosurrénale", "u9"],
  ["mi-urine", "liste:créatinine", "u7"], ["mi-reflux", "liste:en oblique", "u8"], ["mi-reflux", "Si le mécanisme fait défaut", "u8"],
  ["ma-epididyme", "Maturation des spermatozoïdes", "m7"], ["ma-trajet", "liste:Canalicules efférents", "m9"],
  ["sp-cellules", "liste:Sertoli", "m8"], ["sp-etapes", "Durée : 65 à 75 jours", "m1"], ["sp-chiffres", "300 millions", "m3"], ["sp-chiffres", "plusieurs mois", "m2"], ["sp-chiffres", "48 à 72 heures", "m2"],
  ["sp-sperme", "Volume d'un éjaculat", "m4"], ["sp-sperme", "Concentration", "m4"], ["sp-sperme", "pH", "m4"], ["sp-testosterone", "liste:Puberté", "m5"], ["sp-testosterone", "cellules de Leydig sécrètent", "m6"], ["sp-commande", "Sécrétion de testostérone", "m6"],
  ["fe-roles", "liste:implantation", "f5"], ["fe-tuniques", "Couche basale", "f14"], ["fe-tuniques", "Couche fonctionnelle", "f14"], ["fe-glaire", "liste:Capacitation", "f10"],
  ["ov-chiffres", "Puberté", "f1"], ["ov-compare", "Gamètes produits", "f2"], ["ov-reprise", "FSH et LH", "f3"], ["ov-fecondation", "dans l'ampoule", "f6"], ["ov-fecondation", "24 heures", "f7"], ["ov-nidation", "s'implante dans l'endomètre", "f8"], ["ov-nidation", "s'implante dans l'endomètre", "f9"],
  ["cy-definition", "De reproduction", "f11"], ["cy-definition", "Maturation de l'ovocyte", "f12"], ["cy-definition", "Changements de l'endomètre", "f13"], ["cy-phases", "28 jours", "f4"], ["cy-phases", "liste:Phase préovulatoire", "f4"], ["cy-hormones", "liste:Relaxine", "f15"]
];
})();
