/* Anatomie du SNC (P1, M. Tibessart) : fiches. Un chapitre = des blocs { id, t: titre, h: texte (HTML), s: planches de
   schemas.js, n: notes, an: annales liées (annales.js) }. Notes : [type, texte], type = memo (mnémotechnique), piege,
   verif (à vérifier : écart entre le cours, les notes et les manuels), corr (corrigé : erreur des notes ou du cours), hors
   (hors cours). Sources : cours 1 (anatomie générale), cours 2 (télencéphale), cours 3 (diencéphale et ganglions de la base),
   schémas d'entraînement et sujets corrigés. La version du cours reste celle à restituer à l'examen.
   Les id ne changent jamais (progression). H.chiffres : valeurs à connaître { ch, q, r, m? }.
   H.marques : passages tombés en annale [bloc, texte repéré, annale] ; « liste: » = toute la liste qui contient le texte. */
(function () {
"use strict";
const H = window.ANATSNC;
if (!H) return;
const tab = (tetes, lignes, c) => `<div class="tdefil"><table class="stack${tetes.length === 2 ? " t2" : ""}${c ? " " + c : ""}"><thead><tr>${tetes.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x, i) => `<td data-l="${tetes[i]}"><span>${x}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const ul = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const ol = (l) => `<ol class="etapes">${l.map((x) => `<li>${x}</li>`).join("")}</ol>`;
const flux = (l) => `<ol class="fluxh">${l.map(([a, b]) => `<li><b>${a}</b>${b ? `<span>${b}</span>` : ""}</li>`).join("")}</ol>`;

H.fiches = {
/* ============================================================== organisation */
bases: { resume: "Les deux découpages du système nerveux, ses tissus (substance grise et blanche) et ses cellules : neurones et névroglie.", blocs: [
  { id: "org-divisions", t: "Deux façons de diviser le système nerveux",
    h: tab(["Découpage", "Parties"], [
        ["<b>Fonctionnel</b>", "SN de la <b>vie de relation</b> : échanges avec le monde extérieur.<br>SN <b>végétatif</b> ou <b>autonome</b> : fonctions vitales (cœur, respiration, digestion), échappe en partie à la volonté, maintient la constance du milieu intérieur = <b>homéostasie</b>."],
        ["<b>Anatomique</b>", "<b>SNC</b> (névraxe, axe cérébro-spinal) : tout ce qui est contenu dans le crâne et le canal vertébral.<br><b>SNP</b> : nerfs crâniens et rachidiens, ganglions spinaux, plexus ; il relie le SNC aux récepteurs et aux effecteurs."]])
      + `<p>Le <b>SNC</b> comprend le <b>cerveau</b>, le <b>tronc cérébral</b> (TC), le <b>cervelet</b> et la <b>moelle épinière</b> (ME). <b>Encéphale</b> = cerveau + tronc cérébral + cervelet (la partie du SNC contenue dans le crâne).</p>`,
    n: [["corr", "Les notes écrivent « encéphale = cerveau » : l'encéphale comprend aussi le tronc cérébral et le cervelet."],
      ["corr", "Les notes écrivent « épinière = colonne vertébrale = rachis » : la moelle épinière est un organe nerveux <b>contenu dans</b> le canal vertébral, pas la colonne elle-même."],
      ["memo", "Névraxe = l'<b>axe</b> des nerfs (SNC), pas les nerfs eux-mêmes (SNP)."]] },
  { id: "org-nerfs", t: "Nerfs crâniens et rachidiens",
    h: ul(["<b>12 paires de nerfs crâniens</b> : 10 naissent du tronc cérébral, 2 du cerveau lui-même, l'<b>olfactif (I)</b> et l'<b>optique (II)</b>.",
      "<b>31 paires de nerfs rachidiens</b> (spinaux) : <b>8 cervicales</b> (C1-C8), <b>12 thoraciques</b>, <b>5 lombaires</b>, <b>5 sacrées</b>, <b>1 coccygienne</b>.",
      "7 vertèbres cervicales pour 8 nerfs cervicaux : <b>C1 sort entre l'occiput et l'atlas</b>, C8 entre C7 et T1.",
      "Sous la charnière C7-T1, le nerf porte le numéro de la vertèbre <b>sus-jacente</b> : T5 sort entre T5 et T6.",
      "Le nerf rachidien naît de la réunion de la <b>racine dorsale</b> (sensitive, porte le <b>ganglion spinal</b>) et de la <b>racine ventrale</b> (motrice) : nerf <b>mixte</b>."])
      + tab(["Nerf", "Information"], [["Sensitif, sensoriel", "<b>Afférent</b> : de la périphérie vers le SNC"], ["Moteur", "<b>Efférent</b> : du SNC vers les muscles"], ["Mixte", "Les deux (et parfois des messages végétatifs)"]]),
    n: [["corr", "Le cours écrit deux fois « vertèbre sus-jacente ». Au-dessus de C7-T1, la racine porte le numéro de la vertèbre <b>sous-jacente</b> (C1 sort au-dessus de l'atlas, C6 entre C5 et C6) ; en dessous, celui de la vertèbre <b>sus-jacente</b>."],
      ["verif", "Les notes comptent « 1 ou 2 » vertèbres coccygiennes ; les manuels décrivent un coccyx de 3 à 5 vertèbres soudées (4 le plus souvent). Une seule paire de nerfs coccygiens dans tous les cas."],
      ["memo", "Rachis : 7 C, 12 T, 5 L, 5 S. Nerfs : 8, 12, 5, 5, 1 = 31."]] },
  { id: "org-substances", t: "Substance grise, substance blanche",
    h: tab(["Tissu", "Constitution", "Place"], [
        ["<b>Substance grise</b> (SG)", "Corps cellulaires des neurones et dendrites (pôle récepteur)", "Cerveau et cervelet : en <b>surface</b> (cortex) et en <b>noyaux</b> profonds. Moelle : au <b>centre</b>, en H."],
        ["<b>Substance blanche</b> (SB)", "Prolongements des neurones : les <b>axones</b>, myélinisés ou non", "Cerveau : en profondeur. Moelle : en <b>périphérie</b>, en cordons."],
        ["<b>Substance réticulée</b>", "Mélange de SB et de SG (formation réticulaire)", "Très peu répandue dans le névraxe (tronc cérébral)."]])
      + ul(["La <b>myéline</b> est une substance isolante qui entoure certains axones et accélère la transmission du message.",
        "Un <b>ganglion</b> est un amas de corps cellulaires (SG) : dans le SNC (ganglions de la base) ou sur le trajet d'un nerf (ganglion rachidien)."]),
    n: [["piege", "Disposition <b>inversée</b> : cortex gris en surface dans le cerveau, substance grise centrale dans la moelle."]] },
  { id: "org-moelle", t: "Moelle épinière en coupe", s: ["moelle"],
    h: ul(["Substance grise centrale en <b>H</b> : <b>cornes postérieures</b> (sensitives), <b>cornes antérieures</b> (motrices), parfois des <b>cornes latérales</b>.",
      "Substance blanche en <b>cordons</b> : antérieur, latéral, postérieur de chaque côté (6 cornes et 6 cordons).",
      "Au centre : le <b>canal central</b> (de l'épendyme), dans la commissure grise.",
      "En avant la <b>fissure médiane antérieure</b>, en arrière le <b>sillon médian postérieur</b>."]) },
  { id: "org-neurone", t: "Le neurone", s: ["neurone"], an: ["s2q5"],
    h: `<p>Cellule <b>polarisée</b>, acteur de l'information électrique. De haut en bas :</p>`
      + flux([["Dendrites", "réception"], ["Corps cellulaire", "avec le noyau"], ["Axone", "conduction du PA"], ["Synapse", "neurotransmetteurs"]])
      + ul(["Trois types : <b>multipolaires</b> (les plus nombreux), bipolaires, unipolaires.",
        "Le long d'un axone myélinisé, la myéline forme des segments séparés par les <b>nœuds de Ranvier</b> : conduction <b>saltatoire</b>, plus rapide que la conduction continue des axones non myélinisés.",
        "Neurone très fragile : tout ce qui l'entoure le protège. <b>Plasticité neuronale</b> : capacité à créer de nouvelles connexions."]) },
  { id: "org-glie", t: "Cellules gliales", s: ["glie"],
    h: tab(["Cellule", "Place", "Rôle"], [
        ["<b>Oligodendrocyte</b>", "SNC (macroglie)", "Myéline du SNC ; homologue de la cellule de Schwann"],
        ["<b>Astrocyte</b>", "SNC (macroglie)", "Barrière hémato-encéphalique : ne laisse passer vers le neurone que ce qui est nécessaire (zone tampon)"],
        ["<b>Épendymocyte</b>", "SNC (macroglie)", "Cellule épithéliale à l'interface entre le SN et le LCR"],
        ["<b>Microglie</b>", "SNC", "Phagocytose : élimine les cellules mortes"],
        ["<b>Cellule de Schwann</b>", "SNP", "S'enroule autour des gros axones : gaine de myéline du SNP"]])
      + `<p>Dans le SNC : <b>3 types de macroglie</b> (oligodendrocytes, astrocytes, épendymocytes) et <b>1 microglie</b>. Rôle général : soutien et protection des neurones.</p>`,
    n: [["verif", "Le cours donne 9 cellules gliales pour 1 neurone dans le SNC ; une note d'élève écrit « 1 pour 1 », proche des estimations récentes. Réponse attendue : celle du cours."],
      ["piege", "Schwann = SNP. Au QCM « cellules macrogliales du SNC », seuls les astrocytes et les oligodendrocytes (et les épendymocytes) sont justes."]] }]},

/* ============================================================== embryologie */
embryo: { resume: "Trois feuillets, la neurulation, les somites, puis les vésicules : la clé de tous les noms en -⁠encéphale.", blocs: [
  { id: "emb-feuillets", t: "Trois feuillets",
    h: tab(["Feuillet", "Origine de"], [
        ["<b>Ectoderme</b>", "Peau (ectoderme de surface) et <b>système nerveux</b> (neuroectoderme)"],
        ["<b>Mésoderme</b>", "Os, muscles, tissu conjonctif, dérivés génito-urinaires"],
        ["<b>Endoderme</b>", "Épithélium digestif et respiratoire"]]),
    n: [["memo", "Peau et système nerveux ont la même origine : leurs pathologies sont souvent couplées."]] },
  { id: "emb-neurulation", t: "Neurulation",
    h: flux([["Plaque neurale", "16e jour"], ["Gouttière neurale", "au-dessus de la notochorde"], ["Tube neural", "fin de la 3e semaine"]])
      + ul(["Le tube se forme par <b>fermeture dorsale</b> des deux lèvres de la gouttière, puis se sépare de l'ectoderme de surface.",
        "Fermeture des <b>neuropores</b> : antérieur au <b>24e jour</b>, postérieur au <b>27e jour</b>.",
        "Des cellules du toit du tube migrent latéralement : les <b>crêtes neurales</b>, à l'origine de nombreux dérivés."]) },
  { id: "emb-somites", t: "Somites",
    h: `<p>Segments du mésoderme para-axial, de part et d'autre du tube neural, du rhombencéphale à la fin de la moelle. Chaque segment est innervé par une paire de nerfs. Un somite donne :</p>`
      + tab(["Partie", "Origine de"], [["<b>Dermatome</b>", "Derme (l'épiderme vient de l'ectoderme)"], ["<b>Myotome</b>", "Muscles squelettiques"], ["<b>Sclérotome</b>", "Tissu conjonctif et osseux"], ["<b>Angiotome</b>", "Artères et veines"], ["<b>Viscérotome</b>", "Organes"]]) },
  { id: "emb-vesicules", t: "Des 3 aux 5 vésicules",
    h: `<p>Fin de la <b>4e semaine</b> : l'extrémité crâniale du tube neural forme 3 vésicules, puis 5.</p>`
      + tab(["3 vésicules", "5 vésicules", "Donne"], [
        ["<b>Prosencéphale</b>", "Télencéphale", "Hémisphères cérébraux"],
        ["", "Diencéphale", "Thalamus, épithalamus, hypothalamus (partie médiane et profonde du cerveau)"],
        ["<b>Mésencéphale</b>", "Mésencéphale (ne se divise pas)", "Pédoncules cérébraux : étage supérieur du TC"],
        ["<b>Rhombencéphale</b>", "Métencéphale", "Pont (protubérance annulaire) et cervelet : étage moyen"],
        ["", "Myélencéphale", "Bulbe rachidien (moelle allongée)"]]),
    n: [["memo", "Pro-Més-Rhombe, puis Télé-Dien / Més / Mét-Myél : « Mét » = pont et cervelet, « Myél » = bulbe, juste au-dessus de la moelle (myélos)."]] },
  { id: "emb-moelle", t: "Croissance de la moelle et queue de cheval",
    h: ul(["Chez le fœtus, la moelle a la longueur du rachis : le cône terminal est en regard de la 1re vertèbre coccygienne.",
      "La colonne grandit plus vite que la moelle : chez l'adulte, le <b>cône terminal</b> est en regard du <b>disque L1-L2</b>.",
      "Au niveau cervical, les trous de conjugaison sont à la hauteur des segments médullaires ; plus bas, de plus en plus décalés.",
      "Les racines se verticalisent et forment sous le cône la <b>queue de cheval</b> : <b>croissance différentielle</b>."]) }]},

/* ============================================================== crâne, méninges, moelle */
enveloppes: { resume: "Os du crâne, méninges et terminaison de la moelle : les enveloppes qui protègent le SNC.", blocs: [
  { id: "env-voute", t: "Voûte du crâne",
    h: `<p>Os plats réunis par des <b>sutures</b>. D'avant en arrière :</p>`
      + tab(["Os", "Particularités"], [
        ["<b>Frontal</b>", "Impair par fusion de la suture métopique ; sa portion horizontale appartient à la base"],
        ["<b>Pariétaux</b>", "Pairs, <b>exclusivement</b> à la voûte ; réunis par la <b>suture sagittale</b>, séparés du frontal par la <b>suture coronale</b> et de l'occipital par la <b>suture lambdoïde</b>"],
        ["<b>Sphénoïde</b>", "Seulement ses grandes ailes"],
        ["<b>Temporal</b>", "Rocher, partie mastoïdienne et écaille ; seule l'<b>écaille</b> participe à la voûte"],
        ["<b>Occipital</b>", "Impair et postérieur"]]),
    n: [["verif", "Le cours donne « suture coronale = suture bregmatique » : le <b>bregma</b> est le point de rencontre des sutures coronale et sagittale."]] },
  { id: "env-base", t: "Base du crâne", an: ["cq3"],
    h: tab(["Étage", "Os"], [
        ["<b>Antérieur</b>", "Frontal (portion horizontale), ethmoïde (masses latérales, lame criblée)"],
        ["<b>Moyen</b>", "Sphénoïde (corps)"],
        ["<b>Postérieur</b>", "Occipital (processus basilaire) avec le <b>foramen magnum</b> : passage du bulbe à la moelle épinière"]]),
    n: [["verif", "La liste du cours ne cite pas le temporal, mais le QCM corrigé en cours le compte dans la base (par son rocher) : frontal, occipital, temporal, sphénoïde."]] },
  { id: "env-meninges", t: "Méninges", s: ["meninges"], an: ["s2q8", "cq4"],
    h: `<p>Protection du SNC : enveloppes <b>osseuses</b> (crâne, vertèbres) puis <b>méninges</b>, dans le crâne comme dans le canal vertébral, selon un gradient : l'os le plus résistant en dehors, la pie-mère la plus fine en dedans.</p>`
      + tab(["De dehors en dedans", "Description"], [
        ["<b>Dure-mère</b>", "La plus externe, résistante ; forme des replis : <b>faux du cerveau</b> (entre les hémisphères), <b>tente du cervelet</b> (entre cerveau et cervelet), faux du cervelet. Sac dural terminé en <b>S2</b>, prolongé jusqu'au coccyx"],
        ["<b>Arachnoïde</b>", "En toile d'araignée"],
        ["Espace sous-arachnoïdien", "Contient le <b>LCR</b> (liquide cérébro-spinal), qui protège et nourrit"],
        ["<b>Pie-mère</b>", "La plus interne, au contact du tissu nerveux ; se prolonge par le <b>filum terminale</b>"]])
      + `<p>Rôles : stabilité, cloisonnement, soutien.</p>`,
    n: [["memo", "« <b>DAP</b> » de dehors en dedans : Dure, Arachnoïde, Pie (la pie colle au cerveau)."],
      ["piege", "Le LCR circule dans l'espace <b>sous-arachnoïdien</b>, pas dans l'espace épidural (graisse et veines)."]] },
  { id: "env-fin-moelle", t: "Terminaison de la moelle", an: ["s2q6"],
    h: ul(["La moelle fait suite au <b>bulbe</b> (myélencéphale) au niveau du foramen magnum.",
      "Le <b>cône médullaire</b> (terminal) est en regard du <b>disque L1-L2</b>.",
      "Il se poursuit par le <b>filum terminale</b> (pie-mère), qui s'arrête en <b>S2</b> et se continue par le <b>ligament coccygien</b> jusqu'au coccyx.",
      "Sous le cône : la <b>queue de cheval</b> (racines nerveuses)."]),
    n: [["piege", "S2 = fin du sac dural et du filum terminale, pas de la moelle (L1-L2)."]] }]},

/* ============================================================== cerveau : faces et sillons */
cerveau: { resume: "Hiérarchie des trois cerveaux, mensurations, trois faces et grands sillons : la carte de surface.", blocs: [
  { id: "cer-hierarchie", t: "Trois niveaux d'évolution",
    h: tab(["Niveau", "Espèces", "Cerveau"], [
        ["<b>Archencéphale</b>", "Poissons, amphibiens", "Instinctif et réflexe : fréquence cardiaque, respiration, température ; mémoire à court terme"],
        ["<b>Paléencéphale</b>", "Reptiles, oiseaux", "Impulsif et automatique : rhinencéphale, partie essentielle du système limbique (émotions, mémoire, motivation)"],
        ["<b>Néencéphale</b>", "Mammifères, surtout l'Homme", "Conscient et rationnel : cortex moteur, sensitif et associatif ; conscience, langage, pensée abstraite"]])
      + `<p>Les centres sous-corticaux dépendent du cortex mais gardent une autonomie relative pour les fonctions automatiques. Le noyau amygdalien commande l'agressivité, la protection et la défense du territoire.</p>`,
    n: [["verif", "Le cours situe « le cerveau limbique dans le diencéphale » : ses éléments (gyrus cingulaire, hippocampe…) sont surtout télencéphaliques, à la face médiale de l'hémisphère."],
      ["verif", "Modèle des « trois cerveaux » : demandé au cours, mais abandonné par les neurosciences. Émotions et raisonnement dépendent l'un de l'autre et mobilisent des réseaux communs, et non trois étages superposés (<a href=\"https://doi.org/10.3389/fpsyt.2022.802606\" target=\"_blank\" rel=\"noopener\">Steffen et coll., 2022</a>)."]] },
  { id: "cer-generalites", t: "Situation et mensurations", s: ["sagittal", "cours-sagittal"], an: ["s2q1"],
    h: ul(["Le cerveau repose sur les fosses cérébrales <b>antérieure et moyenne</b> et sur la <b>tente du cervelet</b>.",
      "Deux hémisphères séparés par la <b>scissure interhémisphérique</b>, unis par le <b>corps calleux</b> (substance blanche).",
      "<b>16 cm</b> de long, <b>14</b> de large, <b>12</b> de haut ; environ <b>1,5 kg</b>.",
      "Il comprend le <b>diencéphale</b> (cerveau intermédiaire : thalamus, noyaux profonds) et le <b>télencéphale</b> (hémisphères, cortex cérébral)."]),
    n: [["verif", "Le cours 2 écrit que le diencéphale « présente les noyaux gris de la base » ; le cours 3 classe les ganglions de la base parmi les noyaux sous-corticaux du <b>télencéphale</b> (thalamus excepté)."]] },
  { id: "cer-faces", t: "Trois faces", s: ["cours-mediale"],
    h: tab(["Face", "Description"], [
        ["<b>Latérale</b> (externe)", "Répond à la voûte du crâne"],
        ["<b>Interne</b> (médiale)", "Séparée par le corps calleux : au-dessus, la fente interhémisphérique et la <b>faux du cerveau</b> ; en dessous, le <b>diencéphale</b>"],
        ["<b>Basale</b> (inférieure)", "Face orbitaire du lobe frontal, lobe temporal, face inférieure du lobe occipital"]]) },
  { id: "cer-sillons", t: "Sillons et scissures", s: ["lobes"], an: ["s2q7", "cq6"],
    h: tab(["Face", "Sillons"], [
        ["<b>Latérale</b>", "<b>Sillon central</b> (scissure de Rolando), <b>sillon latéral</b> (scissure de Sylvius), <b>sillon pariéto-occipital</b>, sillon temporo-occipital"],
        ["<b>Interne</b>", "<b>Sillon cingulaire</b> (suit le corps calleux), <b>sillon calcarin</b> (lobe occipital), sillon central et pariéto-occipital qui débordent"]])
      + ul(["Les <b>lobes</b> sont délimités par les sillons primaires, les <b>gyri</b> par les sillons secondaires.",
        "Le sillon latéral creuse la <b>fosse latérale</b>, dont les parois recouvrent l'<b>insula</b>.",
        "Le <b>gyrus cingulaire</b> est entre le sillon cingulaire et le corps calleux."]),
    n: [["piege", "Rolando = central (frontal / pariétal) ; Sylvius = latéral (temporal en dessous). Calcarin et cingulaire : face interne seulement."],
      ["memo", "« Rolando Range le Pariétal derrière » ; « Sylvius Sépare le temporal »."]] },
  { id: "cer-cortex", t: "Cortex cérébral", an: ["cq5"],
    h: ul(["Substance grise à la <b>périphérie</b> du cerveau, plissée en <b>gyri</b>, recouverte de pie-mère.",
      "Organisation en <b>colonnes verticales</b>.",
      "Corps cellulaires surtout ; les axones myélinisés forment la substance blanche en dessous."]) }]},

/* ============================================================== lobes */
lobes: { resume: "Six lobes, leurs limites, leurs gyri et leurs aires primaires : ce qui tombe le plus en QCM.", blocs: [
  { id: "lob-liste", t: "Six lobes", s: ["lobes"], an: ["s1q6", "cq8"],
    h: tab(["Lobe", "Limites, situation"], [
        ["<b>Frontal</b>", "En avant du sillon central, au-dessus du sillon latéral ; le plus grand (1/3 de l'hémisphère)"],
        ["<b>Pariétal</b>", "En arrière du sillon central jusqu'au sillon pariéto-occipital (et sa ligne de prolongement jusqu'à la scissure latérale)"],
        ["<b>Temporal</b>", "Sous la scissure latérale, en avant des lobes pariétal et occipital"],
        ["<b>Occipital</b>", "En arrière du sillon pariéto-occipital (ligne jusqu'à l'incisure pré-occipitale)"],
        ["<b>Insulaire</b>", "Au fond de la scissure latérale, visible seulement en écartant ses berges"],
        ["<b>Limbique</b>", "Face médiale uniquement ; concept fonctionnel (système limbique)"]]),
    n: [["piege", "Limbique ≠ insulaire. Le frontal est limité en arrière par le sillon <b>central</b>, pas par la calcarine ; le temporal est limité en <b>haut</b> par la scissure latérale."]] },
  { id: "lob-frontal", t: "Lobe frontal",
    h: ul(["Face latérale : <b>F1, F2, F3</b> (gyri frontaux supérieur, moyen, inférieur) séparés par les sillons frontaux supérieur et inférieur ; en arrière, le <b>gyrus précentral</b> devant le sillon central.",
      "<b>F3</b> : pars orbitalis, <b>pars triangularis</b>, <b>pars opercularis</b>.",
      "Gyrus précentral = <b>aire motrice primaire (M1)</b> : mouvement volontaire de l'hémicorps controlatéral, représenté par l'<b>homonculus de Penfield</b> (grande place pour la main et la face).",
      "<b>Aire de Broca</b> : pars triangularis et opercularis de l'hémisphère dominant (gauche chez le droitier) ; articulation de la parole.",
      "Face inférieure (orbitaire) : sillon olfactif, <b>bulbe olfactif</b> à l'origine du nerf I.",
      "Fonctions : coordination motrice volontaire, articulation du langage, mémoire, décision, créativité, raisonnement, vie en société."]),
    n: [["piege", "<b>Aphasie de Broca</b> : compréhension conservée, patient conscient de ses troubles, manque du mot jusqu'au mutisme (souvent avec hémiplégie droite). <b>Wernicke</b> : trouble de la compréhension."],
      ["verif", "Le cours décrit le sillon olfactif « en forme de H » ; les manuels décrivent un sillon olfactif rectiligne et des sillons orbitaires en H."],
      ["verif", "Aire motrice dite « secondaire » dans le cours : aire motrice <b>supplémentaire</b> (AMS) dans les manuels."]] },
  { id: "lob-parietal", t: "Lobe pariétal",
    h: ul(["En arrière du sillon central ; le <b>gyrus postcentral</b> = <b>aire somesthésique primaire (S1)</b> : sensibilité tactile et kinesthésique de l'hémicorps controlatéral.",
      "Le <b>sillon interpariétal</b> sépare <b>P1</b> (pariétal supérieur) et <b>P2</b> (pariétal inférieur : gyrus supramarginal et angulaire, zone associative multisensorielle).",
      "Face interne : du sillon central au sillon pariéto-occipital, limité en bas par le sillon cingulaire (précunéus).",
      "<b>G1</b> (aire gustative primaire) : lobe pariétal selon le cours.",
      "Fonctions : cortex associatif hétéromodal (vision, toucher, audition), proprioception, orientation dans l'espace, mathématiques, compréhension du langage."]),
    n: [["memo", "Frontal = moteur, pariétal = sensitif : M1 devant le sillon central, S1 derrière."],
      ["verif", "Aire gustative : pariétale selon le cours (pied du gyrus postcentral) ; les manuels y associent l'insula et l'opercule."]] },
  { id: "lob-occipital", t: "Lobe occipital",
    h: ul(["Face latérale : du sillon pariéto-occipital à l'incisure pré-occipitale (ligne fictive) ; sillons occipitaux supérieur et inférieur.",
      "Face interne : divisée par la <b>scissure calcarine</b> ; gyri <b>O4</b> (fusiforme), <b>O5</b> (lingual), <b>O6</b> (cunéus).",
      "<b>Aire visuelle primaire (V1)</b> sur les berges de la calcarine : moitié <b>controlatérale</b> du champ visuel (rétine temporale homolatérale + rétine nasale controlatérale, les fibres nasales croisant au chiasma).",
      "Fonctions : interpréter la vision, souvenirs visuels, intégration avec les informations spatiales du lobe pariétal."]),
    n: [["piege", "Lésion de V1 droite : perte du champ visuel <b>gauche</b> des deux yeux (pas de l'œil droit)."]] },
  { id: "lob-temporal", t: "Lobe temporal",
    h: ul(["Sous la scissure latérale ; face latérale : <b>T1, T2, T3</b> (gyri temporaux supérieur, moyen, inférieur) séparés par les sillons temporaux supérieur et inférieur.",
      "Bord supérieur de T1 : <b>aire auditive primaire (A1)</b>.",
      "<b>Aire de Wernicke</b> : prolongement de T1 et du gyrus supramarginal ; compréhension du langage.",
      "Face interne et inférieure : T4, <b>T5 = gyrus parahippocampique</b> ; la partie antérieure de T5 est l'<b>aire olfactive primaire (O1)</b>, près de l'hippocampe."]),
    n: [["piege", "Ici <b>O1 = aire olfactive</b>, dans le lobe temporal : rien à voir avec un gyrus occipital."]] },
  { id: "lob-insula", t: "Lobe de l'insula",
    h: ul(["Petit lobe au fond de la scissure latérale, en triangle à base interne.", "Divisé en deux segments par le sillon central de l'insula.", "Fonction encore mal définie selon le cours."]) },
  { id: "lob-limbique", t: "Système limbique", s: ["cours-mediale-2"], an: ["s2q3"],
    h: `<p>Pas un lobe individualisé mais un <b>concept fonctionnel</b> reliant noyaux et aires corticales, à la face interne.</p>`
      + tab(["Partie", "Éléments"], [
        ["<b>Gyrus limbique</b> (anneau autour du corps calleux)", "Gyrus <b>subcalleux</b>, gyrus <b>cingulaire</b>, partie antéro-interne du gyrus <b>parahippocampique</b> (T5)"],
        ["<b>Gyrus intra-limbique</b> (en dedans)", "<b>Hippocampe</b> et <b>fornix</b>"]])
      + `<p>Connexions directes avec le bulbe olfactif et le thalamus. Fonctions : désir, motivation, comportements dirigés vers un but, mémoire, peur, agressivité.</p>`,
    n: [["verif", "La diapositive décrit le fornix comme une intercommunication entre tubercules mamillaires et noyaux amygdaliens ; le cours 3 et les manuels : de l'<b>hippocampe</b> vers le <b>tubercule mamillaire</b>."],
      ["memo", "Autour du corps calleux : sous lui (subcalleux), au-dessus (cingulaire), en bas (parahippocampique) ; au-dedans : hippocampe, relié par le fornix."]] },
  { id: "lob-aires", t: "Aires primaires : au total", an: ["cq7"],
    h: tab(["Aire", "Place"], [
        ["<b>M1</b> motrice", "Gyrus précentral, lobe frontal"], ["<b>S1</b> somesthésique", "Gyrus postcentral, lobe pariétal"],
        ["<b>V1</b> visuelle", "Berges de la scissure calcarine, face interne du lobe occipital"], ["<b>A1</b> auditive", "Bord supérieur de T1, lobe temporal"],
        ["<b>O1</b> olfactive", "Face inféro-interne, gyrus parahippocampique, lobe temporal"], ["<b>G1</b> gustative", "Lobe pariétal"]]),
    n: [["memo", "Devant / derrière Rolando : Moteur puis Sensitif ; la Vue au fond (occipital) ; l'Audition et l'Odorat sur les tempes."]] }]},

/* ============================================================== diencéphale */
diencephale: { resume: "Thalamus, hypothalamus et leurs voisins autour du V3 : rapports, fonctions, hormones.", blocs: [
  { id: "dic-generalites", t: "Le diencéphale", s: ["sagittal"],
    h: ul(["Portion de l'encéphale qui unit le <b>tronc cérébral</b> au <b>télencéphale</b> ; décrit sous le corps calleux.",
      "Séparé en deux moitiés symétriques par le <b>V3</b>.",
      "Comprend : <b>thalamus</b>, <b>épithalamus</b> (épiphyse), <b>hypothalamus</b>, <b>subthalamus</b>, <b>métathalamus</b> (corps géniculés).",
      "Et aussi : V3, commissures antérieure et postérieure, colonnes du fornix, chiasma et bandelettes optiques, tubercules mamillaires, tige pituitaire, hypophyse."]) },
  { id: "dic-thalamus", t: "Thalamus", s: ["coupe-h"], an: ["s1q3"],
    h: ul(["Noyau <b>pair</b>, ovoïde à grosse extrémité postérieure (<b>pulvinar</b>) ; 4 cm de long, 2 de large, 2,5 de haut.",
      "Les deux thalamus forment un angle de <b>60°</b> ouvert en arrière : pôles antérieurs plus proches.",
      "Face dorsale : plancher du <b>ventricule latéral</b>. Face ventrale : hypothalamus, subthalamus, mésencéphale.",
      "Face médiale : paroi du <b>V3</b>, avec l'<b>adhérence interthalamique</b> (80 % des cas, sans fibres nerveuses).",
      "Face latérale : limite médiale du <b>bras postérieur de la capsule interne</b>.",
      "Grand carrefour de substance grise, centre de triage fait de plusieurs noyaux : relais des voies <b>sensitivo-sensorielles</b>, <b>motrices extra-pyramidales</b> et des <b>systèmes associatifs</b> ; se projette sur tout le cortex."]),
    n: [["piege", "Le thalamus est en <b>dehors</b> du V3 et en <b>dedans</b> de la capsule interne et du noyau lenticulaire. La voie pyramidale ne fait pas relais dans le thalamus."],
      ["piege", "Noyau <b>centro-médian</b> (de Luys) = noyau du thalamus ; <b>corps de Luys</b> = noyau sous-thalamique."]] },
  { id: "dic-epi-meta", t: "Épithalamus et métathalamus",
    h: tab(["Structure", "Description"], [
        ["<b>Épithalamus</b>", "Corps pinéal (<b>épiphyse</b>), attaché en arrière au toit du V3 ; les pinéalocytes sécrètent la <b>mélatonine</b> la nuit : rythmes biologiques, alternance jour et nuit"],
        ["<b>Métathalamus</b>", "Sous le pulvinar : <b>corps géniculé latéral</b> (voies optiques) et <b>corps géniculé médial</b> (voies auditives)"]]),
    n: [["memo", "Géniculé <b>L</b>atéral = <b>L</b>umière, géniculé <b>M</b>édial = <b>M</b>usique."]] },
  { id: "dic-hypothalamus", t: "Hypothalamus et hypophyse", an: ["s2q1"],
    h: ul(["Contrôle le <b>SNA</b> et l'<b>homéostasie</b> : température, alimentation, sommeil et veille ; rythme circadien (afférences rétiniennes) ; mémoire, motivations.",
      "Trois groupes de noyaux : <b>supra-optiques</b> (antérieurs), médians, postérieurs (<b>tubercules mamillaires</b>).",
      "Connexions : en haut le lobe limbique et les aires préfrontales ; en bas les noyaux végétatifs de la substance réticulée (équilibre ortho et parasympathique).",
      "Relié à l'<b>hypophyse</b> par la <b>tige pituitaire</b> ; l'hypophyse est logée dans la selle turcique."])
      + tab(["Lobe de l'hypophyse", "Hormones"], [
        ["<b>Antérieur</b> (adénohypophyse)", "GH, TSH, ACTH, FSH, LH, prolactine (et MSH, endorphines du lobe intermédiaire) ; régulées par des peptides hypothalamiques via le système porte"],
        ["<b>Postérieur</b> (neurohypophyse)", "<b>ADH</b> (vasopressine) et <b>ocytocine</b> (utérus, éjection du lait, attachement mère-enfant)"]]),
    n: [["corr", "Le cours écrit que la neurohypophyse est « responsable de la synthèse » de l'ADH et de l'ocytocine : elle les <b>stocke et les libère</b> ; elles sont synthétisées par les noyaux supra-optique et paraventriculaire de l'hypothalamus."]] },
  { id: "dic-subthalamus", t: "Subthalamus", s: ["mesencephale"],
    h: ul(["Zone de transition entre thalamus, hypothalamus, mésencéphale et capsule interne (noyaux sous-opto-striés).",
      "Selon le cours : le <b>corps de Luys</b> (noyau sous-thalamique) et le <b>locus niger</b> (substance noire).",
      "Lésion du corps de Luys : <b>hémiballisme</b> (mouvements brusques, rapides, proximaux, d'un bras et d'une jambe). Lésion du locus niger : <b>maladie de Parkinson</b>."]),
    n: [["verif", "Les manuels placent la substance noire dans le <b>mésencéphale</b> (entre pédoncule et tegmentum, comme sur la coupe) ; le cours la range dans la région sous-thalamique."]] },
  { id: "dic-fornix", t: "Fornix (trigone)",
    h: ul(["Sous le corps calleux, deux cordons (piliers) de substance blanche accolés dans leur moitié antérieure.", "Chaque cordon relie, du même côté, l'<b>hippocampe</b> au <b>tubercule mamillaire</b>."]) },
  { id: "dic-v3", t: "Troisième ventricule (V3)", s: ["ventricules"], an: ["s2q4"],
    h: ul(["Cavité médiane du diencéphale, entre les deux thalamus : <b>30 mm</b> de long, <b>25</b> de haut, <b>5</b> d'épaisseur.",
      "Communique avec chaque ventricule latéral par un <b>foramen interventriculaire</b> (de Monro) et avec le V4 par l'<b>aqueduc cérébral</b> (de Sylvius).",
      "Parois latérales : thalamus (et hypothalamus en bas). Toit : toile choroïdienne, sous le fornix et le corps calleux."])
      + `<p><b>Plancher, d'avant en arrière :</b></p>` + flux([["Chiasma optique"], ["Tige pituitaire", "infundibulum"], ["Tubercules mamillaires"], ["Tegmentum", "mésencéphale"], ["Aqueduc", "abouchement"]]),
    n: [["memo", "« <b>C</b>hez <b>T</b>ante <b>M</b>arie, <b>T</b>out <b>A</b>rrive » : Chiasma, Tige, Mamillaires, Tegmentum, Aqueduc."]] }]},

/* ============================================================== substance blanche et noyaux */
noyaux: { resume: "Trois types de fibres, la capsule interne en V et les ganglions de la base : la coupe horizontale du CC.", blocs: [
  { id: "nx-fibres", t: "Fibres de la substance blanche", an: ["s1q5"],
    h: tab(["Fibres", "Relient", "Exemples"], [
        ["<b>De projection</b>", "Cortex ↔ noyaux profonds, TC, moelle", "Corona radiata, <b>capsule interne</b> ; cortico-striées, <span class='nw'>-thalamiques</span>, <span class='nw'>-pontiques</span>, <span class='nw'>-bulbaires</span>, <span class='nw'>-<b>spinales</b></span> (cortico-fugales)"],
        ["<b>D'association</b>", "Zones d'un <b>même</b> hémisphère", "Courtes (en arche sous un sillon) ; longues : faisceau unciné, faisceau arqué, cingulum"],
        ["<b>Commissurales</b>", "Les <b>deux</b> hémisphères", "<b>Corps calleux</b>, commissures blanches antérieure et postérieure"]])
      + `<p>Le corps calleux, fait de fibres myélinisées, forme le plancher de la scissure interhémisphérique et le toit du V3 (par l'intermédiaire du fornix et de la toile choroïdienne).</p>`,
    n: [["memo", "« A-C-P » : Associer dans un hémisphère, Croiser entre les deux, Projeter vers le bas."],
      ["piege", "Le corps calleux est <b>commissural</b>, pas associatif ni de projection."]] },
  { id: "nx-capsule", t: "Capsule interne", s: ["capsule"], an: ["s1q1"],
    h: ul(["Partie la plus basse de la <b>corona radiata</b>, près du TC, flanquée des noyaux gris profonds.",
      "En coupe horizontale : un <b>V ouvert en dehors</b>, genou en dedans, au niveau du foramen interventriculaire.",
      "<b>Bras antérieur</b> : entre la tête du noyau caudé (en dedans) et le noyau lenticulaire (en dehors).",
      "<b>Genou</b> : entre la tête du noyau caudé et le thalamus, au sommet du noyau lenticulaire.",
      "<b>Bras postérieur</b> : entre le thalamus (en dedans) et le noyau lenticulaire (en dehors) ; il se prolonge par les segments rétro- et sous-lenticulaires."]),
    n: [["memo", "Bras <b>A</b>ntérieur : c<b>A</b>udé ; bras <b>P</b>ostérieur : thalamus (le « <b>P</b>ulvinar » est en arrière)."]] },
  { id: "nx-insula", t: "En dedans de l'insula", s: ["coupe-h"],
    h: `<p>De dehors en dedans :</p>` + flux([["Cortex de l'insula"], ["Capsule extrême"], ["Claustrum", "avant-mur"], ["Capsule externe"], ["Putamen"]]),
    n: [["memo", "L'<b>extrême</b> est au bord (contre l'insula), l'<b>externe</b> touche le noyau lenticulaire."]] },
  { id: "nx-ganglions", t: "Ganglions de la base (noyaux gris centraux)", s: ["coupe-h", "cours-coupe-h"], an: ["s1q1"],
    h: `<p>Noyaux sous-corticaux du télencéphale : <b>noyau caudé</b>, <b>putamen</b>, <b>globus pallidus</b>, <b>claustrum</b>, <b>amygdale</b>.</p>`
      + tab(["Ensemble", "Composition"], [["<b>Noyau lenticulaire</b>", "Putamen (en dehors) + pallidum (en dedans)"], ["<b>Striatum</b>", "Noyau caudé + putamen"], ["<b>Corps strié</b>", "Noyau caudé + noyau lenticulaire"]])
      + ul(["<b>Putamen</b> : partie la plus latérale et la plus grande du corps strié, entre la lame externe du pallidum et la capsule externe ; en avant, continu avec la tête du noyau caudé ; d'origine télencéphalique.",
        "<b>Noyau caudé</b> : fer à cheval enroulé autour du thalamus. <b>Tête</b> en avant du thalamus, saillante dans la corne frontale du VL, en dedans du bras antérieur ; <b>corps</b> au niveau du foramen interventriculaire ; <b>queue</b> effilée, sous-lenticulaire, contre la corne temporale, jusqu'à l'amygdale.",
        "<b>Globus pallidus</b> : partie médiale du noyau lenticulaire, segments externe et interne ; d'origine diencéphalique selon le cours.",
        "<b>Noyau lenticulaire</b> : entre capsules interne et externe, pyramide à base latérale et sommet au genou de la capsule interne.",
        "Le corps strié contrôle l'initiation du mouvement, les ajustements posturaux et le tonus (voies extra-pyramidales)."]),
    n: [["corr", "Le cours écrit « une large partie caudale, la tête » : la tête est la partie <b>antérieure</b> (rostrale) du noyau caudé, la queue la partie postérieure puis inférieure."],
      ["piege", "Putamen en <b>dehors</b>, pallidum en <b>dedans</b>. Striatum = caudé + putamen ; lenticulaire = putamen + pallidum."]] },
  { id: "nx-claustrum-amygdale", t: "Claustrum et amygdale",
    h: tab(["Noyau", "Description"], [
        ["<b>Claustrum</b>", "Fine lame de SG entre le putamen (en dedans, capsule externe) et l'insula (en dehors, capsule extrême) ; connexions avec le néocortex, l'hypothalamus, l'amygdale, le thalamus ; rôle possible dans la conscience"],
        ["<b>Amygdale</b>", "Noyau pair de la région antéro-interne du lobe temporal, en avant de l'hippocampe ; système limbique : évaluation émotionnelle, apprentissage associatif, peur et anxiété ; système d'alerte"]]),
    n: [["piege", "Amygdale (noyau du lobe temporal) ≠ amygdales du cervelet (lobules) ≠ amygdales de la gorge."]] }]},

/* ============================================================== tronc cérébral */
tronc: { resume: "Trois étages, deux faces, le cervelet et les cavités : la base qui porte la plupart des nerfs crâniens.", blocs: [
  { id: "tc-etages", t: "Trois étages", s: ["base", "sagittal"], an: ["cq1"],
    h: tab(["Étage", "Vésicule", "Repères"], [
        ["<b>Mésencéphale</b>", "Mésencéphale", "Pédoncules cérébraux ; aqueduc cérébral"],
        ["<b>Pont</b> (protubérance annulaire)", "Métencéphale", "Étage moyen ; insertion des pédoncules cérébelleux moyens"],
        ["<b>Bulbe rachidien</b> (moelle allongée)", "Myélencéphale", "Se continue par la moelle épinière au foramen magnum"]]),
    n: [["piege", "De haut en bas : mésencéphale, pont, bulbe. Le pont n'est pas le mésencéphale ; le bulbe n'est pas le thalamus."]] },
  { id: "tc-faces", t: "Faces du tronc cérébral", s: ["base", "cours-tc", "mesencephale"], an: ["s1q4"],
    h: tab(["Face", "Éléments"], [
        ["<b>Antérieure</b>", "Mésencéphale : deux <b>pédoncules cérébraux</b> délimitant la <b>fosse interpédonculaire</b> (tubercules mamillaires, émergence du III). Bulbe : <b>pyramides</b> de part et d'autre du sillon médian antérieur, <b>olives</b> en dehors, <b>décussation pyramidale</b> en bas"],
        ["<b>Postérieure</b> (cervelet enlevé)", "Plancher du <b>V4</b> (fosse rhomboïde), <b>trois paires de pédoncules cérébelleux</b>, émergence du <b>IV</b>"]]),
    n: [["piege", "Olives et pyramides : face <b>antérieure</b> du bulbe. Le IV est le seul nerf crânien qui sort de la face postérieure."]] },
  { id: "tc-cervelet", t: "Cervelet", an: ["s1q7"],
    h: ul(["Coordination du <b>mouvement</b> et <b>équilibre</b>.",
      "Dans la fosse postérieure, sous la <b>tente du cervelet</b>, en arrière du <b>V4</b>.",
      "Relié au TC par <b>trois paires de pédoncules cérébelleux</b> : supérieurs (mésencéphale), moyens (pont), inférieurs (bulbe).",
      "Lobe flocculo-nodulaire à sa partie antéro-inférieure ; noyaux propres : dentelé, emboliforme, globuleux, fastigial."]),
    n: [["verif", "Le sujet 1 (corrigé « vrai ») parle de « noyau flocculo-nodulaire » : il s'agit du <b>lobe</b> flocculo-nodulaire."],
      ["hors", "Les quatre noyaux du cervelet ne sont pas détaillés dans le cours ; le noyau rouge (mésencéphale) et l'amygdale (télencéphale) n'en font pas partie."]] },
  { id: "tc-ventricules", t: "Ventricules et LCR", s: ["ventricules", "cours-ventricules"], an: ["s1q2", "s2q2"],
    h: ul(["Deux <b>ventricules latéraux</b>, dans les hémisphères : corne frontale, corps, corne occipitale, corne temporale.",
      "<b>V3</b>, médian, dans le diencéphale. <b>V4</b>, entre le TC (en avant) et le cervelet (en arrière)."])
      + `<p><b>Trajet du LCR :</b></p>` + flux([["Ventricules latéraux"], ["Foramens interventriculaires", "de Monro"], ["V3"], ["Aqueduc cérébral", "de Sylvius"], ["V4"], ["Canal central", "moelle"]]),
    n: [["piege", "L'aqueduc relie le V3 au V4 ; ce sont les foramens interventriculaires qui relient les ventricules latéraux au V3."]] },
  { id: "tc-replis", t: "Replis de la dure-mère",
    h: tab(["Repli", "Place"], [["<b>Faux du cerveau</b>", "Fente interhémisphérique, au-dessus du corps calleux"], ["<b>Tente du cervelet</b>", "Entre le cerveau (au-dessus) et le cervelet (au-dessous)"], ["<b>Faux du cervelet</b>", "Entre les deux hémisphères cérébelleux"]]) }]},

/* ============================================================== nerfs crâniens */
nerfs: { resume: "Les douze paires : numéro, nom, fonction et origine apparente. Tableau à connaître par cœur.", blocs: [
  { id: "nc-tableau", t: "Les 12 paires crâniennes", s: ["nerfs"],
    h: tab(["N°", "Nom", "Type", "Fonction", "Origine apparente"], [
        ["<b>I</b>", "Olfactif", "Sensoriel", "Odorat", "Bulbe olfactif, sous le lobe frontal"],
        ["<b>II</b>", "Optique", "Sensoriel", "Vision", "Chiasma optique (diencéphale)"],
        ["<b>III</b>", "Oculomoteur (commun)", "Moteur", "Presque tous les muscles de l'œil, releveur de la paupière, contraction de la pupille", "Fosse interpédonculaire (mésencéphale)"],
        ["<b>IV</b>", "Trochléaire (pathétique)", "Moteur", "Muscle oblique supérieur", "Face <b>postérieure</b> du mésencéphale, contourne le pédoncule"],
        ["<b>V</b>", "Trijumeau", "Mixte", "Sensibilité de la face (V1 ophtalmique, V2 maxillaire, V3 mandibulaire), mastication", "Face antéro-latérale du pont"],
        ["<b>VI</b>", "Abducens (oculomoteur externe)", "Moteur", "Muscle droit latéral : œil en dehors", "Sillon bulbo-pontique, près de la ligne médiane"],
        ["<b>VII</b>", "Facial (+ VII bis intermédiaire)", "Mixte", "Mimique ; VII bis : goût des 2/3 antérieurs de la langue, larmes, glandes submandibulaire et sublinguale", "Sillon bulbo-pontique, en dehors du VI"],
        ["<b>VIII</b>", "Vestibulo-cochléaire (acoustique)", "Sensoriel", "Audition (cochlée) et équilibre (vestibule)", "Sillon bulbo-pontique, en dehors du VII"],
        ["<b>IX</b>", "Glosso-pharyngien", "Mixte", "Goût du 1/3 postérieur de la langue, pharynx (déglutition), parotide", "Sillon rétro-olivaire (en haut)"],
        ["<b>X</b>", "Vague (pneumogastrique)", "Mixte", "Grand nerf parasympathique : cœur, poumons, tube digestif ; larynx (voix), pharynx", "Sillon rétro-olivaire"],
        ["<b>XI</b>", "Accessoire (spinal)", "Moteur", "Sterno-cléido-mastoïdien et trapèze (cou)", "Sillon rétro-olivaire et moelle cervicale haute"],
        ["<b>XII</b>", "Hypoglosse (grand hypoglosse)", "Moteur", "Muscles de la langue", "Sillon pré-olivaire (entre pyramide et olive)"]], "nerfs"),
    n: [["memo", "Ordre : « <b>O</b>h, <b>O</b>h, <b>O</b>h ! <b>T</b>rois <b>T</b>ortues <b>A</b>vancent, <b>F</b>ont <b>V</b>ite <b>G</b>rand <b>V</b>irage, <b>A</b>llez <b>H</b>op ! » (Olfactif, Optique, Oculomoteur, Trochléaire, Trijumeau, Abducens, Facial, Vestibulo-cochléaire, Glosso-pharyngien, Vague, Accessoire, Hypoglosse)."],
      ["memo", "Type : <b>I, II, VIII</b> sentent ; <b>III, IV, VI</b> bougent l'œil ; <b>XI, XII</b> bougent cou et langue ; <b>V, VII, IX, X</b> font les deux."]] },
  { id: "nc-oeil", t: "Nerfs de l'œil",
    h: tab(["Muscle", "Nerf"], [["Droit latéral", "<b>VI</b> abducens"], ["Oblique supérieur", "<b>IV</b> trochléaire"], ["Tous les autres (droits supérieur, inférieur, médial, oblique inférieur), releveur de la paupière", "<b>III</b> oculomoteur"]]),
    n: [["memo", "« <b>DL6 OS4</b>, le reste 3 »."], ["piege", "Le V donne la sensibilité de l'œil (V1), pas sa mobilité."]] },
  { id: "nc-emergences", t: "Origines apparentes", s: ["nerfs", "base"],
    h: ul(["<b>I et II</b> : cerveau lui-même (bulbe olfactif, chiasma).",
      "<b>III et IV</b> : mésencéphale (III en avant, dans la fosse interpédonculaire ; IV en arrière).",
      "<b>V</b> : pont, face antéro-latérale (racine motrice et racine sensitive).",
      "Sillon <b>bulbo-pontique</b>, de dedans en dehors : <b>VI, VII (et VII bis), VIII</b>.",
      "Sillon <b>rétro-olivaire</b>, de haut en bas : <b>IX, X, XI</b>.",
      "Sillon <b>pré-olivaire</b> : <b>XII</b>."]),
    n: [["memo", "Au sillon bulbo-pontique, on compte vers le dehors : 6, 7, 8. Derrière l'olive : 9, 10, 11 ; devant l'olive : 12."]] },
  { id: "nc-cours", t: "Résumé du cours",
    h: ul(["1 nez, 2 vision, 3-4-6 mobilité des yeux, 5 sensibilité du visage, 7 mobilité du visage, 8 oreille (audition, équilibre).",
      "9 motricité de la gorge, 10 pneumogastrique : organes du tube digestif et viscères (le plus important, le plus long), 11 muscles du cou, 12 langue."]) }]}
};

/* résumé du cours (onglet Résumé) : l'essentiel de chaque chapitre, repris des fiches (toute retouche se vérifie contre elles) */
H.essentiel = {
  bases: ["<b>SNC</b> = encéphale (cerveau, tronc cérébral, cervelet) + moelle épinière ; <b>SNP</b> = nerfs crâniens et rachidiens, ganglions, plexus.",
    "<b>12 paires crâniennes</b> (I et II naissent du cerveau, les 10 autres du tronc cérébral) ; <b>31 paires rachidiennes</b> : 8 C, 12 T, 5 L, 5 S, 1 Co.",
    "Substance grise = corps cellulaires : <b>en surface</b> dans le cerveau (cortex), <b>au centre en H</b> dans la moelle ; substance blanche = axones.",
    "Neurone polarisé : dendrites → corps cellulaire → axone → synapse ; myéline et nœuds de Ranvier : conduction saltatoire.",
    "Glie du SNC : oligodendrocytes (myéline), astrocytes (barrière hémato-encéphalique), épendymocytes, microglie (phagocytose). Cellule de Schwann : SNP."],
  embryo: ["Système nerveux issu de l'<b>ectoderme</b> (neuroectoderme), comme la peau.",
    "Plaque neurale (16e jour) → gouttière → <b>tube neural</b> (fin de la 3e semaine) ; neuropores fermés aux 24e et 27e jours.",
    "3 vésicules (prosencéphale, mésencéphale, rhombencéphale) puis 5 : <b>télencéphale, diencéphale, mésencéphale, métencéphale</b> (pont, cervelet), <b>myélencéphale</b> (bulbe).",
    "Croissance différentielle : cône terminal en regard du <b>disque L1-L2</b> chez l'adulte, queue de cheval en dessous."],
  enveloppes: ["Voûte : frontal, pariétaux, grandes ailes du sphénoïde, écaille du temporal, occipital ; sutures coronale, sagittale, lambdoïde.",
    "Base en trois étages : antérieur (frontal, ethmoïde), moyen (sphénoïde), postérieur (occipital, <b>foramen magnum</b>).",
    "Méninges de dehors en dedans : <b>dure-mère, arachnoïde, pie-mère</b> ; LCR dans l'<b>espace sous-arachnoïdien</b>.",
    "Replis de la dure-mère : faux du cerveau, <b>tente du cervelet</b>, faux du cervelet.",
    "Moelle du foramen magnum au cône terminal (L1-L2) ; filum terminale et sac dural jusqu'en <b>S2</b>."],
  cerveau: ["Deux hémisphères séparés par la scissure interhémisphérique, unis par le <b>corps calleux</b> ; 16 × 14 × 12 cm, environ 1,5 kg.",
    "Trois faces : latérale, médiale (interne), basale (inférieure).",
    "<b>Sillon central</b> (Rolando) entre frontal et pariétal ; <b>sillon latéral</b> (Sylvius) au-dessus du temporal ; sillon pariéto-occipital.",
    "Face médiale : sillon cingulaire (autour du corps calleux), sillon calcarin (lobe occipital).",
    "Cortex : substance grise en surface, plissée en gyri, organisée en colonnes verticales."],
  lobes: ["Six lobes : frontal, pariétal, temporal, occipital, <b>insulaire</b> (au fond du sillon latéral), <b>limbique</b> (face médiale).",
    "Aires primaires : <b>M1</b> gyrus précentral (frontal), <b>S1</b> gyrus postcentral (pariétal), <b>V1</b> berges de la calcarine (occipital), <b>A1</b> T1 (temporal), <b>O1</b> gyrus parahippocampique (temporal), <b>G1</b> pariétal selon le cours.",
    "Langage : aire de <b>Broca</b> (F3, articulation, hémisphère dominant), aire de <b>Wernicke</b> (temporal, compréhension).",
    "Système limbique : gyrus subcalleux, cingulaire, parahippocampique ; hippocampe et fornix."],
  diencephale: ["Entre tronc cérébral et télencéphale, de part et d'autre du <b>V3</b> : thalamus, épithalamus, hypothalamus, subthalamus, métathalamus.",
    "<b>Thalamus</b> : paroi latérale du V3, en dedans du bras postérieur de la capsule interne ; relais sensitivo-sensoriel.",
    "<b>Hypothalamus</b> : SNA et homéostasie ; relié à l'hypophyse (selle turcique) par la tige pituitaire.",
    "Épiphyse : mélatonine. Corps géniculé latéral : vision ; médial : audition.",
    "Plancher du V3, d'avant en arrière : chiasma, tige pituitaire, tubercules mamillaires, tegmentum, aqueduc."],
  noyaux: ["Fibres : <b>association</b> (même hémisphère), <b>commissurales</b> (corps calleux), <b>projection</b> (capsule interne).",
    "Capsule interne en <b>V ouvert en dehors</b> : bras antérieur (caudé / lenticulaire), genou, bras postérieur (thalamus / lenticulaire).",
    "Noyau lenticulaire = putamen (dehors) + pallidum (dedans) ; striatum = caudé + putamen ; corps strié = caudé + lenticulaire.",
    "De l'insula vers le dedans : capsule extrême, claustrum, capsule externe, putamen."],
  tronc: ["Trois étages : <b>mésencéphale, pont, bulbe</b> ; le bulbe se continue par la moelle au foramen magnum.",
    "Face antérieure : pédoncules cérébraux et fosse interpédonculaire ; pyramides, olives, décussation pyramidale.",
    "Face postérieure : plancher du V4, trois paires de pédoncules cérébelleux, émergence du IV.",
    "Cervelet : sous la tente, en arrière du V4 ; équilibre et coordination.",
    "LCR : ventricules latéraux → foramens interventriculaires (Monro) → V3 → aqueduc (Sylvius) → V4 → canal central."],
  nerfs: ["I olfactif, II optique, III oculomoteur, IV trochléaire, V trijumeau, VI abducens, VII facial, VIII vestibulo-cochléaire, IX glosso-pharyngien, X vague, XI accessoire, XII hypoglosse.",
    "Sensoriels : I, II, VIII ; moteurs : III, IV, VI, XI, XII ; mixtes : V, VII, IX, X.",
    "Muscles de l'œil : VI droit latéral, IV oblique supérieur, III tous les autres.",
    "Origines apparentes : III et IV mésencéphale, V pont, VI-VII-VIII sillon bulbo-pontique, IX-X-XI sillon rétro-olivaire, XII sillon pré-olivaire."]
};

/* chiffres à connaître */
H.chiffres = [
  { ch: "bases", q: "Paires de nerfs crâniens", r: "12 (10 du tronc cérébral, I et II du cerveau)" },
  { ch: "bases", q: "Paires de nerfs rachidiens", r: "31 : 8 C, 12 T, 5 L, 5 S, 1 Co" },
  { ch: "bases", q: "Cellules gliales par neurone (SNC, selon le cours)", r: "9 pour 1" },
  { ch: "bases", q: "Types de macroglie dans le SNC", r: "3 : oligodendrocytes, astrocytes, épendymocytes" },
  { ch: "embryo", q: "Apparition de la plaque neurale", r: "16e jour" },
  { ch: "embryo", q: "Formation du tube neural", r: "Fin de la 3e semaine" },
  { ch: "embryo", q: "Fermeture des neuropores", r: "Antérieur 24e jour, postérieur 27e jour" },
  { ch: "embryo", q: "Stade des 3 vésicules", r: "Fin de la 4e semaine" },
  { ch: "enveloppes", q: "Fin de la moelle (cône terminal) chez l'adulte", r: "Disque L1-L2" },
  { ch: "enveloppes", q: "Fin du sac dural et du filum terminale", r: "S2" },
  { ch: "cerveau", q: "Dimensions du cerveau", r: "16 × 14 × 12 cm ; 1,5 kg" },
  { ch: "lobes", q: "Nombre de lobes selon le cours", r: "6" },
  { ch: "lobes", q: "Surface occupée par le lobe frontal", r: "1/3 de l'hémisphère" },
  { ch: "diencephale", q: "Dimensions du thalamus", r: "4 × 2 × 2,5 cm" },
  { ch: "diencephale", q: "Angle entre les deux thalamus", r: "60°, ouvert en arrière" },
  { ch: "diencephale", q: "Adhérence interthalamique présente dans", r: "80 % des cas" },
  { ch: "diencephale", q: "Dimensions du V3", r: "30 mm de long, 25 de haut, 5 d'épaisseur" },
  { ch: "tronc", q: "Paires de pédoncules cérébelleux", r: "3 : supérieurs, moyens, inférieurs" }
];

/* passages tombés en annale */
H.marques = [
  ["org-neurone", "Cellule polarisée", "s2q5"], ["org-neurone", "liste:Trois types", "s2q5"],
  ["env-meninges", "liste:Dure-mère", "s2q8"], ["env-meninges", "liste:Dure-mère", "cq4"],
  ["env-base", "liste:Antérieur", "cq3"],
  ["env-fin-moelle", "fait suite au", "s2q6"], ["env-fin-moelle", "cône médullaire", "s2q6"],
  ["cer-sillons", "liste:Latérale", "s2q7"], ["cer-sillons", "liste:Latérale", "cq6"],
  ["cer-cortex", "liste:Substance grise à la", "cq5"],
  ["lob-liste", "liste:Frontal", "s1q6"], ["lob-liste", "liste:Frontal", "cq8"],
  ["lob-limbique", "liste:Gyrus limbique", "s2q3"],
  ["lob-aires", "liste:M1", "cq7"],
  ["dic-thalamus", "Face médiale", "s1q3"], ["dic-thalamus", "Face latérale", "s1q3"],
  ["dic-v3", "Plancher, d'avant en arrière", "s2q4"],
  ["nx-fibres", "liste:De projection", "s1q5"],
  ["nx-ganglions", "liste:Noyau lenticulaire", "s1q1"],
  ["tc-faces", "liste:Postérieure", "s1q4"],
  ["tc-cervelet", "liste:Coordination", "s1q7"],
  ["tc-ventricules", "Trajet du LCR", "s2q2"], ["tc-ventricules", "Trajet du LCR", "s1q2"],
  ["tc-etages", "liste:Mésencéphale", "cq1"]
];
})();
