/* Physiologie du système nerveux (P2) : fiches. Un chapitre = des blocs { id, t: titre, h: texte (HTML), s: schéma(s) de
   schemas.js, w: widget interactif (pa, cond), n: notes, p: 1 si l'enseignant l'a annoncé au partiel, pn: passages
   marqués « +++ » ou « au partiel » dans les notes du propriétaire (cités tels quels ; le texte repris est entouré de <mark class="pn">), an: annales liées }.
   Notes : [type, texte], type = memo (mnémotechnique), piege, verif (à vérifier), corr (corrigé : erreur des notes ou des
   corrigés qui circulent), hors (hors cours). Source : notes de cours (cours dicté d'après Tortora et Derrickson,
   « Principes d'anatomie et de physiologie »), notes d'autres élèves pour l'encéphale. Les id ne changent jamais (progression).
   H.chiffres : valeurs à connaître { ch, q, r, m? }, affichées en tableau et jouées en cartes. */
(function () {
"use strict";
const H = window.PHYSIOSN;
if (!H) return;
const tab = (tetes, lignes, c) => `<div class="tdefil"><table class="stack${tetes.length === 2 ? " t2" : ""}${c ? " " + c : ""}"><thead><tr>${tetes.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x, i) => `<td data-l="${tetes[i]}"><span>${x}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const ol = (l) => `<ol class="etapes">${l.map((x) => `<li>${x}</li>`).join("")}</ol>`;
const flux = (l) => `<ol class="fluxh">${l.map(([a, b]) => `<li><b>${a}</b>${b ? `<span>${b}</span>` : ""}</li>`).join("")}</ol>`;

H.fiches = {
/* ============================================================== organisation */
organisation: { resume: "Une mission, trois fonctions, deux sous-systèmes : la carte du système nerveux, posée avant tout le reste.", blocs: [
  { id: "org-mission", t: "Mission du système nerveux", an: ["a1"],
    h: `<p><b>Mission principale : l'homéostasie</b>, c'est-à-dire le maintien des processus physiologiques dans des limites compatibles avec la vie. Le système endocrinien est le second système de l'homéostasie.</p>`
      + `<p>Le système nerveux agit par des <b>influx nerveux</b> (potentiels d'action). Autres missions :</p>`
      + ul(["les <b>perceptions</b> ;", "les <b>comportements</b> ;", "la <b>mémoire</b> ;", "les <b>mouvements volontaires</b>."]),
    n: [["memo", "<b>P</b>erception, <b>C</b>omportement, <b>M</b>émoire, <b>M</b>ouvement : « <b>P</b>etit <b>C</b>afé, <b>M</b>ême <b>M</b>atin »."]] },
  { id: "org-structures", t: "Structures et définitions", s: ["carte-sn", "nerf-il"], an: ["a1", "a7"],
    h: ul(["Environ <b>2 kg</b>, soit <b>3 %</b> de la masse corporelle : un des plus petits des 11 systèmes, l'un des plus complexes.",
      "<b>Encéphale</b> : environ <b>100 milliards de neurones</b> ; <b>12 paires de nerfs crâniens</b>.",
      "<b>Moelle épinière</b> : dans le canal vertébral, descend de l'encéphale par le foramen magnum ; environ <b>100 millions de neurones</b> ; <b>31 paires de nerfs spinaux</b> (rachidiens).",
      "Et aussi : les <b>ganglions</b>, les <b>plexus entériques</b> et les <b>récepteurs sensoriels</b>."])
      + tab(["Terme", "Définition"], [
        ["Nerf", "Faisceau de centaines à milliers d'axones, avec du tissu conjonctif et des vaisseaux sanguins, situé <b>hors</b> de l'encéphale et de la moelle. Trajet précis, innerve une région particulière."],
        ["Ganglion", "Petite masse de tissu nerveux, surtout des corps cellulaires de neurones, située hors de l'encéphale et de la moelle."],
        ["Récepteur sensoriel", "Dendrite d'un neurone sensitif ou cellule spécialisée (cônes et bâtonnets de la rétine) qui détecte un changement du milieu intérieur ou extérieur."]]),
    n: [["memo", "<b>12</b> paires crâniennes comme les <b>12</b> mois ; <b>31</b> paires spinales comme les <b>31</b> jours d'un long mois."],
      ["verif", "« 100 milliards » : valeur du cours et des annales. Le comptage de référence donne environ <b>86 milliards</b> de neurones (<a href=\"https://doi.org/10.1002/cne.21974\" target=\"_blank\" rel=\"noopener\">Azevedo et coll., 2009</a>)."],
      ["corr", "Les notes écrivent « 3 de la masse corporelle » et une annale « 3 % du volume » : le livre donne <b>3 % de la masse corporelle</b> (du poids)."],
      ["verif", "Le cours dit que les 12 paires crâniennes émergent du tronc cérébral : c'est vrai pour 10 d'entre elles, les nerfs I (olfactif) et II (optique) naissent plus haut. Réponse attendue à l'examen : 12."]] },
  { id: "org-fonctions", t: "Trois fonctions", s: ["trois-fonctions"], an: ["a6"],
    h: tab(["Fonction", "Ce qui se passe", "Neurones"], [
        ["Sensorielle", "Des récepteurs détectent des stimulus internes ou externes ; l'information monte vers l'encéphale ou la moelle.", "Sensitifs = <b>afférents</b>"],
        ["Intégrative", "Dans la moelle ou l'encéphale : l'information est traitée, analysée, en partie mémorisée, et une réponse est décidée. La perception (prise de conscience du stimulus) en fait partie.", "<b>Interneurones</b> : l'immense majorité des neurones"],
        ["Motrice", "Réponse à l'information intégrée : contraction musculaire ou sécrétion glandulaire.", "Moteurs = <b>efférents</b> = motoneurones"]]),
    n: [["memo", "<b>S-I-M</b> : Sentir, Intégrer, Mouvoir. <b>A</b>fférent = <b>A</b>rrive au SNC, <b>E</b>fférent = <b>E</b>xit."]] },
  { id: "org-divisions", t: "SNC, SNP et leurs sous-systèmes", s: ["organisation"], an: ["a6", "a8"],
    h: `<p><b>SNC</b> = encéphale + moelle épinière : intègre les messages sensoriels ; siège des pensées, des émotions et des souvenirs.</p><p><b>SNP</b> = tout le reste : nerfs crâniens et spinaux et leurs ramifications, ganglions, plexus entériques, récepteurs sensoriels. Trois sous-systèmes :</p>`
      + tab(["", "Partie sensitive", "Partie motrice vers", "Commande"], [
        ["SN somatique (SNS)", "Récepteurs somatiques : peau, muscles, articulations, sens spéciaux", "Muscles squelettiques seulement", "Volontaire"],
        ["SN autonome (SNA)", "Récepteurs autonomes : vaisseaux sanguins, viscères", "Muscles lisses, muscle cardiaque, glandes", "Involontaire"],
        ["SN entérique (SNE)", "Récepteurs de la paroi digestive", "Muscles lisses et glandes du tube digestif, cellules endocrines", "Involontaire"]])
      + `<p>Partie motrice du SNA : <b>sympathique</b> (actions d'urgence) et <b>parasympathique</b> (repos, digestion). La plupart des effecteurs reçoivent les deux, aux effets généralement <b>antagonistes</b>.</p>`,
    n: [["memo", "Somatique = <b>so</b>us contrôle <b>so</b>uhaité (volontaire). Autonome = il se débrouille tout seul."],
      ["piege", "SNS désigne ici le SN <b>somatique</b>, pas le sympathique. Les deux sont dans le SNP."]] },
  { id: "org-enterique", t: "Le système nerveux entérique", p: 1, an: ["a3"],
    h: ul(["« Cerveau de l'intestin » : environ <b>100 millions de neurones</b>, répartis dans des plexus sur presque toute la longueur du tube digestif.",
      "<b>Neurones sensitifs</b> : récepteurs de la paroi qui détectent l'<b>étirement de la paroi</b> (mécanorécepteurs) et les <b>variations chimiques</b> du contenu, comme le pH (chimiorécepteurs).",
      "<b>Neurones moteurs</b> : contraction des <b>muscles lisses</b> (péristaltisme : progression du bol alimentaire), <b>sécrétions</b> des organes digestifs, activité des <b>cellules endocrines</b> digestives.",
      "Fonctionne de façon <b>autonome</b>, même s'il communique avec le SNC par le SNA.",
      "Partie du SNA la plus active dans le tube digestif : le <b>parasympathique</b> (« repos et digestion »)."]),
    n: [["memo", "Entérique : il <b>sent</b> le volume et le pH, il <b>fait</b> avancer et sécréter."]] }
] },

/* ================================================================== cellules */
cellules: { resume: "Deux familles de cellules : les neurones conduisent, les gliocytes protègent, nourrissent et isolent.", blocs: [
  { id: "cel-neurone", t: "Le neurone", s: ["neurone-il", "neurone"], an: ["a9", "a10"],
    h: `<p>Avec les myocytes, seules cellules <b>électriquement excitables</b> : une stimulation fait naître un potentiel d'action qui se propage sans perdre de force, à 0,5 à 130 m/s.</p>`
      + tab(["Partie", "Rôle"], [
        ["Corps cellulaire", "Noyau et organites : fabrique ce dont le neurone a besoin (protéines, neurotransmetteurs), le maintient en vie. De 5 à 135 µm."],
        ["Dendrites", "Prolongements courts et ramifiés : <b>principales structures réceptrices</b>."],
        ["Axone", "<b>Toujours unique</b> : structure <b>émettrice</b>. Naît du cône d'implantation (zone gâchette), se ramifie en terminaisons axonales."]])
      + `<p>Les terminaisons axonales finissent souvent par un <b>bouton terminal</b>, qui contient les <b>vésicules synaptiques</b> remplies de neurotransmetteurs. <b>Synapse</b> : point de communication entre deux neurones, ou entre un neurone et une cellule effectrice.</p>`,
    n: [["memo", "<b>D</b>endrite = <b>D</b>emande (reçoit), <b>A</b>xone = <b>A</b>nnonce (émet)."]] },
  { id: "cel-classes", t: "Classer les neurones", s: ["formes-neurones"], an: ["a9"],
    h: tab(["Classement", "Types"], [
        ["Fonctionnel (sens de l'influx)", "<b>Sensitifs</b> (afférents), <b>interneurones</b> (d'association), <b>moteurs</b> (efférents)"],
        ["Structural (nombre de prolongements)", "<b>Multipolaires</b> : plusieurs dendrites et un axone ; la plupart des neurones du SNC, dont les motoneurones.<br><b>Bipolaires</b> : une dendrite et un axone ; rétine, oreille interne, aire olfactive.<br><b>Unipolaires</b> : un seul prolongement qui se divise ; ganglions spinaux et crâniens (neurones sensitifs)."]]),
    n: [["memo", "<b>Bi</b>polaire = organes des sens à deux bouts : œil, oreille, nez. <b>Uni</b>polaire = gangl<b>i</b>on sens<b>i</b>t<b>i</b>f."]] },
  { id: "cel-glie", t: "Les gliocytes : généralités", s: ["glie"], p: 1, an: ["a5"],
    h: ul(["Soutiennent, protègent et nourrissent les neurones ; maintiennent l'équilibre du liquide interstitiel qui les baigne.",
      "La <b>moitié du volume du SNC</b> ; plus petits que les neurones mais <b>5 à 50 fois plus nombreux</b>.",
      "Six types : <b>quatre dans le SNC</b>, <b>deux dans le SNP</b>."])
      + `<p><b>Trois différences avec les neurones</b> :</p>`
      + ol(["ils ne produisent ni ne transmettent de <b>potentiels d'action</b> ;", "ils peuvent <b>se diviser</b> et se multiplier chez l'adulte ;", "ils sont <b>plus petits</b> mais <b>5 à 50 fois plus nombreux</b>."])
      + `<p>Après une lésion ou une maladie, des gliocytes comblent la place des neurones disparus.</p>`,
    n: [["memo", "SNC : « <b>A</b>h <b>O</b>ui, <b>M</b>a <b>É</b>quipe » (Astrocytes, Oligodendrocytes, Microglie, Épendymocytes). SNP : <b>S</b>chwann et <b>S</b>atellites, les deux <b>S</b>."],
      ["verif", "« 5 à 50 fois plus nombreux » : valeur du cours et des annales. Le comptage de référence donne à peu près <b>autant de cellules gliales que de neurones</b> : environ 85 milliards de cellules non neuronales pour 86 milliards de neurones (<a href=\"https://doi.org/10.1002/cne.21974\" target=\"_blank\" rel=\"noopener\">Azevedo et coll., 2009</a>)."]] },
  { id: "cel-glie-snc", t: "Gliocytes du SNC", s: ["glie-il"], p: 1, an: ["a5", "a11"],
    h: tab(["Gliocyte", "Aspect", "Fonctions"], [
        ["Astrocyte", "Le plus nombreux et le plus grand ; en étoile, nombreux prolongements qui entourent les capillaires", "Acteur principal de la <b>barrière hémato-encéphalique</b> (protège des substances du sang) ; soutien (microfilaments) ; maintien du milieu chimique propice aux influx ; rôle supposé dans la formation des synapses, l'apprentissage et la mémoire ; chez l'embryon, croissance et migration des neurones"],
        ["Oligodendrocyte", "Ressemble à l'astrocyte, plus petit, moins de prolongements", "Forme et entretient la <b>gaine de myéline du SNC</b>, sur plusieurs axones ou plusieurs segments d'un même axone"],
        ["Microglie", "Toute petite cellule à prolongements fins, hérissés d'épines", "<b>Phagocytose</b> (microbes, débris, cellules mortes) : défense immunitaire"],
        ["Épendymocyte", "Cellules cubiques à cylindriques en une seule couche, avec cils et microvillosités", "Tapisse les <b>ventricules cérébraux</b> et le <b>canal central</b> de la moelle ; produit le <b>LCR</b> et favorise sa circulation ; barrière entre le sang et le LCR"]]),
    n: [["piege", "Oligo = « peu » : peu de prolongements… mais ce sont eux qui myélinisent <b>plusieurs</b> axones."], ["memo", "Micro<b>glie</b> = petit <b>glouton</b> (phagocyte)."]] },
  { id: "cel-glie-snp", t: "Gliocytes du SNP", an: ["a5", "a11"],
    h: tab(["Gliocyte", "Fonctions"], [
        ["Neurolemmocyte (cellule de Schwann)", "Entoure un segment d'axone pour former la <b>gaine de myéline</b> (un seul axone) ; peut aussi envelopper jusqu'à <b>20 axones amyélinisés</b> sans gaine ; contribue à la <b>régénération</b> des axones"],
        ["Cellule satellite", "Cellules aplaties autour des corps cellulaires dans les <b>ganglions</b> : soutien, régulation des échanges entre le corps cellulaire et le liquide interstitiel"]]) },
  { id: "cel-myeline", t: "La myélinisation", s: ["myelinisation"], an: ["a11"],
    h: ul(["<b>Gaine de myéline</b> : enveloppe lipidique et protéique, en couches, qui <b>isole</b> l'axone et <b>accélère</b> l'influx.",
      "<b>Neurolemmocyte</b> : pendant le développement, s'enroule autour d'un segment d'axone d'environ <b>1 mm</b>, jusqu'à <b>100 couches</b> de membrane. Son cytoplasme et son noyau restent dans la couche externe : le <b>neurolemme</b>, qui guide la repousse d'un axone coupé.",
      "<b>Nœuds de Ranvier</b> : intervalles <b>sans myéline</b> entre deux neurolemmocytes.",
      "<b>Oligodendrocyte</b> : une quinzaine de prolongements plats myélinisent des segments de <b>plusieurs axones</b> ; pas de neurolemme, d'où une repousse quasi nulle dans le SNC.",
      "La quantité de myéline augmente de la naissance à l'âge adulte."]),
    n: [["corr", "Les notes décrivent les nœuds de Ranvier comme des « renflements de la membrane » : ce sont des <b>interruptions</b> de la gaine de myéline, où la membrane de l'axone est à nu."],
      ["memo", "<b>S</b>chwann = <b>S</b>egment <b>S</b>eul ; <b>O</b>ligodendrocyte = <b>O</b>mbrelle sur plusieurs axones."]] },
  { id: "cel-sbsg", t: "Substance blanche et substance grise", s: ["sb-sg"], an: ["a12"],
    h: tab(["", "Substance blanche (SB)", "Substance grise (SG)"], [
        ["Contient", "Surtout des <b>axones myélinisés</b> (la myéline donne la couleur blanche et luisante)", "<b>Corps cellulaires</b>, dendrites, axones amyélinisés, terminaisons axonales, gliocytes"],
        ["Moelle épinière", "En périphérie, autour de la SG", "Au centre, en forme de <b>H</b> ou de papillon"],
        ["Cerveau et cervelet", "Au centre, un « océan » de SB", "Mince couche en surface (cortex) et <b>îlots</b> dans la SB (noyaux)"]]),
    n: [["memo", "Moelle : le papillon <b>gris</b> est caché <b>dedans</b>. Cerveau : l'écorce <b>grise</b> est <b>dehors</b>."], ["corr", "Les notes écrivent « le corps des axones » : il s'agit des <b>corps cellulaires des neurones</b>."]] },
  { id: "cel-reparation", t: "Après la destruction de neurones", an: ["a11"],
    h: ul(["Plasticité conservée toute la vie : nouvelles dendrites, nouvelles protéines, synapses modifiées.",
      "Les neurones ne se divisent pas : capacité de régénération très faible chez les mammifères.",
      "<b>SNP</b> : une dendrite ou un axone myélinisé lésé peut se réparer si le <b>corps cellulaire est intact</b> et si les <b>cellules de Schwann</b> restent actives.",
      "<b>SNC</b> : réparation quasi inexistante ; les astrocytes prolifèrent et comblent l'espace, les oligodendrocytes freinent la repousse, les facteurs de croissance du fœtus manquent.",
      "Neurogenèse adulte limitée : <b>hippocampe</b> (démontrée en 1998)."]),
    n: [["hors", "Le cours indique « pas à apprendre » ; l'annale (question 11) demande pourtant « quand des neurones sont détruits, que se passe-t-il ? » : savoir ces cinq lignes."]] }
] },

/* =================================================================== signaux */
signaux: { resume: "Comment un neurone fabrique et conduit un signal : canaux, potentiel de repos, potentiel gradué, potentiel d'action.", blocs: [
  { id: "sig-deux", t: "Deux types de signaux", an: ["a2"],
    h: tab(["", "Potentiel gradué (PG)", "Potentiel d'action (PA)"], [
        ["Distance", "Courte (quelques centaines de µm au plus)", "Courte et longue : l'influx nerveux"],
        ["Amplitude", "Variable selon la force du stimulus", "Toujours la même : tout ou rien"],
        ["Canaux", "Ligand-dépendants et mécanosensibles", "Voltage-dépendants (Na⁺ et K⁺)"],
        ["Où", "Dendrites et corps cellulaire", "Naît à la zone gâchette, parcourt l'axone"]])
      + `<p>Un <b>potentiel</b> est une différence de charge électrique entre deux points, mesurée en millivolts (mV). PG et PA reposent sur deux propriétés de la membrane : la <b>perméabilité sélective</b> (canaux ioniques) et l'existence d'un <b>potentiel de repos</b>.</p>` },
  { id: "sig-canaux", t: "Les quatre types de canaux ioniques", s: ["canaux"], p: 1, an: ["a4"],
    h: `<p>La bicouche lipidique isole : le courant (des ions, pas des électrons) ne passe que par des <b>canaux ioniques</b>. Ouverts, ils laissent les ions suivre leur <b>gradient électrochimique</b> : du plus concentré vers le moins concentré, et attirés par la charge opposée. Les canaux s'ouvrent et se ferment grâce à des vannes.</p>`
      + tab(["Canal", "S'ouvre…", "Rôle"], [
        ["De fuite (fonction passive)", "Au hasard, de façon irrégulière et imprévisible ; plus nombreux pour K⁺ que pour Na⁺", "Potentiel de repos"],
        ["Voltage-dépendant", "Quand le potentiel de membrane varie", "Production et propagation du <b>PA</b>"],
        ["Ligand-dépendant", "Quand une molécule précise s'y fixe : neurotransmetteur, hormone, ion", "<b>PG</b> (potentiel postsynaptique)"],
        ["Mécanosensible", "Sous une stimulation mécanique : étirement, pression, vibration", "<b>PG</b> (potentiel récepteur)"]]),
    n: [["memo", "<b>F-V-L-M</b> : « <b>F</b>aites <b>V</b>ite, <b>L</b>e <b>M</b>atch ». Le <b>V</b>oltage fait le PA ; <b>L</b>igand et <b>M</b>écano font les PG."],
      ["piege", "Annale (5,5 points) : citer les 4, expliquer chacun, puis dire pour 3 d'entre eux le phénomène électrique. Ne pas oublier le canal de fuite."]] },
  { id: "sig-repos", t: "Le potentiel de repos", s: ["repos"], p: 1, an: ["a2"], pn: ["Le potentiel de repos tient d'une part à la faible accumulation d'ions négatifs […] énergie potentielle. +++++"],
    h: ul(["Au repos, l'intérieur est négatif par rapport à l'extérieur : en général <b>−70 mV</b> (de −40 à −90 mV selon les neurones).",
      "<mark class=\"pn\">Il tient à une <b>faible accumulation d'ions négatifs</b> dans le cytoplasme, juste contre la <b>face interne</b> de la membrane, et à une <b>faible accumulation d'ions positifs</b> dans le liquide extracellulaire, juste contre la <b>face externe</b>.</mark>",
      "<mark class=\"pn\">Cette séparation de charges est une <b>énergie potentielle</b>.</mark> Elle n'existe qu'au voisinage de la membrane : le reste du cytoplasme et du liquide extracellulaire est <b>électriquement neutre</b>.",
      "Plus la répartition des charges est inégale, plus le potentiel de repos est grand.",
      "Liquide extracellulaire riche en <b>Na⁺</b> (et Cl⁻) ; cytoplasme riche en <b>K⁺</b> (et anions protéiques). Les <b>pompes Na⁺/K⁺</b> (ATP) font sortir 3 Na⁺ et entrer 2 K⁺ : elles entretiennent ces différences."]),
    n: [["memo", "Comme une pile : les charges sont rangées de part et d'autre de la membrane, pas dans tout le volume. « <b>Na</b>ge dehors, <b>K</b>aché dedans. »"],
      ["piege", "Question d'annale piège : « les deux milieux sont neutres, comment existe le potentiel ? » La réponse tient en un mot : <b>au voisinage de la membrane</b>."]] },
  { id: "sig-pg", t: "Le potentiel gradué", w: "pa",
    h: ul(["Faible écart par rapport au potentiel de repos, produit par l'ouverture ou la fermeture de canaux <b>ligand-dépendants</b> ou <b>mécanosensibles</b>.",
      "<b>Dépolarisant</b> si l'intérieur devient moins négatif ; <b>hyperpolarisant</b> s'il devient plus négatif.",
      "« Gradué » : son amplitude dépend de la force du stimulus ; il <b>s'atténue</b> en s'éloignant (quelques centaines de µm).",
      "Canaux ligand-dépendants : surtout sur les dendrites et le corps cellulaire, presque pas sur l'axone.",
      "Il prend un nom selon son origine : potentiel postsynaptique, potentiel récepteur."]) },
  { id: "sig-pa", t: "Le potentiel d'action", s: ["pa-etapes"], p: 1, an: ["a2", "a10"],
    h: `<p>Loi du <b>tout ou rien</b> : le PA ne naît que si la dépolarisation atteint le <b>seuil d'excitation</b> (environ <b>−55 mV</b>) ; il a alors toujours la même amplitude. Durée : environ <b>1 ms</b>.</p>`
      + ol(["<b>Dépolarisation</b> : au seuil, de nombreux canaux Na⁺ voltage-dépendants s'ouvrent ; l'entrée de Na⁺ ouvre les canaux voisins (rétroactivation). Le potentiel passe de −55 à <b>+30 mV</b>. Chaque canal Na⁺ s'inactive aussitôt après.",
        "<b>Repolarisation</b> : les canaux K⁺ voltage-dépendants, lents, s'ouvrent pleinement vers +30 mV ; la sortie de K⁺ ramène le potentiel à −70 mV.",
        "<b>Post-hyperpolarisation</b> : la sortie de K⁺ se poursuit jusqu'à environ <b>−90 mV</b>, puis le potentiel revient au repos (−70 mV).",
        "<b>Période réfractaire</b> : temps pendant lequel un nouveau PA est impossible ou difficile."]),
    n: [["memo", "<b>So</b>dium <b>so</b>rt du dehors pour entrer : il monte. <b>K</b> s'en va : la courbe re<b>K</b>ule."],
      ["verif", "Le cours dit que les pompes Na⁺/K⁺ ramènent le potentiel de −90 à −70 mV. Le livre attribue ce retour à la <b>fermeture des canaux K⁺</b> ; les pompes rétablissent les concentrations à plus long terme. À l'examen, la version du cours est acceptée ; citer les deux reste prudent."],
      ["corr", "Les notes écrivent « canaux Ka⁺ » et « de −70 à 90 mV » : il s'agit des canaux <b>K⁺</b> et d'un retour de <b>−90 à −70 mV</b>."]] },
  { id: "sig-refractaire", t: "La période réfractaire",
    h: tab(["", "Absolue", "Relative"], [
        ["Un 2e PA ?", "Impossible, même avec un stimulus très fort", "Possible avec un stimulus <b>plus fort que la normale</b>"],
        ["Pourquoi", "Les canaux Na⁺ sont <b>inactivés</b> : ils ne rouvrent qu'après le retour au repos", "Canaux Na⁺ revenus au repos, mais des canaux K⁺ encore ouverts"]])
      + tab(["Axone", "Période réfractaire absolue", "Fréquence maximale"], [["Gros diamètre", "0,4 ms", "1 000 PA/s"], ["Petit diamètre", "jusqu'à 4 ms", "250 PA/s"]]) },
  { id: "sig-propagation", t: "Propagation : continue ou saltatoire", s: ["conduction"], w: "cond",
    h: ul(["Le PA naît à la <b>zone gâchette</b> (cône d'implantation) puis se propage par <b>rétroactivation</b> : le Na⁺ entré dépolarise la membrane voisine, qui ouvre ses canaux.",
      "<b>Un seul sens</b> : la membrane qui vient de produire le PA est en période réfractaire absolue.",
      "Les anesthésiques locaux (lidocaïne, Xylocaïne) bloquent les canaux Na⁺ voltage-dépendants : le PA ne passe plus."])
      + tab(["", "Conduction continue", "Conduction saltatoire"], [
        ["Axones", "Amyélinisés", "Myélinisés"],
        ["Principe", "Dépolarisation puis repolarisation de chaque segment voisin de la membrane", "Canaux presque tous aux <b>nœuds de Ranvier</b> : le PA saute de nœud en nœud"],
        ["Vitesse", "Lente", "<b>Rapide</b>"],
        ["Énergie", "Beaucoup d'ions à repomper", "<b>Économe</b> : seules de petites zones se dépolarisent, les pompes Na⁺/K⁺ travaillent moins"]]),
    n: [["memo", "Saltatoire, de <i>saltare</i> : sauter. L'influx fait du saut de haies, de nœud en nœud."]] },
  { id: "sig-fibres", t: "Diamètre et types de fibres",
    h: `<p>Plus un axone est <b>gros</b> (et myélinisé), plus il conduit vite.</p>`
      + tab(["Fibre", "Diamètre", "Myéline", "Vitesse", "Exemples"], [
        ["A", "5 à 20 µm", "Oui", "12 à 130 m/s", "Toucher, pression, position articulaire, sensibilité thermique ; fibres motrices des muscles squelettiques"],
        ["B", "2 à 3 µm", "Oui", "Jusqu'à 15 m/s", "Influx sensitifs venus des viscères ; neurones moteurs autonomes (vers les ganglions)"],
        ["C", "0,5 à 1,5 µm", "Non", "0,5 à 2 m/s", "Douleur (surtout lente, diffuse) de la peau et des viscères ; neurones moteurs autonomes vers le cœur, les muscles lisses, les glandes"]]),
    n: [["memo", "<b>A</b> comme <b>A</b>utoroute, <b>C</b> comme <b>C</b>hemin de campagne."],
      ["corr", "Les notes donnent les vitesses en « ms » ou en « µm » : il s'agit de <b>m/s</b>. Fibre C : diamètre 0,5 à 1,5 µm, vitesse 0,5 à 2 m/s. Une fiche d'élève dit les fibres C « myélinisées » : elles sont <b>amyélinisées</b>."]] },
  { id: "sig-codage", t: "Coder l'intensité d'un stimulus",
    h: `<p>Tous les PA ont la même amplitude : l'intensité est codée autrement.</p>` + ol(["Par la <b>fréquence</b> des PA : contact léger, peu de PA ; pression forte, PA rapprochés.", "Par le <b>nombre de neurones sensitifs recrutés</b> : plus la pression est forte, plus de neurones sont activés."]) }
] },

/* =================================================================== synapse */
synapse: { resume: "Le passage d'un neurone à l'autre : synapse électrique ou chimique, neurotransmetteurs, sommation et réseaux.", blocs: [
  { id: "syn-def", t: "La synapse", an: ["a9"],
    h: ul(["Point de communication entre deux neurones, ou entre un neurone et une cellule effectrice.",
      "Neurone <b>présynaptique</b> : émet ; neurone <b>postsynaptique</b> : reçoit.",
      "La plupart sont <b>axodendritiques</b> ; d'autres <b>axosomatiques</b> ; rarement <b>axo-axoniques</b>.",
      "Lieu de l'apprentissage (les synapses se modifient), cible de nombreuses maladies et de nombreux médicaments et drogues (antidépresseurs…).",
      "Deux types : <b>électriques</b> et <b>chimiques</b>."]) },
  { id: "syn-elec", t: "Synapses électriques",
    h: ul(["Le PA passe directement d'une cellule à l'autre par des <b>jonctions communicantes</b>, faites d'une centaine de <b>connexons</b> (tunnels protéiques).",
      "Avantages : <b>rapidité</b> et <b>synchronisation</b> d'un groupe de cellules.",
      "Où : muscle lisse des viscères, muscle cardiaque, SNC de l'embryon."]) },
  { id: "syn-chim", t: "Synapse chimique : la transmission", s: ["synapse-il", "synapse"], an: ["a10"],
    h: ol(["Le PA arrive au <b>bouton terminal</b> et ouvre des <b>canaux Ca²⁺ voltage-dépendants</b>.",
        "Le <b>Ca²⁺ entre</b> et déclenche l'<b>exocytose</b> des vésicules synaptiques.",
        "Les <b>neurotransmetteurs</b> diffusent dans la <b>fente synaptique</b> (20 à 50 nm, liquide interstitiel).",
        "Ils se fixent sur des <b>récepteurs</b> de la membrane postsynaptique : des canaux ligand-dépendants s'ouvrent.",
        "Un <b>potentiel postsynaptique</b> naît : <b>PPSE</b> (excitateur, dépolarisant, entrée de Na⁺, rapproche du seuil) ou <b>PPSI</b> (inhibiteur, hyperpolarisant, entrée de Cl⁻ ou sortie de K⁺, éloigne du seuil)."])
      + `<p>Signal électrique → chimique → électrique ; délai synaptique d'environ <b>0,5 ms</b>. Transmission dans <b>un seul sens</b> : les récepteurs sont sur la membrane postsynaptique.</p>`,
    n: [["memo", "« <b>Ca</b>²⁺ <b>Ca</b>tapulte les vésicules. »"], ["corr", "Les notes ne citent que la sortie de K⁺ pour le PPSI ; l'entrée de <b>Cl⁻</b> en est la cause la plus fréquente."]] },
  { id: "syn-elimination", t: "Éliminer le neurotransmetteur",
    h: `<p>Indispensable : resté dans la fente, il agirait sans fin sur le neurone postsynaptique.</p>` + ol(["<b>Diffusion</b> hors de la fente.", "<b>Dégradation enzymatique</b> : par exemple l'acétylcholinestérase pour l'acétylcholine.", "<b>Recapture</b> par transport actif dans le neurone qui l'a libéré (ou dans des gliocytes)."]),
    n: [["memo", "<b>D-D-R</b> : il s'en va (Diffusion), on le casse (Dégradation), on le recycle (Recapture)."], ["corr", "Une fiche d'élève écrit « enzyme cholestérale » : l'enzyme est l'<b>acétylcholinestérase</b>."]] },
  { id: "syn-sommation", t: "Sommation", s: ["sommation"],
    h: ul(["Un neurone du SNC reçoit des informations de <b>1 000 à 10 000 synapses</b>.",
      "<b>Sommation</b> : intégration de ces messages à la <b>zone gâchette</b> du neurone postsynaptique.",
      "<b>Spatiale</b> : neurotransmetteur libéré <b>en même temps par plusieurs boutons</b>.",
      "<b>Temporelle</b> : neurotransmetteur libéré <b>plusieurs fois, rapidement, par un seul bouton</b>.",
      "Les deux se combinent ; PPSE et PPSI s'additionnent : si la somme atteint le seuil, un PA naît."]),
    n: [["memo", "Spatiale = plusieurs <b>endroits</b> ; temporelle = plusieurs <b>moments</b>."]] },
  { id: "syn-nt", t: "Neurotransmetteurs à petites molécules", p: 1, pn: ["De nombreux neurotransmetteurs sont aussi des hormones +++", "Ces 3 neurotransmetteurs font partie de la famille des : catécholamines ++"],
    h: `<p>Près d'une centaine connus. <mark class="pn"><b>Beaucoup de neurotransmetteurs sont aussi des hormones</b></mark>, et certains neurones du SNC sont des cellules endocrines. Deux catégories : petites molécules et neuropeptides.</p>`
      + tab(["Neurotransmetteur", "Effets"], [
        ["Acétylcholine (ACh)", "SNP : <b>excitatrice</b> à la jonction neuromusculaire, <b>inhibitrice</b> sur le cœur. SNC : éveil cortical, attention, concentration, apprentissage, mémoire, stratégie"],
        ["Acides aminés", "<b>Glutamate</b> : principal excitateur du SNC ; aspartate : excitateur ; <b>GABA</b> : principal inhibiteur du SNC (environ un tiers des synapses de l'encéphale)"],
        ["Amines biogènes (acides aminés décarboxylés)", "<mark class=\"pn\"><b>Catécholamines</b> : adrénaline, noradrénaline</mark> (éveil, rêve, humeur), <mark class=\"pn\">dopamine</mark> (émotions, plaisir, dépendance ; tonus des muscles squelettiques). Et la <b>sérotonine</b> : perception sensorielle, thermorégulation, humeur, appétit, sommeil"],
        ["ATP et purines", "Excitateurs, dans le SNC et le SNP"],
        ["Monoxyde d'azote (NO)", "Gaz <b>jamais stocké</b>, fabriqué à la demande, action immédiate. SNC : mémoire, apprentissage. SNP : vasodilatation, érection"]]),
    n: [["memo", "Catécholamines : « <b>A</b>dèle <b>N</b>e <b>D</b>ort pas » : Adrénaline, Noradrénaline, Dopamine."],
      ["corr", "Les notes placent le GABA « dans le SNP » et la dopamine du tonus musculaire (Parkinson) dans le SNP : les deux concernent le <b>SNC</b>."],
      ["piege", "Parkinson : perte des neurones à dopamine de la substance noire, d'où un tonus et des mouvements mal réglés. Traitement : la L-dopa, précurseur de la dopamine."]] },
  { id: "syn-peptides", t: "Neuropeptides",
    h: `<p>De 3 à 40 acides aminés, nombreux dans le SNC et le SNP ; beaucoup servent aussi d'hormones.</p>`
      + tab(["Neuropeptide", "Effet"], [
        ["Enképhalines", "Se fixent sur les récepteurs des opiacés (morphine, héroïne) : antidouleur"],
        ["Endorphines", "Antidouleur, bien-être, plaisir"],
        ["Dynorphine", "Douleur, mémoire, apprentissage, thermorégulation, plaisir ; régulation hormonale (puberté, libido, reproduction)"],
        ["Substance P", "Transmet la douleur et l'<b>accentue</b>"],
        ["Angiotensine II", "Stimule la <b>soif</b>"],
        ["Cholécystokinine (CCK)", "Sensation de <b>satiété</b>"]]),
    n: [["memo", "Substance <b>P</b> = <b>P</b>ain (douleur, en anglais)."]] },
  { id: "syn-drogues", t: "Modifier la transmission",
    h: tab(["Substance", "Action"], [
        ["L-dopa (lévodopa)", "Précurseur de la dopamine : traitement de la maladie de Parkinson"],
        ["Amphétamines", "Libération de dopamine et de noradrénaline"],
        ["Toxine botulique", "Bloque la libération d'acétylcholine à la jonction neuromusculaire : paralysie"],
        ["Cocaïne", "Bloque la recapture de la dopamine : euphorie"]]) },
  { id: "syn-reseaux", t: "Les réseaux neuronaux", s: ["reseaux"],
    h: tab(["Réseau", "Principe", "Exemple"], [
        ["En série simple", "Un neurone en stimule un seul, qui en stimule un seul…", ""],
        ["Divergent", "Un neurone présynaptique stimule plusieurs neurones : l'influx s'amplifie", "Commande de nombreuses fibres musculaires"],
        ["Convergent", "Plusieurs neurones présynaptiques sur un même neurone", ""],
        ["Réverbérant", "Des collatérales réexcitent les neurones situés en amont : l'influx tourne en boucle", "Respiration, éveil, mémoire à court terme"],
        ["Parallèle à post-décharge", "Un neurone stimule plusieurs chaînes qui convergent, avec des délais différents, sur un même neurone", "Calcul mathématique"]]) }
] },

/* ===================================================================== moelle */
moelle: { resume: "La moelle épinière, autoroute et centre réflexe : protections, anatomie, faisceaux.", blocs: [
  { id: "me-role", t: "Deux fonctions dans l'homéostasie",
    h: ol(["<b>Autoroute</b> : propagation des PA vers et depuis l'encéphale, par la substance blanche (une douzaine de grands faisceaux sensitifs et moteurs).", "<b>Intégration</b> : la substance grise est le centre de nombreux <b>réflexes</b> ; elle additionne PPSE et PPSI."]) },
  { id: "me-protection", t: "Structures protectrices et méninges", s: ["meninges"],
    h: `<p>Trois protections : la <b>colonne vertébrale</b> (os), les <b>méninges</b> (tissu conjonctif) et le <b>liquide cérébrospinal</b> (LCR).</p>`
      + tab(["De dehors en dedans", "Description"], [
        ["Cavité épidurale", "Entre l'os et la dure-mère : coussin de graisse et de tissu conjonctif"],
        ["Dure-mère", "Tissu conjonctif dense, résistant ; descend jusqu'à <b>S2</b>"],
        ["Espace sous-dural", "Liquide interstitiel"],
        ["Arachnoïde", "<b>Avasculaire</b>, en toile d'araignée : fines fibres de collagène et quelques fibres élastiques"],
        ["Espace sous-arachnoïdien", "Le <b>LCR</b> y circule"],
        ["Pie-mère", "Mince, transparente, <b>adhère</b> au tissu nerveux ; nombreux vaisseaux qui apportent O₂ et nutriments ; se prolonge en filum terminal"]]),
    n: [["memo", "De dehors en dedans : « <b>D</b>ure <b>A</b>raignée <b>P</b>ie » : la <b>D</b>ame <b>A</b>ime la <b>P</b>izza."],
      ["corr", "Les notes placent le LCR dans l'espace sous-dural : il circule dans l'espace <b>sous-arachnoïdien</b>."]] },
  { id: "me-lcr", t: "Le liquide cérébrospinal (LCR)", s: ["meninges-crane"], p: 1, an: ["a15"],
    h: `<p>Circule en permanence autour de l'encéphale et de la moelle, et dans leurs cavités (ventricules, canal central). Produit à partir du sang par les épendymocytes, qui favorisent aussi sa circulation.</p>`
      + tab(["Fonction", "Explication"], [
        ["Protection mécanique", "Coussin liquide qui amortit les secousses et évite que le tissu nerveux heurte les parois osseuses ; l'encéphale flotte dans la cavité crânienne"],
        ["Protection chimique", "Milieu ionique stable, propice à la production des potentiels d'action"],
        ["Circulation", "Échanges de nutriments et de déchets entre le sang et le tissu nerveux"]]),
    n: [["memo", "LCR = <b>M-C-C</b> : Mécanique, Chimique, Circulation. Un airbag, un aquarium, un livreur."]] },
  { id: "me-externe", t: "Anatomie externe", s: ["moelle-colonne"],
    h: ul(["Cylindre légèrement aplati d'avant en arrière ; <b>42 à 45 cm</b> de long, environ <b>2 cm</b> de diamètre.",
      "Chez l'adulte : du <b>bulbe rachidien</b> au <b>bord supérieur de L2</b> ; chez le nouveau-né jusqu'à L3 ou L4. La moelle cesse de s'allonger vers 4 ou 5 ans, la colonne continue.",
      "<b>Renflement cervical</b> (C4 à T1) : membres supérieurs. <b>Renflement lombaire</b> (T9 à T12) : membres inférieurs.",
      "<b>Cône médullaire</b> : fin de la moelle, au niveau du disque L1-L2. <b>Filum terminal</b> : prolongement de la pie-mère qui ancre la moelle au coccyx.",
      "<b>Queue de cheval</b> : racines lombaires, sacrées et coccygiennes qui descendent dans le canal avant de sortir par leur foramen intervertébral, plus bas que leur origine.",
      "<b>31 paires</b> de nerfs spinaux : <b>8 cervicales, 12 thoraciques, 5 lombaires, 5 sacrées, 1 coccygienne</b>."]),
    n: [["memo", "8-12-5-5-1 : « <b>8</b> heures, <b>12</b> heures, <b>5</b> à <b>5</b>, <b>1</b> sieste » = 31."], ["corr", "Les notes oublient les <b>5 paires lombaires</b> : sans elles, le total ne fait pas 31."]] },
  { id: "me-racines", t: "Racines et nerf spinal", s: ["coupe-moelle"],
    h: ul(["Chaque nerf spinal est relié à son segment de moelle par deux racines.",
      "<b>Racine dorsale</b> (postérieure) : uniquement des axones <b>sensitifs</b> ; porte le <b>ganglion spinal</b>, renflement qui contient les corps cellulaires des neurones sensitifs (unipolaires).",
      "<b>Racine ventrale</b> (antérieure) : surtout des axones <b>moteurs</b>.",
      "Les deux s'unissent : le nerf spinal est <b>mixte</b>."]),
    n: [["memo", "<b>D</b>orsale = <b>D</b>étecte (sensitif) ; <b>V</b>entrale = <b>V</b>a vers le muscle (moteur)."]] },
  { id: "me-interne", t: "Anatomie interne", s: ["moelle-il"],
    h: ul(["Deux sillons divisent la moelle en moitiés droite et gauche : <b>fissure médiane antérieure</b>, large et profonde ; <b>sillon médian postérieur</b>, étroit et superficiel.",
      "<b>Substance grise</b> en H ou en papillon : corps cellulaires, dendrites, axones amyélinisés, gliocytes. Barre du H = <b>commissure grise</b>, percée du <b>canal central</b> (LCR), relié en haut au 4e ventricule.",
      "<b>Cornes</b> : dorsales (sensitives), ventrales (corps des motoneurones somatiques) et, dans les segments thoraciques, lombaires supérieurs et sacrés, <b>latérales</b> (noyaux moteurs autonomes).",
      "En avant de la commissure grise : la <b>commissure blanche antérieure</b>.",
      "<b>Substance blanche</b> : axones myélinisés, en <b>cordons</b> (antérieur, latéral, postérieur) ; dans chaque cordon, des <b>faisceaux</b> d'axones de même origine ou de même destination, équivalents des nerfs dans le SNC."]),
    n: [["corr", "Dans les notes, la deuxième description en « H » est attribuée à la SB : c'est la <b>substance grise</b> qui a la forme de H."]] },
  { id: "me-voies", t: "Faisceaux sensitifs et moteurs", s: ["voies"],
    h: `<p>Un faisceau porte le nom de son origine puis de sa terminaison (spino-thalamique : de la moelle au thalamus), et de sa place dans la substance blanche.</p>`
      + tab(["Voie", "Faisceaux", "Transporte"], [
        ["Sensitive antérolatérale", "Spino-thalamiques latéral et antérieur", "Douleur, chaud et froid, démangeaison, chatouillement, toucher grossier, pression"],
        ["Sensitive du cordon dorsal", "Gracile et cunéiforme", "Proprioception, toucher discriminant, vibration, pression légère"],
        ["Motrice directe (pyramidale, principale)", "Cortico-spinaux latéral et antérieur, cortico-bulbaire", "Mouvements volontaires précis, nés dans le cortex ; environ <b>90 %</b> des axones croisent la ligne médiane dans les pyramides du bulbe : la <b>décussation</b>"],
        ["Motrice indirecte (extrapyramidale, secondaire)", "Rubro-spinal, tecto-spinal, vestibulo-spinal", "Mouvements automatiques, coordination avec la vision, tonus musculaire et posture, équilibre adapté aux mouvements de la tête ; partent du tronc cérébral ou d'autres régions que le cortex moteur"]]),
    n: [["memo", "<b>D</b>irecte = <b>D</b>écidé (volontaire) ; <b>I</b>ndirecte = <b>I</b>nconscient (automatique)."], ["piege", "Décussation : chaque hémisphère commande le côté <b>opposé</b> du corps."]] }
] },

/* =================================================================== réflexes */
reflexes: { resume: "Annoncé au partiel : la définition du réflexe, l'arc réflexe et ses cinq éléments, le réflexe myotatique pas à pas.", blocs: [
  { id: "rf-def", t: "Définition et classement", p: 1, an: ["a13"], pn: ["Les réflexes et arc-réflexes +++ (au partiel)", "+++ Réflexe : une série d'actions rapides, automatiques, et involontaires déclenchée en réponse à des stimuli particuliers."],
    h: `<p class="def-forte"><mark class="pn"><b>Réflexe</b> : série d'actions <b>rapides</b>, <b>automatiques</b> et <b>involontaires</b>, déclenchée en réponse à un <b>stimulus particulier</b>.</mark></p>`
      + tab(["Critère", "Types"], [
        ["Origine", "<b>Innés</b> (inconditionnés) : retirer la main d'une plaque chaude avant même de sentir la chaleur. <b>Acquis</b> (conditionnés) : freinage d'urgence en voiture"],
        ["Lieu d'intégration", "<b>Spinaux</b> : substance grise de la moelle. <b>Crâniens</b> : tronc cérébral"],
        ["Effecteur", "<b>Somatiques</b> : muscles squelettiques. <b>Autonomes</b> (viscéraux) : muscles lisses, muscle cardiaque, glandes, hors de la conscience"]])
      + `<p>Prévisibles et reproductibles : ils renseignent sur l'état du système nerveux.</p>`,
    n: [["memo", "<b>R-A-I</b> : <b>R</b>apide, <b>A</b>utomatique, <b>I</b>nvolontaire… en réponse à un stimulus."], ["corr", "Les notes écrivent « acquis ou inconditionnés » : les réflexes acquis sont <b>conditionnés</b>."]] },
  { id: "rf-arc", t: "L'arc réflexe : cinq éléments", s: ["arc-reflexe"], p: 1, an: ["a13"], pn: ["Les réflexes et arc-réflexes +++ (au partiel)", "+++ Arc réflexe : le trajet qu'empruntent les influx nerveux qui produisent les réflexes. Cet arc réflexe se compose de 5 éléments fonctionnels."],
    h: `<p><mark class="pn"><b>Arc réflexe</b> : trajet suivi par les influx nerveux qui produisent un réflexe.</mark></p>`
      + ol(["<b>Récepteur sensoriel</b> : extrémité distale d'un neurone sensitif (dendrite), avec ou sans cellule associée ; le stimulus y fait naître un PG puis, au seuil, un PA.",
        "<b>Neurone sensitif</b> (afférent) : l'influx suit l'axone jusqu'aux terminaisons, dans la substance grise de la moelle (ou du tronc cérébral).",
        "<b>Centre d'intégration</b> : une ou plusieurs régions de substance grise. Une seule synapse : arc <b>monosynaptique</b> ; un ou plusieurs interneurones : arc <b>polysynaptique</b> (le plus fréquent).",
        "<b>Neurone moteur</b> (efférent) : conduit les PA du centre d'intégration jusqu'à l'effecteur.",
        "<b>Effecteur</b> : partie du corps qui obéit : muscle squelettique, muscle lisse, muscle cardiaque, glande."]),
    n: [["memo", "« <b>R</b>aconte <b>S</b>es <b>C</b>ent <b>M</b>ille <b>E</b>xploits » : Récepteur, Sensitif, Centre, Moteur, Effecteur."]] },
  { id: "rf-myotatique", t: "Le réflexe d'étirement (myotatique)", s: ["myotatique"], p: 1, an: ["a14"],
    h: `<p><b>Contraction d'un muscle squelettique en réponse à son étirement.</b> Recherché par la percussion d'un tendon : coude, poignet, genou (rotulien), cheville. Arc <b>monosynaptique</b> et <b>ipsilatéral</b> (réponse du même côté).</p>`
      + ol(["La percussion étire légèrement le muscle (déséquilibre) et stimule les <b>fuseaux neuromusculaires</b>, qui détectent la variation de <b>longueur</b> (facteur contrôlé).",
        "Les fuseaux génèrent des influx qui suivent le <b>neurone sensitif</b> jusqu'à la <b>substance grise</b> de la moelle.",
        "Une seule synapse excite le <b>motoneurone</b> : si l'excitation suffit, des PA y naissent.",
        "Les PA suivent son axone jusqu'aux <b>jonctions neuromusculaires</b> du muscle étiré.",
        "L'<b>acétylcholine</b> libérée déclenche un PA dans le muscle (effecteur) : il se <b>contracte</b>, l'étirement initial diminue."])
      + `<p><b>Intérêt</b> : rétablir la longueur du muscle modifiée par le stimulus ; régler le <b>tonus musculaire</b> (l'encéphale module la sensibilité des fuseaux) ; prévenir les lésions par étirement excessif.</p>`
      + `<p><b>Innervation réciproque</b> : une collatérale de l'axone sensitif excite (PPSE) un interneurone qui inhibe (PPSI) le motoneurone des <b>antagonistes</b>, qui se relâchent. D'autres collatérales montent vers l'encéphale : coordination et perception consciente du réflexe.</p>`,
    n: [["memo", "Myo-<b>tatique</b> : on <b>tâte</b> le tendon au marteau, le muscle se <b>tend</b>. Étirer → contracter."],
      ["corr", "Un corrigé qui circule écrit « jusqu'à la SB de la ME » : la synapse se fait dans la <b>substance grise</b>."],
      ["piege", "Monosynaptique pour le muscle étiré, mais toujours accompagné d'un arc <b>polysynaptique</b> vers les antagonistes."]] },
  { id: "rf-tendineux", t: "Le réflexe tendineux (myotatique inverse)",
    h: `<p>Rétroaction qui règle la <b>tension</b> du muscle : il le <b>relâche</b> avant que la contraction ne rompe ses tendons. Plus difficile à déclencher que le réflexe d'étirement, mais il peut le surpasser quand la tension devient trop forte. <b>Ipsilatéral</b>, <b>polysynaptique</b>.</p>`
      + ol(["La tension appliquée au tendon augmente (déséquilibre ; facteur contrôlé : la tension).", "Les <b>fuseaux neurotendineux</b> (organes tendineux, près de la jonction muscle-tendon) sont stimulés.", "L'influx suit le neurone sensitif jusqu'à la moelle, par la racine dorsale.", "Le neurone sensitif excite un <b>interneurone inhibiteur</b>, qui inhibe le motoneurone de la corne ventrale.", "Moins de PA vers le muscle : il se <b>relâche</b>, la tension diminue."])
      + tab(["", "Réflexe d'étirement", "Réflexe tendineux"], [["Récepteur", "Fuseau neuromusculaire", "Fuseau neurotendineux"], ["Détecte", "La longueur", "La tension"], ["Synapses", "Monosynaptique", "Polysynaptique"], ["Réponse", "Contraction", "Relâchement"]]),
    n: [["memo", "Inverse : l'étirement fait <b>contracter</b>, la tension fait <b>relâcher</b>."]] },
  { id: "rf-retrait", t: "Retrait et extension croisée", s: ["retrait"],
    h: tab(["", "Réflexe de retrait (de flexion)", "Réflexe d'extension croisée"], [
        ["Exemple", "Marcher sur une punaise : la jambe se lève aussitôt", "L'autre jambe se tend pour porter le poids"],
        ["Côté", "<b>Ipsilatéral</b>", "<b>Controlatéral</b>"],
        ["Arc", "Polysynaptique, <b>intersegmentaire</b> (plusieurs segments de moelle)", "Polysynaptique, intersegmentaire ; les interneurones traversent la ligne médiane"],
        ["Muscles", "<b>Fléchisseurs</b> contractés", "<b>Extenseurs</b> contractés"],
        ["Rôle", "Protection contre le stimulus douloureux", "Compense la perte d'équilibre causée par le retrait"]])
      + `<p>Les deux partent du même influx sensitif et font intervenir l'innervation réciproque.</p>` },
  { id: "rf-tableau", t: "Les quatre réflexes en un tableau",
    h: tab(["Réflexe", "Récepteur", "Synapses", "Côté", "Réponse"], [
        ["Étirement (myotatique)", "Fuseau neuromusculaire", "Mono", "Ipsilatéral", "Contraction du muscle étiré"],
        ["Tendineux (myotatique inverse)", "Fuseau neurotendineux", "Poly", "Ipsilatéral", "Relâchement du muscle tendu"],
        ["Retrait (flexion)", "Récepteurs de la douleur", "Poly, intersegmentaire", "Ipsilatéral", "Flexion du membre"],
        ["Extension croisée", "Récepteurs de la douleur", "Poly, intersegmentaire", "Controlatéral", "Extension de l'autre membre"]]) }
] },

/* ================================================================= encéphale */
encephale: { resume: "D'après les notes d'un autre élève : barrière hémato-encéphalique, tronc cérébral, cervelet, diencéphale, aires du cortex.", blocs: [
  { id: "en-gen", t: "Généralités",
    h: ul(["Environ <b>1,3 kg</b> et <b>100 milliards de neurones</b> ; chaque neurone forme en moyenne 1 000 synapses (le livre donne environ 10¹⁵ synapses au total).",
      "Comme la moelle : réception sensitive, intégration, transmission motrice. En plus : il <b>mémorise</b> (intègre les influx à ce qu'il détient déjà) et <b>décide</b>."]) },
  { id: "en-bhe", t: "La barrière hémato-encéphalique (BHE)",
    h: ul(["<b>Jonctions serrées</b> entre les cellules endothéliales des capillaires cérébraux, membrane basale épaisse, et prolongements des <b>astrocytes</b> qui entretiennent l'étanchéité.",
      "Passent facilement : substances <b>liposolubles</b> (O₂, CO₂, alcool, anesthésiques).",
      "Passent par transport actif : le <b>glucose</b>.",
      "Passent lentement : ions, créatinine, urée.",
      "Bloquées : <b>protéines</b> et la plupart des <b>antibiotiques</b>."]),
    n: [["memo", "La BHE est un videur : les gras entrent, le glucose a son badge, les gros restent dehors."]] },
  { id: "en-tronc", t: "Le tronc cérébral", s: ["encephale-il", "encephale"],
    h: tab(["Partie", "Rôles", "Nerfs crâniens"], [
        ["Bulbe rachidien", "Centre <b>cardiovasculaire</b> (fréquence et force du cœur, diamètre des vaisseaux), centre de la <b>rythmicité respiratoire</b>, réflexes : vomissement, toux, éternuement, hoquet, déglutition ; <b>décussation des pyramides</b>", "VIII à XII"],
        ["Pont", "Centres <b>pneumotaxique</b> et <b>apneustique</b> (respiration) ; relais du cortex moteur vers le cervelet", "V à VIII"],
        ["Mésencéphale", "Colliculus supérieurs : réflexes visuels ; colliculus inférieurs : voie auditive, réflexe de sursaut ; <b>substance noire</b> (dopamine)", "III et IV"],
        ["Formation réticulée", "Système réticulaire activateur ascendant : éveil et conscience ; tonus musculaire", ""]]) },
  { id: "en-cervelet", t: "Le cervelet",
    h: ul(["Relié au tronc cérébral par trois paires de pédoncules (supérieurs, moyens, inférieurs).", "Compare le mouvement voulu par le cortex moteur et le mouvement réalisé : <b>coordination</b>.", "Règle la <b>posture</b> et l'<b>équilibre</b>."]) },
  { id: "en-diencephale", t: "Thalamus, hypothalamus, système limbique",
    h: tab(["Structure", "Rôles"], [
        ["Thalamus", "<b>Relais</b> de presque tous les influx sensitifs vers le cortex : perception grossière dès le thalamus (douleur, température, pression), localisation précise au cortex ; relaie les influx du cervelet vers le cortex moteur ; conscience"],
        ["Hypothalamus", "Reçoit pression osmotique, glycémie, température, taux d'hormones. Règle le <b>SNA</b>, la production d'<b>hormones</b>, les émotions et comportements, la faim et la soif, la <b>température</b>, les rythmes circadiens et les états de conscience"],
        ["Système limbique", "« Cerveau émotionnel » : émotions, mémoire"]]) },
  { id: "en-cerveau", t: "Le cerveau : faisceaux et aires", s: ["aires"],
    h: `<p>Substance blanche en trois types de faisceaux : d'<b>association</b> (dans un même hémisphère), <b>commissuraux</b> (entre les deux hémisphères, comme le corps calleux), de <b>projection</b> (vers et depuis le tronc cérébral et la moelle).</p>`
      + tab(["Type d'aire", "Exemples"], [
        ["Sensitives primaires", "Somesthésique primaire (gyrus postcentral), visuelle, auditive, gustative, olfactive"],
        ["Motrices", "Motrice primaire (gyrus précentral) ; <b>aire de Broca</b> : commande des muscles de la parole"],
        ["Associatives", "Somesthésique, visuelle et auditive associatives ; <b>aire de Wernicke</b> : compréhension du langage lu ou entendu ; aire intégrative commune ; cortex préfrontal (personnalité, relations sociales) ; aire prémotrice (séquences de mouvements apprises) ; aire oculomotrice frontale (balayage des yeux)"]])
      + `<p>Latéralisation : l'hémisphère gauche est en général dominant pour le langage, le calcul et le raisonnement ; le droit pour la perception spatiale, la musique, la reconnaissance des visages et des émotions.</p>`,
    n: [["memo", "<b>B</b>roca = <b>B</b>ouche (parler) ; <b>W</b>ernicke = <b>W</b>hat ? (comprendre)."],
      ["corr", "Une fiche d'élève résume « cerveau gauche scientifique, droit artistique » : simplification ; retenir plutôt langage et calcul à gauche, espace, musique et visages à droite."]] }
] }
};

/* ------------------------------------------------------------ chiffres */
H.chiffres = [
  { ch: "organisation", q: "Masse du système nerveux", r: "2 kg, 3 % de la masse corporelle" },
  { ch: "organisation", q: "Neurones de l'encéphale", r: "Environ 100 milliards" },
  { ch: "organisation", q: "Neurones de la moelle épinière", r: "Environ 100 millions" },
  { ch: "organisation", q: "Neurones du système nerveux entérique", r: "Environ 100 millions" },
  { ch: "organisation", q: "Paires de nerfs crâniens", r: "12" },
  { ch: "organisation", q: "Paires de nerfs spinaux", r: "31 : 8 C, 12 T, 5 L, 5 S, 1 Co", m: "8 heures, 12 heures, 5 à 5, 1 sieste." },
  { ch: "cellules", q: "Gliocytes par rapport aux neurones", r: "5 à 50 fois plus nombreux", m: "La moitié du volume du SNC." },
  { ch: "cellules", q: "Types de gliocytes", r: "6 : 4 dans le SNC, 2 dans le SNP" },
  { ch: "cellules", q: "Diamètre des corps cellulaires", r: "De 5 à 135 µm" },
  { ch: "cellules", q: "Segment myélinisé par un neurolemmocyte", r: "Environ 1 mm, jusqu'à 100 couches" },
  { ch: "cellules", q: "Axones amyélinisés enveloppés par un neurolemmocyte", r: "Jusqu'à 20" },
  { ch: "signaux", q: "Potentiel de repos", r: "−70 mV (de −40 à −90 mV)" },
  { ch: "signaux", q: "Seuil d'excitation", r: "−55 mV" },
  { ch: "signaux", q: "Sommet du potentiel d'action", r: "+30 mV" },
  { ch: "signaux", q: "Post-hyperpolarisation", r: "−90 mV" },
  { ch: "signaux", q: "Durée d'un potentiel d'action", r: "Environ 1 ms" },
  { ch: "signaux", q: "Vitesse de l'influx nerveux", r: "De 0,5 à 130 m/s" },
  { ch: "signaux", q: "Période réfractaire absolue, gros axone", r: "0,4 ms : 1 000 PA par seconde" },
  { ch: "signaux", q: "Période réfractaire absolue, petit axone", r: "Jusqu'à 4 ms : 250 PA par seconde" },
  { ch: "signaux", q: "Fibres A", r: "5 à 20 µm, myélinisées, 12 à 130 m/s" },
  { ch: "signaux", q: "Fibres B", r: "2 à 3 µm, myélinisées, jusqu'à 15 m/s" },
  { ch: "signaux", q: "Fibres C", r: "0,5 à 1,5 µm, amyélinisées, 0,5 à 2 m/s" },
  { ch: "signaux", q: "Pompe Na⁺/K⁺", r: "3 Na⁺ sortent, 2 K⁺ entrent, avec de l'ATP" },
  { ch: "synapse", q: "Largeur de la fente synaptique", r: "20 à 50 nm" },
  { ch: "synapse", q: "Délai synaptique", r: "Environ 0,5 ms" },
  { ch: "synapse", q: "Synapses reçues par un neurone du SNC", r: "1 000 à 10 000" },
  { ch: "synapse", q: "Neurotransmetteurs connus", r: "Près d'une centaine" },
  { ch: "synapse", q: "Taille d'un neuropeptide", r: "3 à 40 acides aminés" },
  { ch: "synapse", q: "Synapses à GABA dans l'encéphale", r: "Environ un tiers" },
  { ch: "moelle", q: "Longueur et diamètre de la moelle", r: "42 à 45 cm, environ 2 cm" },
  { ch: "moelle", q: "Fin de la moelle chez l'adulte", r: "Bord supérieur de L2 (disque L1-L2)" },
  { ch: "moelle", q: "Fin de la moelle chez le nouveau-né", r: "L3 ou L4" },
  { ch: "moelle", q: "Fin de la dure-mère", r: "S2" },
  { ch: "moelle", q: "Renflement cervical", r: "C4 à T1 : membres supérieurs" },
  { ch: "moelle", q: "Renflement lombaire", r: "T9 à T12 : membres inférieurs" },
  { ch: "moelle", q: "Axones cortico-spinaux qui croisent dans le bulbe", r: "Environ 90 %" },
  { ch: "encephale", q: "Masse de l'encéphale", r: "Environ 1,3 kg" }
];
/* résumé du cours (onglet Résumé) : l'essentiel de chaque chapitre, repris des fiches (toute retouche se vérifie contre elles) */
H.essentiel = {
  organisation: ["Mission : percevoir, intégrer, commander le mouvement et le comportement, mémoriser ; maintenir l'homéostasie avec le système endocrinien.",
    "Trois fonctions : <b>sensitive</b> (afférente, vers le SNC), <b>intégrative</b>, <b>motrice</b> (efférente, vers les effecteurs).",
    "<b>SNC</b> = encéphale + moelle épinière ; <b>SNP</b> = 12 paires de nerfs crâniens, 31 paires de nerfs spinaux, ganglions, récepteurs.",
    "SNP : <b>somatique</b> (muscles squelettiques, volontaire), <b>autonome</b> (muscles lisses, cœur, glandes, involontaire), <b>entérique</b> (tube digestif)."],
  cellules: ["Neurone : corps cellulaire, <b>dendrites</b> (réception), <b>axone</b> unique (émission).",
    "Types structuraux : multipolaires (motoneurones), bipolaires (rétine, oreille interne, olfaction), unipolaires (ganglions spinaux).",
    "Gliocytes du SNC : astrocytes (BHE), oligodendrocytes (myéline de plusieurs axones), microglie (phagocytose), épendymocytes (LCR) ; du SNP : cellules de Schwann (myéline d'un segment), cellules satellites.",
    "Substance blanche = axones myélinisés ; substance grise = corps cellulaires, dendrites, axones amyélinisés. Moelle : SG au centre ; cerveau : cortex gris en surface.",
    "Neurones détruits : presque jamais remplacés ; réparation possible dans le SNP, quasi nulle dans le SNC."],
  signaux: ["Deux signaux : <b>potentiel gradué</b> (court trajet, amplitude variable) et <b>potentiel d'action</b> (longue distance, tout ou rien).",
    "Canaux : de fuite, voltage-dépendants (PA), ligand-dépendants et mécanosensibles (potentiels gradués).",
    "Potentiel de repos ≈ <b>−70 mV</b> : séparation de charges au contact de la membrane ; Na⁺ dehors, K⁺ dedans.",
    "PA : seuil ≈ −55 mV, dépolarisation par entrée de Na⁺, repolarisation par sortie de K⁺, période réfractaire.",
    "Conduction saltatoire (fibres myélinisées, de nœud en nœud) plus rapide que continue ; vitesse croissante avec le diamètre : fibres A > B > C. Intensité codée par la fréquence des PA."],
  synapse: ["Synapse électrique (jonctions communicantes, rapide) ou chimique (neurotransmetteur, sens unique).",
    "Synapse chimique : PA → entrée de Ca²⁺ → exocytose → fixation sur les récepteurs postsynaptiques → <b>PPSE</b> ou <b>PPSI</b>.",
    "Élimination du neurotransmetteur : diffusion, dégradation enzymatique, recapture.",
    "Sommation <b>spatiale</b> (plusieurs synapses) et <b>temporelle</b> (stimulations rapprochées).",
    "Neurotransmetteurs : acétylcholine, acides aminés (glutamate, GABA, glycine), catécholamines (adrénaline, noradrénaline, dopamine), sérotonine ; neuropeptides (substance P, enképhalines)."],
  moelle: ["Deux rôles : conduction (faisceaux sensitifs et moteurs) et centre d'intégration des réflexes.",
    "Protections : vertèbres, méninges (dure-mère, arachnoïde, pie-mère), LCR dans l'espace sous-arachnoïdien.",
    "LCR : protection mécanique, protection chimique, circulation des nutriments et déchets.",
    "31 paires de nerfs spinaux (8 C, 12 T, 5 L, 5 S, 1 Co) ; fin de la moelle en L1-L2. Racine dorsale sensitive (ganglion spinal), ventrale motrice.",
    "Voies motrices directes (volontaires) et indirectes (automatiques)."],
  reflexes: ["Réflexe : réponse <b>rapide, automatique, involontaire</b> à un stimulus.",
    "Arc réflexe : <b>récepteur, neurone sensitif, centre d'intégration, neurone moteur, effecteur</b>.",
    "Myotatique (étirement) : fuseaux neuromusculaires, arc <b>monosynaptique</b>, contraction du muscle étiré, même côté.",
    "Tendineux (myotatique inverse) : organes tendineux de Golgi, relâchement du muscle trop tendu.",
    "Retrait (flexion, polysynaptique) et extension croisée (côté opposé)."],
  encephale: ["Barrière hémato-encéphalique (astrocytes, capillaires étanches) : laisse passer les liposolubles, le glucose par transporteur.",
    "Tronc cérébral (bulbe, pont, mésencéphale) : centres vitaux, passage des voies.",
    "Cervelet : coordination du mouvement, équilibre, posture.",
    "Thalamus (relais sensitif), hypothalamus (homéostasie, SNA, hypophyse), système limbique (émotions, mémoire).",
    "Aires : motrice primaire (gyrus précentral), somesthésique (postcentral), <b>Broca</b> (expression), <b>Wernicke</b> (compréhension)."]
};
})();
