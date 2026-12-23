/* Histoire et concept de l'ostéopathie (P2) : images, essentiel et fiches.
   H.images : { id: { f: fichier de img/, w, h, l: légende, alt } } (crédits dans À propos ▸ Contenus seulement, jamais sous l'image).
   H.essentiel[chapitre] : l'essentiel à savoir par cœur, une phrase par ligne ; les mots en <b> se cachent avec « Masquer les mots-clés ».
   H.fiches[chapitre] = { resume, blocs: [{ id, t: titre, h: texte (HTML), s: images, n: notes, an: annales liées }] }.
   Notes : [type, texte, clé facultative : même écart signalé dans une annale, repris une seule fois dans les pages de révision], type = memo (mnémotechnique), piege, verif (à vérifier : écart entre le cours et une source), corr (corrigé : erreur
   d'un document ou d'un corrigé), hors (hors cours). La version du cours reste celle à restituer à l'examen. Les id ne changent jamais (progression). */
(function () {
"use strict";
const H = window.HISTOIRE;
if (!H) return;
const tab = (tetes, lignes) => `<div class="tdefil"><table class="stack${tetes.length === 2 ? " t2" : ""}"><thead><tr>${tetes.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x, i) => `<td data-l="${tetes[i]}"><span>${x}</span></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
/* deux colonnes à comparer, jamais empilées sur téléphone */
const duo = (tetes, lignes) => `<table class="hc-duo"><thead><tr>${tetes.map((t) => `<th scope="col">${t}</th>`).join("")}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const ul = (l) => `<ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const ol = (l) => `<ol class="etapes">${l.map((x) => `<li>${x}</li>`).join("")}</ol>`;
const cit = (t, qui) => `<blockquote class="hc-cit"><p>« ${t} »</p><footer>${qui}</footer></blockquote>`;
const lien = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;

H.images = {
  "still": { f: "still.webp", w: 560, h: 730, l: "A. T. Still, frontispice de son autobiographie (1897)", alt: "Portrait photographique de Still assis, barbe noire et costume sombre" },
  "still-1914": { f: "still-1914.webp", w: 560, h: 749, l: "A. T. Still en 1914, trois ans avant sa mort", alt: "Photographie de Still âgé, assis dans un fauteuil, barbe blanche" },
  "still-cours": { f: "still-cours.webp", w: 540, h: 663, l: "Still en démonstration, un os dans chaque main", alt: "Dessin de Still debout, un os long et un os du bassin dans les mains" },
  "famille": { f: "famille.webp", w: 600, h: 974, l: "La famille de Still : son épouse Mary Elvira (au centre) et quatre de leurs enfants", alt: "Cinq portraits photographiques : Blanche, Harry, Mary Elvira, Charles et Herman Still" },
  "aso": { f: "aso.webp", w: 560, h: 585, l: "Couverture d'une brochure de l'ASO, 1899-1900", alt: "Couverture imprimée : American School of Osteopathy" },
  "crane-cheval": { f: "crane-cheval.webp", w: 760, h: 394, l: "Crâne de cheval", alt: "Crâne de cheval vu de profil", nu: 1 },
  "ecureuils": { f: "ecureuils.webp", w: 680, h: 394, l: "Écureuils, planche du XIXe siècle", alt: "Gravure en couleurs de plusieurs écureuils" },
  "wesley": { f: "wesley.webp", w: 440, h: 620, l: "John Wesley (1703-1791)", alt: "Portrait gravé de John Wesley de profil" },
  "rush": { f: "rush.webp", w: 480, h: 582, l: "Benjamin Rush (1746-1813)", alt: "Portrait gravé de Benjamin Rush à sa table de travail" },
  "saignee": { f: "saignee.webp", w: 500, h: 633, l: "La saignée, caricature d'après James Gillray, 1804", alt: "Caricature : un médecin saigne le bras d'un patient assis" },
  "jackson": { f: "jackson.webp", w: 438, h: 582, l: "Andrew Jackson, président de 1829 à 1837", alt: "Portrait photographique d'Andrew Jackson âgé" },
  "progres": { f: "progres.webp", w: 720, h: 531, l: "« American Progress », d'après John Gast : les pionniers avancent vers l'Ouest", alt: "Gravure en couleurs : pionniers, chariots et trains avancent vers l'Ouest, guidés par une figure allégorique" },
  "or": { f: "or.webp", w: 680, h: 461, l: "Mine d'or en Californie, estampe vers 1871", alt: "Estampe en couleurs : chercheurs d'or au bord d'une rivière de montagne" },
  "secession": { f: "secession.webp", w: 720, h: 428, l: "Carte de 1856 : États libres en blanc, États esclavagistes en noir, territoires en gris", alt: "Carte ancienne des États-Unis, États libres et États esclavagistes" },
  "lincoln": { f: "lincoln.webp", w: 560, h: 617, l: "Abraham Lincoln (1809-1865)", alt: "Portrait photographique d'Abraham Lincoln" },
  "littlejohn": { f: "littlejohn.webp", w: 520, h: 740, l: "John Martin Littlejohn", alt: "Portrait photographique de Littlejohn, lunettes et moustache" },
  "temporal": { f: "temporal.webp", w: 680, h: 447, l: "Os temporal et sphénoïde, dessin de 1852 : le bord supérieur de l'écaille est taillé en biseau", alt: "Dessin ancien de l'os temporal uni au sphénoïde, vus de côté" },
  "duremere": { f: "duremere.webp", w: 560, h: 603, l: "Dure-mère et cerveau, vus de dessus, planche du XIXe siècle", alt: "Planche ancienne : crâne ouvert, dure-mère d'un côté, cerveau de l'autre" },
  "vaisseaux": { f: "vaisseaux.webp", w: 560, h: 632, l: "Artères (à gauche) et veines (à droite), gravure ancienne", alt: "Gravure ancienne de l'arbre artériel et de l'arbre veineux du corps entier" }
};

/* ================================================================ essentiel à savoir par cœur */
H.essentiel = {
still: [
  "Né le <b>6 août 1828</b> à <b>Jonesville</b> (Virginie), mort le <b>12 décembre 1917</b> à <b>Kirksville</b> (Missouri).",
  "Fils d'Abram Still, <b>médecin</b>, <b>fermier</b> et <b>pasteur</b> méthodiste ; <b>troisième</b> de <b>neuf</b> enfants.",
  "L'<b>écureuil</b>, disséqué dans l'enfance, est le symbole de l'ostéopathie ; le <b>crâne de cheval</b> rappelle le siège de l'enfant puni.",
  "<b>22 juin 1874</b>, <b>10 heures</b>, Macon (Missouri) : naissance de l'ostéopathie, « non pas au <b>cœur</b>, mais au <b>pôle de la raison</b> ».",
  "Il « lance au vent la <b>bannière de l'ostéopathie</b> ».",
  "<b>10 mai 1892</b>, Kirksville : fondation de l'<b>ASO</b>, première école, avec sa <b>femme</b>, <b>trois fils</b> et <b>William Smith</b>.",
  "<b>Abolitionniste</b>, comme <b>Lincoln</b>.",
  "Sa reconnaissance : l'ostéopathie entre dans le <b>cadre légal</b> aux États-Unis."],
siecle: [
  "<b>4 juillet 1776</b> : naissance des États-Unis.",
  "Pionniers : <b>fermiers</b>, <b>agriculteurs</b>, <b>chasseurs</b>, individualistes et religieux.",
  "Frontière de peuplement : <b>ligne en mouvement permanent</b> entre l'Est <b>défriché</b> et l'Ouest <b>vierge</b>.",
  "<b>1829</b> : loi <b>Jackson</b>, exercer une profession sans formation ; réglementations médicales à partir de <b>1870</b>.",
  "<b>1830</b> : Indian Removal Act ; <b>piste des larmes</b> = <b>déportation</b> des peuples indiens d'Est en Ouest.",
  "<b>1848</b> : ruée vers l'or en Californie.",
  "<b>12 avril 1861</b>-<b>1865</b> : guerre de Sécession, <b>Nord</b> abolitionniste contre <b>Sud</b> esclavagiste.",
  "Méthodisme : mouvement <b>protestant</b> issu de l'<b>anglicanisme</b>, <b>1729</b>, <b>Oxford</b>, <b>John Wesley</b>.",
  "Médecine héroïque : <b>Benjamin Rush</b> ; <b>saignées</b>, <b>calomel</b>, <b>opium</b>, whisky, morphine, <b>quinine</b>, prières."],
principes: [
  "« L'ostéopathie est une <b>philosophie</b>, une <b>science</b>, un <b>art</b>. »",
  "1. <b>Globalité</b>, holisme.",
  "2. Le corps est une <b>unité fonctionnelle</b> : unité, unicité.",
  "3. La <b>structure</b> gouverne la <b>fonction</b> et vice-versa.",
  "4. La règle de l'<b>artère</b> est suprême (et de tous les <b>fluides</b>).",
  "5. <b>Auto-guérison</b>, autorégulation, homéostasie.",
  "Homéostasie : capacité d'un système à maintenir son <b>équilibre</b> malgré les variations de son <b>milieu extérieur</b>.",
  "Holisme : l'homme est un <b>tout indivisible</b> ; du grec <b>holos</b>, entier.",
  "L'outil le plus fiable : la <b>main éduquée</b>, « cette <b>main qui pense</b> et ce <b>cerveau qui touche</b> ».",
  "Un organe sain : structure <b>intègre</b>, bien <b>vascularisé</b>, bien <b>innervé</b>."],
sutherland: [
  "<b>1873-1954</b> ; ancien <b>journaliste</b>, diplômé à Kirksville en <b>1900</b>.",
  "Intuition : devant un <b>crâne éclaté</b>, les sutures <b>biseautées</b> du <b>temporal</b>, « comme les <b>ouïes d'un poisson</b> » : les os du crâne sont <b>mobiles</b>.",
  "MRP, 5 composantes : <b>motilité</b> du système nerveux central, <b>fluctuation</b> du LCR, <b>membranes</b> de tension réciproque, <b>os du crâne</b>, <b>sacrum</b> (mobilité involontaire).",
  "« The <b>Cranial Bowl</b> », <b>1939</b>. Devise de Still : « <b>Dig on</b> », creuser encore.",
  "<b>Magoun</b> : « Osteopathy in the Cranial Field », <b>1951</b> ; médecin de la <b>Maison-Blanche</b>.",
  "<b>Becker</b> : préside la fondation Sutherland de <b>1962</b> à 1979. <b>Frymann</b> : crânien <b>pédiatrique</b>."],
littlejohn: [
  "Still : <b>anatomie</b>, la <b>structure</b> gouverne la fonction.",
  "Littlejohn : <b>physiologie</b>, la <b>fonction</b> gouverne la structure.",
  "Wernham : <b>biomécanique</b>, les deux sont <b>interdépendantes</b>.",
  "Littlejohn : Écossais, <b>1865-1947</b> ; Chicago en <b>1900</b> ; fonde la <b>BSO</b> à Londres en <b>1917</b>.",
  "Wernham : Londres, <b>1907-2007</b> ; « fils spirituel » de Littlejohn, père du <b>TOG</b> ; <b>ajustement</b> et non correction."],
europe: [
  "<b>1917</b> : BSO à Londres ; <b>Lavezzari</b>, à Nice, découvre l'ostéopathie.",
  "<b>1951</b> : premiers cours de <b>Paul Geny</b>, précurseur de l'enseignement en France.",
  "<b>1962</b> : manipulation vertébrale réservée aux <b>médecins</b>.",
  "<b>1964</b> : arrivée du crânien avec <b>Denis Brookes</b>, Magoun, Frymann et Schooley.",
  "<b>1965</b> : après cinq procès, l'école de Geny part en <b>Angleterre</b> (Londres, puis Maidstone).",
  "<b>1981</b> : <b>ROF</b>. Vers <b>1985</b> : « période des <b>charrettes</b> ».",
  "<b>1993</b> : reconnaissance en <b>Grande-Bretagne</b>."],
loi: [
  "Loi <b>Kouchner</b>, <b>4 mars 2002</b>, article <b>75</b> : titre d'ostéopathe.",
  "Décret du <b>25 mars 2007</b> : actes et conditions d'exercice.",
  "Troubles <b>fonctionnels</b> ; gestes <b>manuels</b>, <b>externes</b>, <b>non forcés</b>.",
  "Interdits : manipulations <b>gynéco-obstétricales</b>, <b>touchers pelviens</b>.",
  "Après diagnostic médical : nourrisson de moins de <b>6 mois</b> (crâne, face, rachis), rachis <b>cervical</b>."],
fluides: [
  "Liquide <b>intracellulaire</b> : <b>2/3</b> (potassium). Liquide <b>extracellulaire</b> : <b>1/3</b> (sodium).",
  "Pression <b>hydrostatique</b> : fait sortir l'eau du capillaire ; pression <b>oncotique</b> (albumine) : la retient.",
  "Pompe principale du retour veineux et lymphatique : le <b>diaphragme</b>.",
  "Fulcrum de Sutherland : jonction de la <b>faux du cerveau</b> et de la <b>tente du cervelet</b>."],
crac: [
  "Crac = <b>cavitation</b> du liquide synovial : le volume augmente, la <b>pression</b> chute, des <b>bulles</b> se forment.",
  "Seuil : <b>pression de vapeur saturante</b>. Suit une période <b>réfractaire</b>."]
};

/* ================================================================ fiches */
H.fiches = {
still: { resume: "Le fondateur : quatre dates à savoir par cœur (1828, 1874, 1892, 1917), l'écureuil, le crâne de cheval, la bannière et l'ASO.", blocs: [
  { id: "st-vie", t: "La vie de Still en dates", s: ["still"], an: ["a6", "a13"],
    h: tab(["Date", "Événement"], [
      ["<b>6 août 1828</b>", "Naissance à <b>Jonesville</b> (Virginie), troisième de neuf enfants."],
      ["<b>1860</b>", "Mariage avec Mary Elvira Turner."],
      ["<b>1864</b>", "Une épidémie emporte plusieurs de ses enfants : la médecine est impuissante."],
      ["<b>22 juin 1874</b>", "Naissance de l'ostéopathie, à 10 heures, à Macon (Missouri)."],
      ["<b>10 mai 1892</b>", "Fondation de l'<b>ASO</b>, à Kirksville : première école d'ostéopathie."],
      ["<b>12 décembre 1917</b>", "Mort à <b>Kirksville</b> (Missouri). Surnom : « The Old Doctor »."]]),
    n: [["memo", "28, 74, 92, 17 : la naissance, l'idée, l'école, la mort."],
      ["corr", "Kirksville est dans le <b>Missouri</b> (« en Virginie » dans un corrigé) ; la mère de Still est <b>Martha Poage Moore</b> (« Marta Broug »). " + lien("https://historicmissourians.shsmo.org/andrew-taylor-still/", "State Historical Society of Missouri") + ".", "mere"],
      ["verif", "Épidémie : « choléra » dans une fiche d'élève, <b>méningite cérébro-spinale</b> dans les sources historiques. " + lien("https://www.atsu.edu/news/along-the-line-of-history", "ATSU") + ".", "epidemie"]] },
  { id: "st-enfance", t: "Enfance : l'écureuil et le crâne de cheval", s: ["crane-cheval", "ecureuils"], an: ["a13", "a20"],
    h: ul(["Père : <b>Abram Still</b>, <b>médecin</b>, <b>fermier</b> et <b>pasteur</b> méthodiste. Mère : Martha Poage.",
      "Enfance pauvre de pionnier, marquée par les déplacements vers l'Ouest.",
      "Il découvre l'anatomie en <b>disséquant</b> ses prises de chasse : nerfs, muscles et vaisseaux de l'<b>écureuil</b>, devenu le <b>symbole de l'ostéopathie</b>.",
      "<b>Crâne de cheval</b> : l'enfant s'y asseyait quand il était <b>puni</b>. Question d'annale posée avec une photo."]),
    n: [["piege", "L'écureuil est le symbole de l'ostéopathie ; le crâne de cheval rappelle la punition."]] },
  { id: "st-1874", t: "22 juin 1874 : la naissance de l'ostéopathie", s: ["still-cours"], an: ["a4", "a22"],
    h: `<p>À <b>10 heures</b>, dans une chambre à <b>Macon</b> (Missouri), Still est atteint « non pas au <b>cœur</b>, mais au <b>pôle de la raison</b> ».</p>`
      + cit("J'ai vu une petite lumière dans l'horizon de la vérité.", "A. T. Still") + cit("Je lance au vent la bannière de l'ostéopathie.", "A. T. Still, 22 juin 1874")
      + `<p>La bannière fait référence à celle du <b>drapeau américain</b> : le symbole d'une naissance.</p>`,
    n: [["verif", "L'autobiographie confirme la date, l'heure et les citations, mais situe la découverte à <b>Baldwin (Kansas)</b>. Réponse attendue : Macon. " + lien("https://archive.org/details/autobiographyand00stiliala", "Autobiographie, 1897") + ".", "macon"]] },
  { id: "st-aso", t: "10 mai 1892 : l'ASO, première école", s: ["famille"], an: ["a10", "a16"],
    h: ul(["<b>ASO</b> = <b>American School of Osteopathy</b>, à <b>Kirksville</b> (Missouri).",
      "Fondateurs : Still, sa femme <b>Mary Elvira Turner</b>, <b>trois de ses fils</b>, quelques amis et étudiants.",
      "Avec l'aide de <b>William Smith</b>, qui enseigne à l'école et en est le <b>premier diplômé</b>."]),
    n: [["hors", "Première promotion : 21 élèves, dont cinq femmes. " + lien("https://www.atsu.edu/news/along-the-line-of-history", "ATSU") + "."]] },
  { id: "st-loi", t: "Un abolitionniste reconnu par la loi", s: ["lincoln"], an: ["a19", "a23"],
    h: ul(["Comme <b>Lincoln</b>, Still est <b>abolitionniste</b> : contre l'<b>esclavage</b>.",
      "Ce qui change tout pour lui : l'ostéopathie entre dans le <b>cadre légal</b> aux États-Unis. Still est <b>serein</b> sur l'avenir légal de « son enfant »."]),
    n: [["hors", "Premiers États : Vermont (1896), Dakota du Nord, puis Missouri (1897). " + lien("https://www.atsu.edu/news/along-the-line-of-history", "ATSU") + "."]] }]},

siecle: { resume: "Les États-Unis du temps de Still : pionniers, déportation des peuples indiens, ruée vers l'or, guerre de Sécession, méthodisme et médecine héroïque.", blocs: [
  { id: "si-dates", t: "Les grandes dates", an: ["a7"],
    h: tab(["Date", "Événement"], [
      ["<b>4 juillet 1776</b>", "Naissance des <b>États-Unis</b>."],
      ["<b>Immigration</b>", "Permanente, depuis l'Angleterre vers la côte Est, puis d'Est en Ouest."],
      ["<b>1829</b>", "Loi <b>Jackson</b> : chacun peut exercer une profession s'il en a les compétences, même sans formation."],
      ["<b>1830</b>", "<b>Indian Removal Act</b> ; <b>piste des larmes</b> en 1838."],
      ["<b>1848</b>", "Or en Californie : <b>ruée vers l'or</b>, naissance du Far West."],
      ["<b>1861-1865</b>", "Guerre de <b>Sécession</b> (début : 12 avril 1861)."],
      ["<b>1870</b>", "Premières <b>réglementations médicales</b>."]]),
    n: [["memo", "76, 29, 30, 48, 61 : Indépendance, Jackson, Indiens, Or, Sécession."],
      ["corr", "« 1960, des bateaux d'Angleterre » dans un corrigé : l'immigration anglaise commence au XVII<sup>e</sup> siècle.", "1960"],
      ["verif", "« Loi Jackson de 1829 » : pas de loi fédérale retrouvée ; les États suppriment un à un leurs lois sur l'exercice médical dans les années 1830-1840. " + lien("https://pmc.ncbi.nlm.nih.gov/articles/PMC2701151", "Étude historique, PMC") + ".", "jackson"]] },
  { id: "si-pionniers", t: "Pionniers et frontière de peuplement", s: ["progres"], an: ["a17", "a18"],
    h: `<h4>L'esprit pionnier</h4>` + ul(["<b>Fermiers</b>, <b>agriculteurs</b>, <b>chasseurs</b>.", "Sauvages, <b>individualistes</b>, forces de la nature, à l'esprit <b>religieux</b>.", "Venus d'Angleterre : colonisation des terres, <b>immigration permanente</b>."])
      + `<h4>La frontière de peuplement</h4><p><b>Ligne de démarcation</b> entre les territoires <b>défrichés</b> à l'Est et les espaces <b>vierges</b> à l'Ouest, en <b>mouvement permanent</b>.</p>` },
  { id: "si-indiens", t: "La piste des larmes", s: ["jackson"], an: ["a15"],
    h: `<p><b>Déportation</b> des peuples <b>indiens</b> d'Est en Ouest, avec <b>camps</b> et <b>marches forcées</b>.</p>` + ul(["Loi : <b>Indian Removal Act</b>, président <b>Andrew Jackson</b>.", "Un drame <b>contemporain</b> de la vie de Still."]),
    n: [["corr", "Loi signée le <b>28 mai 1830</b> (« 1838 » dans un corrigé, « refusée » dans l'autre) ; déportation des Cherokees en 1838-1839. " + lien("https://www.nps.gov/trte/planyourvisit/upload/National-Park-Service-Trail-of-Tears-Brochure-Text-508.pdf", "National Park Service") + ".", "removal"]] },
  { id: "si-secession", t: "La guerre de Sécession", s: ["secession"], an: ["a21", "a19"],
    h: `<p><b>Guerre civile</b>, du <b>12 avril 1861</b> à <b>1865</b>.</p>` + duo(["Nord", "Sud"], [["<b>Industrialisé</b>", "<b>Agricole</b>"], ["<b>Abolitionniste</b>", "<b>Esclavagiste</b>"]]),
    n: [["memo", "Nord = Non à l'esclavage."]] },
  { id: "si-methodisme", t: "Le méthodisme", s: ["wesley"], an: ["a8"],
    h: ul(["Mouvement <b>protestant</b> issu de l'<b>anglicanisme</b>, fondé en <b>1729</b> à l'Université d'<b>Oxford</b>, animé par <b>John Wesley</b> (1703-1791).",
      "Nom : le <b>sérieux</b> des étudiants dans leur devoir de chrétien.",
      "Vocation : <b>prier</b>, soigner les <b>pauvres</b>, catéchiser les <b>détenus</b>, sauver les âmes <b>en dehors de l'église</b>.",
      "Courant strict de Still et de son père : sens <b>moral</b> et <b>rigueur</b>."]),
    n: [["memo", "Prier, Pauvres, Prisonniers, Partout."]] },
  { id: "si-heroique", t: "La médecine héroïque", s: ["saignee", "rush"], an: ["a9"],
    h: `<p>Initiée par <b>Benjamin Rush</b> ; héroïque pour les <b>patients</b> qui la subissent, des héros quand ils survivent.</p>` + tab(["Traitement", "Usage"], [
      ["<b>Saignées</b>", "Infections, fièvre"], ["<b>Calomel</b> (mercure et chlore)", "Purgatif"], ["<b>Opium</b>, <b>whisky</b>", "Antalgiques, anesthésiants"],
      ["<b>Morphine</b>", "Isolée en 1803 (Sertürner)"], ["<b>Quinine</b>", "Isolée en 1820"]]) + `<p>S'y ajoutent les <b>prières</b>.</p>`,
    n: [["memo", "Saigner, purger, endormir, prier."], ["corr", "« Rosh » dans un corrigé : Benjamin <b>Rush</b>. « Saturner » : <b>Sertürner</b>.", "rosh"]] }]},

principes: { resume: "La définition de Still, puis les cinq principes : le cœur du cours et des annales.", blocs: [
  { id: "pr-cinq", t: "Les cinq principes", an: ["a1"],
    h: tab(["Principe", "Idée à retenir"], [
      ["<b>1. Globalité</b>, holisme", "Le patient entier, pas seulement son symptôme."],
      ["<b>2. Unité</b> fonctionnelle, unicité", "Un corps un et indivisible, propre à chacun."],
      ["<b>3. Structure</b> et fonction", "L'une gouverne l'autre, et vice-versa."],
      ["<b>4. Artère</b> suprême", "Et tous les fluides du corps."],
      ["<b>5. Auto-guérison</b>", "Autorégulation, homéostasie."]]),
    n: [["memo", "G-U-S-A-A : « <b>G</b>uérir <b>U</b>niquement <b>S</b>i l'<b>A</b>rtère <b>A</b>rrive »."]] },
  { id: "pr-definition", t: "Définition de l'ostéopathie", an: ["a14"],
    h: cit("L'ostéopathie est une philosophie, une science, un art.", "A. T. Still") + tab(["Mot", "Contenu"], [
      ["<b>Philosophie</b>", "Concept de l'<b>unité</b> de la structure et de la fonction, dans la santé et la maladie ; la personne physique, émotionnelle et spirituelle."],
      ["<b>Science</b>", "<b>Anatomie</b>, <b>physiologie</b>, biologie, neurologie, pathologie."],
      ["<b>Art</b>", "<b>Application</b> des deux à chaque personne, <b>unique</b>."]])
      + `<p>Une approche de <b>diagnostic</b> et de <b>thérapie</b> qui vise à rétablir l'<b>équilibre</b> structurel et fonctionnel du corps dans son ensemble. Pierre angulaire : l'<b>anatomie</b>.</p>` },
  { id: "pr-globalite", t: "Globalité et holisme", an: ["a1", "p2"],
    h: ul(["<b>Globalité</b> : comprendre le patient dans sa <b>totalité</b>, avec un interrogatoire précis et complet.",
      "<b>Holisme</b> : l'homme est un <b>tout indivisible</b>, qui ne peut être expliqué par ses composantes (physiques, physiologiques, psychiques) considérées séparément. Du grec <b>holos</b>, entier."]),
    n: [["piege", "Holisme et homéostasie : un corrigé d'annale confond les deux. HOLisme = HOLos, entier ; homéoSTASIE = STAbilité."]] },
  { id: "pr-unite", t: "Unité et unicité", an: ["a1"],
    h: ul(["Le corps est <b>un et indivisible</b> : toutes les structures sont reliées par des liens anatomo-physiologiques.",
      "<b>Unité</b> du corps et de l'<b>esprit</b> : l'émotion agit sur le corps, la douleur sur le psychisme.", "Le <b>fascia</b> relie tout ; nerfs et vaisseaux assurent la communication.",
      "<b>Unicité</b> : une identité propre à chacun."]) + cit("Le tout est un et le un est tout.", "Formule du cours") },
  { id: "pr-structure", t: "Structure et fonction", an: ["a12", "p3"],
    h: tab(["Auteur", "Formule", "Exemple du cours"], [
      ["<b>Still</b> · anatomie", "La structure gouverne la fonction", "Hernie discale : trou de conjugaison réduit, sciatalgie."],
      ["<b>Littlejohn</b> · physiologie", "La fonction gouverne la structure", "L'entraînement modèle le corps du lanceur de javelot ou du nageur ; un abcès du foie laisse une bride, le thorax bouge moins, d'où des cervicalgies."],
      ["<b>Wernham</b> · biomécanique", "Et vice-versa : interdépendantes", "Anatomie et physiologie indissociables, base du TOG."]])
      + cit("Là où la mobilité est normale et harmonieuse, la maladie ne peut se développer.", "A. T. Still") },
  { id: "pr-artere", t: "La règle de l'artère, la circulation des fluides", s: ["vaisseaux"], an: ["a5"],
    h: cit("La règle de l'artère est absolue et universelle.", "A. T. Still") + ul(["<b>Artère</b> : pas seulement le vaisseau, mais la <b>voie de conduction</b>, canal de l'<b>énergie</b> et de la <b>conscience</b>.",
      "Le <b>fluide de vie</b> (les atomes) circule dans les « <b>rivières de la vie</b> » : circulation de l'<b>information</b>.",
      "Concrètement : un organe <b>intègre</b>, <b>vascularisé</b>, <b>innervé</b>.",
      "Un <b>spasme</b> comprime les artérioles : moins de sang en aval, tissu qui se fibrose, fonction altérée. Même principe pour les veines et les nerfs."]),
    n: [["memo", "Absolue : hors du temps, de l'espace et de la connaissance. Universelle : pour tous les êtres."]] },
  { id: "pr-homeostasie", t: "Auto-guérison et homéostasie", an: ["a2", "p4"],
    h: `<p><b>Homéostasie</b> : <b>capacité</b> d'un système à maintenir son <b>équilibre</b> de fonctionnement malgré les <b>variations</b> de son <b>milieu extérieur</b>.</p>`
      + ul(["Le corps a la capacité de se défendre et de se guérir.", "L'ostéopathe lève les <b>barrages structurels</b> ; le patient guérit autour des <b>points d'appui</b> (<b>fulcrum</b>).", "Constantes surveillées : pH, glycémie, température, pouls, tension, respiration."])
      + cit("L'organisme est la pharmacie de Dieu.", "A. T. Still") + cit("Trouve la lésion, traite-la et laisse le remède faire son travail.", "A. T. Still"),
    n: [["corr", "Un corrigé d'annale donne la définition du holisme à la place de celle de l'homéostasie.", "holisme"]] },
  { id: "pr-main", t: "La main éduquée", an: ["a3"],
    h: `<p>L'outil le mieux adapté et le plus fiable : la <b>main éduquée</b> de l'ostéopathe.</p>` + ul(["La <b>personnalité</b> du praticien est impliquée : une pratique <b>unique</b>.", "Plus grande découverte du siècle stillien : le <b>toucher ostéopathique</b>.", "« Cette <b>main qui pense</b> et ce <b>cerveau qui touche</b>. »", "Qualités attendues : sage, humble, bienveillant, à l'écoute."]) }]},

sutherland: { resume: "Le père de l'ostéopathie crânienne : l'intuition du temporal, le mécanisme respiratoire primaire et ses cinq composantes.", blocs: [
  { id: "su-vie", t: "Sutherland en dates", an: ["p5"],
    h: tab(["Date", "Événement"], [
      ["<b>1873-1954</b>", "Plus grand personnage de l'ostéopathie après Still. Ancien <b>journaliste</b>."],
      ["<b>28 juin 1900</b>", "Diplômé de l'ASO, à Kirksville."],
      ["<b>1939</b>", "« <b>The Cranial Bowl</b> »."],
      ["<b>Vers 1950</b>", "Le concept crânien s'intègre à la médecine ostéopathique."]])
      + `<p>Devise reprise de Still : « <b>Dig on</b> », creuser encore. « Test de Sutherland » : reconnaître un os du crâne les yeux fermés, par la <b>palpation</b>.</p>` },
  { id: "su-intuition", t: "L'intuition : des os qui respirent", s: ["temporal"], an: ["a11"],
    h: ol(["Dans le <b>bureau de Still</b>, un <b>crâne éclaté</b> (os séparés).", "Il observe les <b>sutures biseautées</b> de la portion <b>sphéno-squameuse</b> du <b>temporal</b>.", "« On dirait que ces os <b>respirent</b>… Biseautés comme les <b>ouïes d'un poisson</b>, indiquant une <b>mobilité articulaire</b> pour un mécanisme respiratoire. »", "Il étudie le crâne et développe le <b>mécanisme respiratoire primaire</b>."]) },
  { id: "su-mrp", t: "Le mécanisme respiratoire primaire (MRP)", s: ["duremere"], an: ["a11", "p1"],
    h: `<p>Cinq composantes :</p>` + ol(["<b>Motilité inhérente</b> du système nerveux central.", "<b>Fluctuation</b> du liquide céphalo-rachidien (LCR).", "Mobilité des <b>membranes de tension réciproque</b>.", "Mobilité des <b>os du crâne</b>.", "Mobilité <b>involontaire</b> du <b>sacrum</b> entre les deux iliaques."]),
    n: [["memo", "« <b>M</b>a <b>F</b>oi, <b>M</b>es <b>O</b>s <b>S</b>oupirent » : Motilité, Fluctuation, Membranes, Os, Sacrum."], ["piege", "Le sacrum bouge de façon <b>involontaire</b>."]] },
  { id: "su-eleves", t: "Magoun, Becker, Frymann", an: ["p8"],
    h: tab(["Élève", "À retenir"], [
      ["<b>Harold Magoun</b> (1898-1981)", "« Osteopathy in the Cranial Field » (<b>1951</b>) ; croix de guerre ; « médecin de la <b>Maison-Blanche</b> » ; modèle plus <b>mécaniste</b>."],
      ["<b>Rollin Becker</b> (1910-1996)", "Fils d'ostéopathe, diplômé en 1934 ; rencontre Sutherland en 1944 ; préside sa fondation d'enseignement de <b>1962 à 1979</b>. L'ostéopathe rend au corps sa <b>mobilité involontaire</b>."],
      ["<b>Viola Frymann</b> (1921-2016)", "Ostéopathie crânienne <b>pédiatrique</b> ; enseigne en Europe avec Magoun et <b>Schooley</b>."]]),
    n: [["verif", "Une fiche d'élève mentionne deux sanctions contre Viola Frymann (1991 et 2000) : aucune source fiable retrouvée, information non reprise dans les questions."],
      ["verif", "Magoun « premier président de l'AAO en 1947 » : l'American Academy of Osteopathy existe depuis 1937. " + lien("https://aao.memberclicks.net/history", "Histoire de l'AAO") + ".", "aao"]] }]},

littlejohn: { resume: "L'opposition la plus demandée : Still et l'anatomie, Littlejohn et la physiologie, Wernham et la biomécanique.", blocs: [
  { id: "li-opposition", t: "Littlejohn face à Still", s: ["littlejohn"], an: ["a12"],
    h: duo(["Still", "Littlejohn"], [
      ["<b>Anatomie</b>", "<b>Physiologie</b>"], ["La <b>structure</b> gouverne la fonction", "La <b>fonction</b> gouverne la structure"], ["Ostéopathie <b>intuitive</b>", "Ostéopathie <b>rationnelle</b>, pont vers le <b>milieu médical</b>"], ["Approche <b>fluidique</b>", "Système nerveux <b>sympathique</b> et parasympathique"]])
      + `<p>Still écrit au tableau, pendant un cours de Littlejohn : « Pas de physiologie, assez de foutaise et de balivernes ». <b>Wernham</b> dira plus tard que structure et fonction sont <b>interdépendantes</b>.</p>`,
    n: [["memo", "Still = Structure (même initiale)."]] },
  { id: "li-vie", t: "Littlejohn en dates", an: ["p6"],
    h: tab(["Date", "Événement"], [
      ["<b>15 février 1865</b>", "Naissance en <b>Écosse</b>, père presbytérien ; études à Glasgow."],
      ["<b>1892</b>", "Départ pour New York, études à l'université Columbia."],
      ["<b>Fin des années 1890</b>", "Guéri du <b>rachis cervical</b> par Still ; étudiant, puis professeur de <b>physiologie</b> à l'ASO."],
      ["<b>1898</b>", "Il fait installer un appareil à <b>rayons X</b> à l'ASO, contre l'avis de Still."],
      ["<b>1900</b>", "Départ pour <b>Chicago</b> avec ses deux frères : ils y fondent un collège."],
      ["<b>1917</b>", "Fondation de la <b>BSO</b> (British School of Osteopathy), à <b>Londres</b>."],
      ["<b>8 décembre 1947</b>", "Mort à 82 ans ; il enseigne jusqu'à la fin."]]),
    n: [["corr", "Une fiche d'élève donne 1845 pour sa naissance : <b>1865</b>."],
      ["verif", "Diplôme d'ostéopathe refusé par Still selon le cours, obtenu en 1900 selon d'autres sources. " + lien("https://en.wikipedia.org/wiki/John_Martin_Littlejohn", "Biographie, Wikipédia (en anglais)") + "."]] },
  { id: "li-wernham", t: "Wernham et la biomécanique", an: ["p7"],
    h: ul(["Londres, <b>2 mai 1907</b> - <b>9 février 2007</b>. Photographe, puis élève et « <b>fils spirituel</b> » de Littlejohn.",
      "Père fondateur du <b>TOG</b> : traitement ostéopathique général.", "<b>Biomécanique</b> : anatomie et physiologie <b>indissociables</b>, le lien manquant entre Still et Littlejohn.",
      "Dysfonction <b>physiologique</b> et non anatomique ; <b>ajustement</b> et non correction ; <b>tous les tissus</b>.", "Un traitement local reste local : pas d'effet général durable.", "<b>1974</b> : école de <b>Maidstone</b>, dans le Kent (ESO)."]),
    n: [["verif", "Selon l'école elle-même, l'ESO est issue de l'école de Paul Geny, installée à Maidstone en 1971 et renommée ESO en 1974. " + lien("https://www.eso.ac.uk/about-us/the-bcno-group/eso-history/", "Histoire de l'ESO") + "."]] }]},

europe: { resume: "Complément : de la BSO à la reconnaissance, les dates et les noms qui comptent.", blocs: [
  { id: "eu-dates", t: "Les grandes dates", an: ["p9"],
    h: tab(["Date", "Événement"], [
      ["<b>1917</b>", "<b>BSO</b> à Londres (Littlejohn). <b>Lavezzari</b> découvre l'ostéopathie à Nice."],
      ["<b>1951</b>", "Premiers cours en France : <b>Paul Geny</b>."],
      ["<b>6 janvier 1962</b>", "Manipulation vertébrale réservée aux <b>médecins</b>."],
      ["<b>1964</b>", "Arrivée du <b>crânien</b> : Brookes, Magoun, Frymann, Schooley."],
      ["<b>1965</b>", "L'école de Geny part à <b>Londres</b>, puis à Maidstone."],
      ["<b>1966</b>", "Genève : Christian <b>Trédaniel</b> crée le terme « <b>étiopathie</b> »."],
      ["<b>1973</b>", "<b>AFDO</b>, association de défense, avec Paul Chauffour."],
      ["<b>23 avril 1981</b>", "<b>ROF</b>, Registre des ostéopathes de France (R. Perronneaud-Ferré)."],
      ["<b>1982</b>", "Université de <b>Bobigny</b>, doyen Pierre Cornillot."],
      ["<b>Vers 1985</b>", "« Période des <b>charrettes</b> » : plaintes en série pour exercice illégal de la médecine."],
      ["<b>1993</b>", "<b>Grande-Bretagne</b> : profession reconnue, acte signé par Elisabeth II."],
      ["<b>1997</b>", "Rapport <b>Lannoye</b> au Parlement européen."]]),
    n: [["corr", "1962 : un <b>arrêté</b> ministériel (article 2), pas un décret."]] },
  { id: "eu-precurseurs", t: "Lavezzari, Weaver et les débuts",
    h: ul(["<b>1902</b> : premiers praticiens de Kirksville en Angleterre.", "<b>1913</b> : « Manuel d'ostéopathie pratique », de <b>Moutin</b> et <b>Mann</b>, premier livre en France.",
      "<b>Robert Lavezzari</b>, chef de service à l'hôpital de <b>Nice</b> : il apprend par lettres avec <b>Florence Gair</b>, élève de Still, et fonde la <b>SFO</b> en 1952.",
      "<b>1931</b> : <b>Charlotte Weaver</b>, psychiatre et ostéopathe, exerce à Paris ; elle parle de « <b>vertèbres crâniennes</b> »."]),
    n: [["verif", "Livre de Lavezzari « Une nouvelle méthode clinique et thérapeutique, l'ostéopathie » : 1930 dans le cours, 1949 dans les catalogues. SFO : Société française d'ostéopathie. " + lien("https://www.sf-osteopathie.fr/histoire-de-la-sfo/", "Histoire de la SFO") + "."]] },
  { id: "eu-geny", t: "Paul Geny et son école", an: ["p10"],
    h: ul(["<b>Kinésithérapeute</b> (1912-1996), directeur d'une école parisienne en 1945.", "Il se forme avec le <b>Dr Sterling</b> et <b>Tom Dummer</b>.", "<b>1951</b> : premiers cours de l'<b>EFO</b>, École française d'ostéopathie.",
      "<b>Cinq procès</b> pour exercice illégal de la médecine : l'école part à <b>Londres</b> en décembre <b>1965</b>.", "Elle devient l'école européenne (<b>EEO</b>), à <b>Maidstone</b>, ouverte aux kinésithérapeutes français.", "Il forme Barillon, Peyralade, Quéguiner et Josse."]) },
  { id: "eu-reconnaissance", t: "Des procès à la reconnaissance",
    h: ul(["<b>1985</b>, Grenoble : <b>Barral</b>, Descotes et Prat convoqués pour un dispensaire qui soigne gratuitement des enfants handicapés.", "La reconnaissance des <b>patients</b> et la presse font gagner les procès : relaxes, franc symbolique.",
      "<b>1986</b> : les ostéopathes paient la <b>TVA</b>.", "<b>1987</b> : <b>Collégiale académique</b>, des standards communs d'enseignement et d'examen."]) },
  { id: "eu-dolto", t: "Boris Dolto",
    h: ul(["Né en <b>Crimée</b> en <b>1899</b>, exilé après la révolution de 1917 ; tourneur, ajusteur, mineur, ouvrier chez Renault.", "Pionnier de la <b>kinésithérapie</b>, le « traitement par le mouvement ».", "Naturalisé en 1929 ; dirige dès <b>1931</b> l'École française d'orthopédie et de massokinésithérapie. Mort en <b>1981</b>."]),
    n: [["verif", "« Émigre en France à 9 ans » dans les fiches : incompatible avec son exil après 1917."]] }]},

loi: { resume: "Complément : la loi de 2002, le décret de 2007 et ses trois articles.", blocs: [
  { id: "lo-textes", t: "Les textes", an: ["p11"],
    h: tab(["Texte", "Contenu"], [
      ["<b>Loi n° 2002-303 du 4 mars 2002</b> (Kouchner), art. 75", "Reconnaît le <b>titre</b> d'ostéopathe, ouvert aux non-médecins."],
      ["<b>Décret n° 2007-435 du 25 mars 2007</b>", "<b>Actes</b> et conditions d'exercice."],
      ["<b>Décrets de septembre 2014</b>", "<b>Agrément</b> des écoles : 76 recensées en 2014, <b>23</b> agréées au 1er septembre 2015."]]),
    n: [["hors", "Texte du décret de 2007 : " + lien("https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000462001", "Légifrance") + "."]] },
  { id: "lo-articles", t: "Le décret de 2007 en trois articles", an: ["p12"],
    h: tab(["Article", "Contenu"], [
      ["<b>Article 1</b> : que faire ?", "Prévenir ou traiter des <b>troubles fonctionnels</b>, jamais une pathologie organique. Gestes <b>manuels</b>, <b>externes</b>, non instrumentaux, <b>non forcés</b>."],
      ["<b>Article 2</b> : quand orienter ?", "Vers un <b>médecin</b> si les symptômes l'exigent, <b>persistent</b> ou <b>s'aggravent</b>, ou dépassent ses compétences."],
      ["<b>Article 3</b> : que ne pas faire ?", "<b>Interdits</b> : manipulations gynéco-obstétricales, touchers pelviens.<br><b>Après diagnostic médical</b> : crâne, face et rachis du nourrisson de moins de <b>6 mois</b> ; rachis <b>cervical</b>."]]),
    n: [["piege", "Rachis cervical : pas interdit, mais soumis à un diagnostic médical sans contre-indication."], ["corr", "Ces articles sont ceux du décret de 2007, et non de la loi Kouchner elle-même."]] }]},

fluides: { resume: "Complément du polycopié : les liquides du corps, leur circulation et la palpation.", blocs: [
  { id: "fl-compartiments", t: "Les compartiments liquidiens", an: ["p13"],
    h: tab(["Compartiment", "Part", "Ions principaux"], [
      ["<b>Intracellulaire</b>", "<b>2/3</b>", "Potassium, phosphates"], ["<b>Extracellulaire</b>", "<b>1/3</b>", "Sodium, chlorure"]])
      + `<p>Extracellulaire = <b>plasma</b> (riche en protéines), liquide <b>interstitiel</b>, liquides <b>transcellulaires</b> (LCR, sécrétions).</p>`,
    n: [["verif", "Le cours donne 70 % du poids du corps en liquides ; chez l'adulte, l'eau représente 50 à 60 %. " + lien("https://www.ncbi.nlm.nih.gov/books/NBK482447/", "StatPearls, Body Fluids") + "."]] },
  { id: "fl-circulation", t: "Échanges et circulation",
    h: ul(["Capillaire : la pression <b>hydrostatique</b> fait sortir l'eau, la pression <b>oncotique</b> (albumine) la retient.", "Équilibre <b>osmotique</b> : l'eau va du milieu le moins concentré vers le plus concentré.",
      "Équilibre <b>acido-basique</b> : tampons, <b>poumon</b>, <b>rein</b>.", "Retour veineux et lymphatique : la pompe principale est le <b>diaphragme</b>.", "Lymphe : tête, cou et membre supérieur <b>droits</b> vers la veine subclavière <b>droite</b>, tout le reste à <b>gauche</b>."]) },
  { id: "fl-fulcrum", t: "Fulcrum, palpation et énergie",
    h: ul(["<b>Fulcrum</b> : point d'appui. Fulcrum de Sutherland : jonction de la <b>faux du cerveau</b> et de la <b>tente du cervelet</b>, sur le sinus droit.", "<b>Fluctuation</b> : mouvement d'un fluide dans une cavité.",
      "Les mains de l'ostéopathe servent de fulcrum : un « <b>contact respectueux</b> ».", "Palpation : une perception variable, une interaction entre celui qui touche et celui qui est touché ; garder la <b>culture du doute</b>.", "Formes d'énergie : mécanique, électrique, chimique, thermique."]) }]},

crac: { resume: "Complément du polycopié : d'où vient le bruit d'une manipulation.", blocs: [
  { id: "cr-mecanisme", t: "Le mécanisme du crac", an: ["p14"],
    h: ol(["Repos : le liquide synovial assure <b>cohésion</b>, lubrification et trophicité.", "<b>Traction</b> : le volume augmente, la pression baisse (loi de <b>Boyle-Mariotte</b>).", "Seuil : <b>pression de vapeur saturante</b>, des <b>bulles</b> se forment (<b>cavitation</b>).", "Bruit, puis remise en tension de la capsule.", "<b>Période réfractaire</b> : pas de nouveau crac."])
      + `<p>Effet recherché : une action <b>réflexe</b> neuro-vasculaire, orthosympathique.</p>`,
    n: [["piege", "Cavitation : par <b>baisse de pression</b>. Ébullition : par hausse de température."],
      ["verif", "Le cours attribue le premier bruit à l'implosion de la bulle ; une étude en IRM (2015) le situe à la <b>formation</b> de la cavité. " + lien("https://doi.org/10.1371/journal.pone.0119470", "Kawchuk et coll., PLoS One") + ".", "irm"]] }]}
};
})();
