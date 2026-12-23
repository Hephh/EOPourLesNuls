/* Histoire et concept de l'ostéopathie (P2) : lexique. Les mots de ce fichier sont soulignés dans les fiches, les annales et les corrections ;
   un appui ouvre la définition. { id, ch, t: terme, v: formes reconnues dans le texte, d: définition, m: mnémotechnique, s: plus simple,
   a: autrement }. Une forme n'appartient qu'à un terme. Sigles (majuscules) reconnus tels quels ; les autres mots acceptent la majuscule
   initiale et le pluriel en s (sinon : forme plurielle à part). Chargé aussi par la recherche Ctrl K de l'accueil. H.aides : à partir de s et a. */
(function () {
"use strict";
const H = window.HISTOIRE;
if (!H) return;
H.lexique = [
/* ------------------------------------------------------------ still */
{ id: "aso", ch: "still", t: "ASO (American School of Osteopathy)", v: ["American School of Osteopathy", "ASO"], d: "Première école d'ostéopathie, fondée par Still le 10 mai 1892 à Kirksville (Missouri).", s: "L'école de Still." },
{ id: "kirksville", ch: "still", t: "Kirksville", v: ["Kirksville"], d: "Ville du Missouri où Still fonde l'ASO en 1892 et où il meurt en 1917.", s: "La ville de la première école d'ostéopathie." },
{ id: "macon", ch: "still", t: "Macon (Missouri)", v: ["Macon"], d: "Ville du Missouri où, selon le cours, Still découvre l'ostéopathie le 22 juin 1874 à 10 heures (écrite « Mâcon » dans les annales).", s: "La chambre du 22 juin 1874." },
{ id: "jonesville", ch: "still", t: "Jonesville", v: ["Jonesville"], d: "Ville de Virginie où naît Still, le 6 août 1828." },
{ id: "banniere", ch: "still", t: "Bannière de l'ostéopathie", v: ["bannière de l'ostéopathie", "bannière"], d: "Image choisie par Still pour annoncer la naissance de l'ostéopathie, le 22 juin 1874, par rapport à la bannière du drapeau américain." },
{ id: "pole-raison", ch: "still", t: "Pôle de la raison", v: ["pôle de la raison"], d: "Endroit où Still se dit atteint le 22 juin 1874 (« dome of reason ») : une révélation de l'esprit, et non du cœur.", s: "Une idée soudaine, dans la tête." },
{ id: "ecureuil", ch: "still", t: "Écureuil", v: ["écureuil"], d: "Animal disséqué par Still dans l'enfance ; symbole de l'ostéopathie.", m: "Écureuil = emblème." },
{ id: "old-doctor", ch: "still", t: "The Old Doctor", v: ["The Old Doctor", "Old Doctor"], d: "Surnom de Still : le vieux docteur." },
{ id: "abolitionniste", ch: "still", t: "Abolitionniste", v: ["abolitionniste"], d: "Partisan de la suppression de l'esclavage ; point commun entre Still et Lincoln.", s: "Contre l'esclavage." },
{ id: "smith", ch: "still", t: "William Smith", v: ["William Smith"], d: "Aide Still à fonder l'ASO, y enseigne et en devient le premier diplômé." },
/* ------------------------------------------------------------ siècle stillien */
{ id: "siecle-stillien", ch: "siecle", t: "Siècle stillien", v: ["siècle stillien"], d: "Période de la vie de Still (1828-1917) et de ses événements : conquête de l'Ouest, guerre de Sécession, médecine héroïque." },
{ id: "pionnier", ch: "siecle", t: "Pionnier", v: ["pionnier"], d: "Fermier, agriculteur ou chasseur parti vers l'Ouest : individualiste, force de la nature, à l'esprit religieux.", s: "Un colon qui s'installe sur des terres nouvelles." },
{ id: "frontiere", ch: "siecle", t: "Frontière de peuplement", v: ["frontière de peuplement"], d: "Ligne de démarcation en mouvement permanent entre les territoires défrichés à l'Est et les espaces vierges à l'Ouest.", s: "La limite, toujours repoussée, des terres habitées par les colons." },
{ id: "defriche", ch: "siecle", t: "Défriché", v: ["défriché", "défrichés"], d: "Débarrassé de ses arbres et de ses broussailles pour être cultivé (écrit « défraichi » dans les corrigés)." },
{ id: "removal", ch: "siecle", t: "Indian Removal Act", v: ["Indian Removal Act"], d: "Loi signée en 1830 par le président Jackson, qui organise le départ forcé des peuples indiens vers l'Ouest." },
{ id: "larmes", ch: "siecle", t: "Piste des larmes", v: ["piste des larmes"], d: "Déportation des peuples indiens d'Est en Ouest, avec camps et marches forcées, dans les années 1830.", s: "L'exil forcé des peuples indiens." },
{ id: "ruee", ch: "siecle", t: "Ruée vers l'or", v: ["ruée vers l'or"], d: "Afflux de chercheurs d'or en Californie à partir de 1848 ; naissance du Far West." },
{ id: "secession", ch: "siecle", t: "Guerre de Sécession", v: ["guerre de Sécession"], d: "Guerre civile américaine (12 avril 1861 - 1865) entre le Nord abolitionniste et le Sud esclavagiste.", s: "Le Sud veut se séparer du Nord.", a: "Sécession : action de se séparer d'un État." },
{ id: "methodisme", ch: "siecle", t: "Méthodisme", v: ["méthodisme", "méthodiste"], d: "Mouvement protestant issu de l'anglicanisme, fondé en 1729 à Oxford et animé par John Wesley ; courant religieux de Still et de son père.", s: "Une façon stricte et méthodique de vivre la religion protestante." },
{ id: "anglicanisme", ch: "siecle", t: "Anglicanisme", v: ["anglicanisme"], d: "Religion officielle de l'Angleterre, séparée de Rome au XVIe siècle." },
{ id: "wesley", ch: "siecle", t: "John Wesley", v: ["John Wesley"], d: "Pasteur anglais (1703-1791), animateur du cercle d'étudiants d'Oxford à l'origine du méthodisme." },
{ id: "heroique", ch: "siecle", t: "Médecine héroïque", v: ["médecine héroïque"], d: "Médecine de Benjamin Rush : saignées, calomel, opium, whisky, morphine, quinine. Héroïque pour les patients qui la subissent et y survivent.", s: "Des traitements si violents qu'il fallait être un héros pour les supporter." },
{ id: "rush", ch: "siecle", t: "Benjamin Rush", v: ["Benjamin Rush"], d: "Médecin américain (1746-1813), initiateur de la médecine héroïque (« Rosh » dans un corrigé d'annale)." },
{ id: "saignee", ch: "siecle", t: "Saignée", v: ["saignée"], d: "Évacuation volontaire de sang, pour traiter les infections et la fièvre." },
{ id: "calomel", ch: "siecle", t: "Calomel", v: ["calomel"], d: "Chlorure de mercure, donné comme purgatif ; toxique." },
{ id: "purgatif", ch: "siecle", t: "Purgatif", v: ["purgatif"], d: "Médicament qui vide l'intestin." },
{ id: "antalgique", ch: "siecle", t: "Antalgique", v: ["antalgique"], d: "Médicament qui calme la douleur." },
{ id: "opium", ch: "siecle", t: "Opium", v: ["opium"], d: "Suc du pavot, antalgique ; la morphine en est tirée." },
{ id: "morphine", ch: "siecle", t: "Morphine", v: ["morphine"], d: "Antalgique tiré de l'opium, découvert par Sertürner (1803 selon le cours)." },
{ id: "quinine", ch: "siecle", t: "Quinine", v: ["quinine"], d: "Traitement de la fièvre et du paludisme tiré de l'écorce de quinquina, isolé en 1820." },
/* ------------------------------------------------------------ principes */
{ id: "globalite", ch: "principes", t: "Globalité", v: ["globalité"], d: "Premier principe : prendre en charge le patient dans sa totalité, et pas seulement son symptôme." },
{ id: "holisme", ch: "principes", t: "Holisme", v: ["holisme"], d: "Théorie selon laquelle l'homme est un tout indivisible, qui ne peut être expliqué par ses composantes (physiques, physiologiques, psychiques) considérées séparément.", m: "HOLisme = HOLos, entier.", s: "Le tout ne s'explique pas par ses morceaux." },
{ id: "unite", ch: "principes", t: "Unité fonctionnelle", v: ["unité fonctionnelle"], d: "Deuxième principe : le corps est un et indivisible, toutes ses structures sont reliées.", s: "Tout est lié." },
{ id: "unicite", ch: "principes", t: "Unicité", v: ["unicité"], d: "Caractère unique de chaque personne : une identité et une spécificité propres." },
{ id: "artere-regle", ch: "principes", t: "Règle de l'artère", v: ["règle de l'artère"], d: "Quatrième principe : la libre circulation du sang et de tous les fluides est la condition de la santé ; l'artère est la voie de conduction de l'énergie et de la conscience.", s: "Un tissu bien irrigué reste sain." },
{ id: "homeostasie", ch: "principes", t: "Homéostasie", v: ["homéostasie"], d: "Capacité d'un système à maintenir son équilibre de fonctionnement malgré les variations de son milieu extérieur.", m: "HoméoSTASIE = STAbilité.", s: "Rester stable quand tout change autour." },
{ id: "auto-guerison", ch: "principes", t: "Auto-guérison", v: ["auto-guérison"], d: "Cinquième principe : capacité du corps à se défendre et à se guérir quand les barrages structurels sont levés.", s: "Le corps se répare lui-même." },
{ id: "autoregulation", ch: "principes", t: "Autorégulation", v: ["autorégulation"], d: "Réglage automatique des fonctions du corps pour garder son équilibre." },
{ id: "fulcrum", ch: "principes", t: "Fulcrum", v: ["fulcrum"], d: "Point d'appui autour duquel le corps se réorganise ; les mains de l'ostéopathe peuvent en servir.", s: "Un point d'appui, comme celui d'un levier." },
{ id: "fascia", ch: "principes", t: "Fascia", v: ["fascia"], d: "Tissu conjonctif qui enveloppe et relie toutes les structures du corps ; support de l'unité pour Still.", s: "Une toile continue sous la peau et autour des organes." },
{ id: "main-eduquee", ch: "principes", t: "Main éduquée", v: ["main éduquée"], d: "Outil le mieux adapté et le plus fiable de l'ostéopathe : une main entraînée à percevoir les tissus." },
{ id: "toucher", ch: "principes", t: "Toucher ostéopathique", v: ["toucher ostéopathique"], d: "Plus grande découverte du siècle stillien selon le cours : « cette main qui pense et ce cerveau qui touche »." },
{ id: "anamnese", ch: "principes", t: "Anamnèse", v: ["anamnèse"], d: "Interrogatoire du patient : histoire de la maladie, antécédents, mode de vie." },
{ id: "dysfonction", ch: "principes", t: "Dysfonction ostéopathique", v: ["dysfonction"], d: "Trouble du fonctionnement d'une structure du corps, souvent une perte de mobilité ; objet du diagnostic ostéopathique." },
{ id: "conjugaison", ch: "principes", t: "Trou de conjugaison", v: ["trou de conjugaison"], d: "Orifice entre deux vertèbres par lequel sort le nerf spinal." },
{ id: "sciatalgie", ch: "principes", t: "Sciatalgie", v: ["sciatalgie"], d: "Douleur sur le trajet du nerf sciatique." },
/* ------------------------------------------------------------ sutherland */
{ id: "mrp", ch: "sutherland", t: "Mécanisme respiratoire primaire (MRP)", v: ["mécanisme respiratoire primaire", "MRP"], d: "Concept de Sutherland : mouvement rythmique involontaire à cinq composantes (motilité du système nerveux central, fluctuation du LCR, membranes de tension réciproque, os du crâne, sacrum).", m: "« Ma Foi, Mes Os Soupirent ».", s: "Une respiration lente du crâne et du sacrum, distincte de celle des poumons." },
{ id: "suture", ch: "sutherland", t: "Suture", v: ["suture"], d: "Articulation entre deux os du crâne." },
{ id: "biseau", ch: "sutherland", t: "Biseauté", v: ["biseautée", "biseauté"], d: "Taillé en oblique : les bords du temporal glissent l'un sur l'autre, comme les ouïes d'un poisson.", s: "Coupé en pente." },
{ id: "sphenosquameuse", ch: "sutherland", t: "Portion sphéno-squameuse", v: ["sphéno-squameuse"], d: "Zone de contact entre l'écaille du temporal (squama) et la grande aile du sphénoïde ; observée par Sutherland." },
{ id: "temporal", ch: "sutherland", t: "Os temporal", v: ["temporal"], d: "Os pair de la paroi latérale et de la base du crâne ; ses bords biseautés inspirent Sutherland." },
{ id: "motilite", ch: "sutherland", t: "Motilité", v: ["motilité"], d: "Capacité d'un tissu à se mouvoir de lui-même ; première composante du MRP.", s: "Un mouvement qui vient de l'intérieur.", a: "Mobilité : être déplacé. Motilité : bouger par soi-même." },
{ id: "lcr", ch: "sutherland", t: "Liquide céphalo-rachidien (LCR)", v: ["liquide céphalo-rachidien", "LCR"], d: "Liquide qui baigne l'encéphale et la moelle ; sa fluctuation est la deuxième composante du MRP." },
{ id: "fluctuation", ch: "sutherland", t: "Fluctuation", v: ["fluctuation"], d: "Mouvement d'un fluide contenu dans une cavité." },
{ id: "membranes", ch: "sutherland", t: "Membranes de tension réciproque", v: ["membranes de tension réciproque"], d: "Replis de la dure-mère (faux du cerveau, tente du cervelet) et leur prolongement jusqu'au sacrum ; troisième composante du MRP.", s: "Des tentures tendues dans le crâne : tirer d'un côté agit de l'autre." },
{ id: "sacrum", ch: "sutherland", t: "Sacrum", v: ["sacrum"], d: "Os impair à la base de la colonne ; mobilité involontaire entre les deux iliaques, cinquième composante du MRP." },
{ id: "digon", ch: "sutherland", t: "Dig on", v: ["Dig on"], d: "« Creuser encore » : devise de Still reprise par Sutherland." },
{ id: "cranialbowl", ch: "sutherland", t: "The Cranial Bowl", v: ["The Cranial Bowl", "Cranial Bowl"], d: "Livre de Sutherland, 1939 : « la coupe crânienne »." },
{ id: "biodynamique", ch: "sutherland", t: "Biodynamique", v: ["biodynamique"], d: "Approche crânienne issue des derniers travaux de Sutherland, reprise par James Jealous." },
/* ------------------------------------------------------------ littlejohn */
{ id: "physiologie", ch: "littlejohn", t: "Physiologie", v: ["physiologie"], d: "Science du fonctionnement du corps ; approche de Littlejohn (la fonction gouverne la structure)." },
{ id: "biomecanique", ch: "littlejohn", t: "Biomécanique", v: ["biomécanique"], d: "Étude des forces et des mouvements du corps ; pour Wernham, le lien entre l'anatomie de Still et la physiologie de Littlejohn." },
{ id: "tog", ch: "littlejohn", t: "TOG (traitement ostéopathique général)", v: ["traitement ostéopathique général", "TOG"], d: "Traitement rythmé de tout le corps, dont Wernham est le père fondateur." },
{ id: "ajustement", ch: "littlejohn", t: "Ajustement", v: ["ajustement"], d: "Pour Wernham, clé du traitement : adapter le corps dans son ensemble, au lieu de corriger une lésion isolée." },
{ id: "bso", ch: "littlejohn", t: "BSO (British School of Osteopathy)", v: ["British School of Osteopathy", "BSO"], d: "École fondée par Littlejohn à Londres en 1917." },
/* ------------------------------------------------------------ europe */
{ id: "efo", ch: "europe", t: "EFO (École française d'ostéopathie)", v: ["École française d'ostéopathie", "EFO"], d: "École de Paul Geny (1951), transférée à Londres en 1965." },
{ id: "maidstone", ch: "europe", t: "Maidstone", v: ["Maidstone"], d: "Ville du Kent (Angleterre) où s'installe l'école européenne d'ostéopathie, ouverte aux kinésithérapeutes français." },
{ id: "etiopathie", ch: "europe", t: "Étiopathie", v: ["étiopathie"], d: "Terme créé par Christian Trédaniel (1966) pour remplacer « ostéopathie » : recherche de la cause des troubles." },
{ id: "rof", ch: "europe", t: "ROF (Registre des ostéopathes de France)", v: ["Registre des ostéopathes de France", "ROF"], d: "Registre professionnel créé le 23 avril 1981 ; président : R. Perronneaud-Ferré." },
{ id: "sfo", ch: "europe", t: "SFO (Société française d'ostéopathie)", v: ["Société française d'ostéopathie", "SFO"], d: "Société fondée par Robert Lavezzari à Paris en 1952." },
{ id: "charrettes", ch: "europe", t: "Période des charrettes", v: ["période des charrettes"], d: "Années 1980 : plaintes et procès en série contre les ostéopathes, pour exercice illégal de la médecine." },
/* ------------------------------------------------------------ loi */
{ id: "kouchner", ch: "loi", t: "Loi Kouchner", v: ["loi Kouchner"], d: "Loi n° 2002-303 du 4 mars 2002 sur les droits des malades ; son article 75 reconnaît le titre d'ostéopathe." },
{ id: "fonctionnel", ch: "loi", t: "Trouble fonctionnel", v: ["trouble fonctionnel", "troubles fonctionnels"], d: "Trouble du fonctionnement, sans lésion d'organe ; seul domaine d'action de l'ostéopathe." },
{ id: "organique", ch: "loi", t: "Pathologie organique", v: ["pathologie organique", "pathologies organiques"], d: "Maladie avec lésion d'un organe ; elle relève du médecin." },
{ id: "contre-indication", ch: "loi", t: "Contre-indication", v: ["contre-indication"], d: "Situation dans laquelle un geste ne doit pas être fait." },
{ id: "agrement", ch: "loi", t: "Agrément", v: ["agrément"], d: "Autorisation officielle donnée à une école par le ministère de la Santé." },
/* ------------------------------------------------------------ fluides */
{ id: "intracellulaire", ch: "fluides", t: "Liquide intracellulaire", v: ["intracellulaire"], d: "Liquide contenu dans les cellules : deux tiers des liquides du corps, riche en potassium." },
{ id: "extracellulaire", ch: "fluides", t: "Liquide extracellulaire", v: ["extracellulaire"], d: "Liquide hors des cellules : un tiers des liquides du corps (plasma, liquide interstitiel, liquides transcellulaires), riche en sodium." },
{ id: "interstitiel", ch: "fluides", t: "Liquide interstitiel", v: ["interstitiel"], d: "Liquide situé entre les cellules, hors des vaisseaux." },
{ id: "hydrostatique", ch: "fluides", t: "Pression hydrostatique", v: ["hydrostatique"], d: "Pression du liquide sur la paroi du vaisseau : elle fait sortir l'eau du capillaire." },
{ id: "oncotique", ch: "fluides", t: "Pression oncotique", v: ["oncotique"], d: "Pression due aux protéines du plasma, surtout l'albumine : elle retient l'eau dans le capillaire." },
{ id: "diaphragme", ch: "fluides", t: "Diaphragme", v: ["diaphragme"], d: "Muscle principal de la respiration ; pompe principale du retour veineux et lymphatique." },
/* ------------------------------------------------------------ crac */
{ id: "cavitation", ch: "crac", t: "Cavitation", v: ["cavitation"], d: "Formation de bulles de vapeur dans un liquide dont la pression baisse, sans hausse de température.", s: "Un liquide qui « bout » à froid parce que la pression chute." },
{ id: "vapeur-saturante", ch: "crac", t: "Pression de vapeur saturante", v: ["pression de vapeur saturante"], d: "Pression en dessous de laquelle un liquide passe à l'état de vapeur ; seuil du crac articulaire." },
{ id: "synovial", ch: "crac", t: "Liquide synovial", v: ["liquide synovial"], d: "Liquide de l'articulation : il nourrit le cartilage, lubrifie et maintient la cohésion des surfaces." },
{ id: "refractaire", ch: "crac", t: "Période réfractaire", v: ["période réfractaire"], d: "Temps qui suit un crac, pendant lequel l'articulation ne peut pas craquer de nouveau." }
];
/* explications alternatives de la bulle */
H.aides = {};
for (const t of H.lexique) if (t.s || t.a) H.aides[t.id] = { s: t.s || "", a: t.a || "", f: "", p: 0 };
})();
