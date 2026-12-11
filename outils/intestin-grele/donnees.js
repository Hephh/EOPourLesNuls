/* Intestin grêle (P2, viscéral) : cartes, quiz et pathologies.
   Chargé par outils/intestin-grele.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   Contenu établi d'après les manuels d'anatomie et de physiologie (pas encore de notes de cours) : à confronter au cours.
   ch = catégorie (mêmes clés que `categories` de l'outil dans outils.js). g = étiquette : verif (point à vérifier), clin.
   Quiz : o[0] est la bonne réponse (les propositions sont mélangées à l'affichage). Les id ne changent jamais :
   ils servent de clé à la progression et à la répétition espacée du site. */
window.GRELE = {
id: "intestin-grele",
titre: "Intestin grêle",

chapitres: {
  anatomie: "Anatomie et rapports",
  vaisseaux: "Vascularisation et innervation",
  paroi: "Paroi et défenses",
  fonction: "Absorption et motricité",
  clinique: "Clinique"
},

etiquettes: {
  verif: "Point à vérifier",
  clin: "Complément · clinique"
},

/* Exercices variés du mode apprentissage : ordres, associations (cibles de schéma : aucune pour l'instant) */
exercices: {
"ordres": [
{"id": "o-trajet", "b": "anatomie", "titre": "Du pylore au côlon", "items": ["Pylore", "Duodénum", "Angle duodéno-jéjunal", "Jéjunum", "Iléon", "Valvule iléo-cæcale", "Cæcum"]},
{"id": "o-surface", "b": "paroi", "titre": "Les reliefs de la muqueuse, du plus grand au plus petit", "items": ["Plis circulaires", "Villosités", "Microvillosités (bordure en brosse)"]},
{"id": "o-lymphe", "b": "vaisseaux", "titre": "Le trajet de la lymphe du grêle", "items": ["Chylifère de la villosité", "Nœuds lymphatiques mésentériques", "Citerne du chyle", "Canal thoracique", "Veine sous-clavière gauche"]},
{"id": "o-eau", "b": "absorption", "titre": "L'eau du tube digestif, de l'arrivée aux selles", "items": ["Environ 9 L par jour arrivent", "Le grêle en absorbe environ 7,5 L", "Le côlon reçoit environ 1,5 L", "Les selles en gardent 100 à 200 mL"]}
],
"paires": [
{"id": "p-jej-ile", "b": "anatomie", "titre": "Jéjunum ou iléon : associez chaque trait", "paires": [["Jéjunum", "Plis circulaires nombreux et hauts"], ["Iléon", "Plaques de Peyer"], ["Jéjunum", "1 à 2 rangées d'arcades, vasa recta longs"], ["Iléon", "3 à 5 rangées d'arcades, vasa recta courts"]]},
{"id": "p-cellules", "b": "paroi", "titre": "Associez chaque cellule à son rôle", "paires": [["Entérocyte", "Absorption"], ["Cellule caliciforme", "Mucus"], ["Cellule de Paneth", "Lysozyme et défensines"], ["Cellule M", "Présente les antigènes aux plaques de Peyer"]]},
{"id": "p-sites", "b": "absorption", "titre": "Associez chaque nutriment à son lieu d'absorption", "paires": [["Fer", "Duodénum"], ["Folates (B9)", "Jéjunum"], ["Vitamine B12", "Iléon terminal"], ["Sels biliaires", "Iléon terminal"]]},
{"id": "p-motricite", "b": "motricite", "titre": "Associez chaque mouvement à son rôle", "paires": [["Segmentation", "Mélanger le chyme"], ["Péristaltisme", "Faire avancer le chyme"], ["Complexe moteur migrant", "Nettoyer le grêle entre les repas"], ["Frein iléal", "Ralentir la vidange de l'estomac"]]}
],
"legendes": []
},

/* « Pourquoi ? » du mode apprentissage : [question, réponse modèle] par bloc */
pourquoi: {
  "anatomie": ["Pourquoi le jéjuno-iléon est-il si mobile, alors que le duodénum est fixé ?", "Il est entièrement entouré de péritoine et suspendu par le mésentère, un long repli fixé en arrière par une racine courte (environ 15 cm) : les anses peuvent se déplacer. Le duodénum, lui, est plaqué contre la paroi postérieure."],
  "mesentere": ["Pourquoi la racine du mésentère est-elle oblique ?", "Elle va de l'angle duodéno-jéjunal, à gauche de L2, jusqu'à l'angle iléo-cæcal, dans la fosse iliaque droite : elle descend donc en bas et à droite."],
  "vaisseaux": ["Pourquoi une douleur du grêle est-elle ressentie autour du nombril ?", "Le grêle dérive de l'intestin moyen : ses fibres de la douleur arrivent au même étage de la moelle (environ T10) que la peau de la région ombilicale."],
  "paroi": ["Pourquoi l'intestin grêle a-t-il une si grande surface d'absorption ?", "Les plis circulaires, les villosités et les microvillosités multiplient la surface d'environ 600 fois par rapport à un tube lisse."],
  "absorption": ["Pourquoi une atteinte de l'iléon terminal peut-elle donner une anémie ?", "La vitamine B12, liée au facteur intrinsèque, ne s'absorbe que dans l'iléon terminal : s'il est malade ou retiré, la B12 manque, d'où une anémie."],
  "motricite": ["Pourquoi un repas gras ralentit-il la vidange de l'estomac ?", "Les graisses qui arrivent dans l'iléon déclenchent le frein iléal (GLP-1, PYY) : la vidange gastrique et le transit ralentissent, ce qui laisse le temps de digérer."],
  "defenses": ["Pourquoi l'iléon contient-il plus de bactéries que le jéjunum ?", "Il est plus loin de l'acidité de l'estomac, plus proche du côlon, et le contenu y avance plus lentement : les bactéries ont le temps de s'y multiplier."]
},

/* ---------- Cartes : question au recto, réponse au verso ---------- */
cartes: [
/* Anatomie et rapports */
{id: "k-def", ch: "anatomie", q: "Les 3 parties de l'intestin grêle ?", a: "Duodénum (fixé contre la paroi postérieure)\nJéjunum\nIléon\nJéjunum et iléon forment le jéjuno-iléon, mobile."},
{id: "k-limites", ch: "anatomie", q: "Où commence et où finit le jéjuno-iléon ?", a: "Il commence à l'angle duodéno-jéjunal (angle de Treitz, à gauche de L2) et se termine à la valvule iléo-cæcale, dans la fosse iliaque droite."},
{id: "k-longueur", ch: "anatomie", q: "Longueur et répartition du jéjuno-iléon ?", a: "Environ 6 m (moins sur le vivant, grâce au tonus des muscles).\nJéjunum : les 2/5 proximaux. Iléon : les 3/5 distaux."},
{id: "k-place", ch: "anatomie", q: "Où se trouvent les anses jéjunales et iléales ?", a: "Jéjunum : en haut et à gauche, anses plutôt horizontales.\nIléon : en bas et à droite, et dans le pelvis, anses plutôt verticales.", t: "Le grêle descend de la gauche du nombril vers la fosse iliaque droite."},
{id: "k-jej-ile", ch: "anatomie", q: "Jéjunum ou iléon : comment les distinguer ?", a: "Jéjunum : plus large, paroi plus épaisse, plus rouge, plis circulaires nombreux, 1 à 2 rangées d'arcades, vasa recta longs.\nIléon : plus étroit, paroi plus fine, plis rares, 3 à 5 rangées d'arcades, vasa recta courts, plaques de Peyer, mésentère plus graisseux."},
{id: "k-peritoine", ch: "anatomie", q: "Le jéjuno-iléon est-il rétropéritonéal ?", a: "Non : il est intrapéritonéal, entièrement entouré de péritoine et suspendu par le mésentère."},
{id: "k-racine", ch: "anatomie", q: "La racine du mésentère : trajet et longueur ?", a: "Environ 15 cm, oblique en bas et à droite : de l'angle duodéno-jéjunal (à gauche de L2) à l'angle iléo-cæcal (fosse iliaque droite)."},
{id: "k-racine-croise", ch: "anatomie", q: "Ce que croise la racine du mésentère ?", a: "D3, l'aorte, la veine cave inférieure, l'uretère droit, les vaisseaux gonadiques droits et le muscle psoas droit."},
{id: "k-mesentere-contenu", ch: "anatomie", q: "Que contient le mésentère ?", a: "Les vaisseaux mésentériques supérieurs et leurs branches, des vaisseaux et nœuds lymphatiques, des nerfs et de la graisse."},
{id: "k-meckel", ch: "anatomie", q: "Le diverticule de Meckel : origine et règle des 2 ?", a: "Reste du canal vitellin (omphalo-mésentérique), sur l'iléon.\nEnviron 2 % de la population, à environ 60 cm (2 pieds) de la valvule iléo-cæcale, environ 5 cm (2 pouces) de long ; peut contenir 2 types de muqueuse ectopique (gastrique, pancréatique)."},

/* Vascularisation et innervation */
{id: "k-ams", ch: "vaisseaux", q: "Quelle artère vascularise le jéjuno-iléon ?", a: "L'artère mésentérique supérieure, par ses artères jéjunales et iléales."},
{id: "k-ams-origine", ch: "vaisseaux", q: "Origine et trajet de l'artère mésentérique supérieure ?", a: "Face antérieure de l'aorte, en L1, juste sous le tronc cœliaque. Elle passe derrière le col du pancréas, puis devant D3, et descend dans le mésentère."},
{id: "k-ams-territoire", ch: "vaisseaux", q: "Territoire de l'artère mésentérique supérieure ?", a: "L'intestin moyen : du duodénum après la papille jusqu'aux 2/3 droits du côlon transverse (grêle, cæcum, appendice, côlon ascendant)."},
{id: "k-arcades", ch: "vaisseaux", q: "Arcades et vasa recta ?", a: "Les artères jéjunales et iléales s'unissent en arcades, d'où partent les vasa recta, artères droites qui gagnent la paroi.\nJéjunum : 1 à 2 rangées, vasa recta longs. Iléon : 3 à 5 rangées, vasa recta courts."},
{id: "k-veine", ch: "vaisseaux", q: "Drainage veineux du grêle ?", a: "Veines jéjunales et iléales → veine mésentérique supérieure → veine porte (avec le tronc spléno-mésaraïque, derrière le col du pancréas) → foie."},
{id: "k-lymphe", ch: "vaisseaux", q: "Trajet de la lymphe du grêle ?", a: "Chylifère de la villosité → nœuds mésentériques → citerne du chyle → canal thoracique → veine sous-clavière gauche."},
{id: "k-nerfs", ch: "vaisseaux", q: "Innervation du grêle ?", a: "Parasympathique (nerf vague) : stimule la motricité et les sécrétions.\nSympathique (nerfs splanchniques, ganglion mésentérique supérieur) : les freine.\nSystème nerveux entérique : plexus myentérique (Auerbach, motricité) et sous-muqueux (Meissner, sécrétions)."},
{id: "k-douleur", ch: "vaisseaux", q: "Où est ressentie une douleur viscérale du grêle ?", a: "Autour de l'ombilic : le grêle dérive de l'intestin moyen (dermatome T10)."},

/* Paroi et défenses */
{id: "k-couches", ch: "paroi", q: "Les 4 couches de la paroi du grêle ?", a: "Muqueuse\nSous-muqueuse\nMusculeuse : circulaire en dedans, longitudinale en dehors\nSéreuse (péritoine viscéral)"},
{id: "k-surface", ch: "paroi", q: "Les 3 reliefs qui augmentent la surface d'absorption ?", a: "Plis circulaires (valvules conniventes) : × 3\nVillosités : × 10\nMicrovillosités (bordure en brosse) : × 20\nSoit environ × 600.", t: "3 × 10 × 20 = 600."},
{id: "k-plis", ch: "paroi", q: "Où les plis circulaires sont-ils les plus nombreux ?", a: "Dans le jéjunum. Ils se raréfient dans l'iléon et disparaissent dans l'iléon terminal."},
{id: "k-villo", ch: "paroi", q: "Que contient une villosité ?", a: "Un réseau de capillaires sanguins (sucres, acides aminés → veine porte) et un chylifère central (chylomicrons → lymphe)."},
{id: "k-cellules", ch: "paroi", q: "Les cellules de l'épithélium du grêle ?", a: "Entérocytes (absorption), cellules caliciformes (mucus), cellules de Paneth (lysozyme, défensines), cellules entéro-endocrines (hormones), cellules souches des cryptes."},
{id: "k-renouv", ch: "paroi", q: "En combien de temps l'épithélium du grêle se renouvelle-t-il ?", a: "En 3 à 5 jours environ, à partir des cellules souches des cryptes de Lieberkühn."},
{id: "k-peyer", ch: "paroi", q: "Les plaques de Peyer ?", a: "Amas de tissu lymphoïde, surtout dans l'iléon, sur le bord opposé au mésentère. Les cellules M leur présentent les antigènes du contenu intestinal."},
{id: "k-iga", ch: "paroi", q: "Quel anticorps protège la muqueuse du grêle ?", a: "Les IgA sécrétoires, déversées dans la lumière de l'intestin."},
{id: "k-microbiote", ch: "paroi", q: "Où le grêle contient-il le plus de bactéries ?", a: "Dans l'iléon distal, près du côlon. Le jéjunum en contient peu : acidité gastrique, transit rapide, complexe moteur migrant."},

/* Absorption et motricité */
{id: "k-sites", ch: "fonction", q: "Lieu d'absorption : fer, folates, vitamine B12, sels biliaires ?", a: "Fer (et calcium) : duodénum\nFolates (B9) : jéjunum\nVitamine B12 et sels biliaires : iléon terminal"},
{id: "k-b12", ch: "fonction", q: "Que faut-il pour absorber la vitamine B12 ?", a: "Le facteur intrinsèque des cellules pariétales de l'estomac, puis un iléon terminal sain."},
{id: "k-jejunum-abs", ch: "fonction", q: "Où sont absorbés la plupart des sucres, acides aminés et lipides ?", a: "Dans le duodénum et surtout le jéjunum."},
{id: "k-eau", ch: "fonction", q: "Bilan de l'eau dans le tube digestif ?", a: "Environ 9 L par jour (2 L de boissons et d'aliments + 7 L de sécrétions). Le grêle en absorbe environ 7,5 L ; le côlon reçoit environ 1,5 L ; les selles en gardent 100 à 200 mL."},
{id: "k-eau-mec", ch: "fonction", q: "Comment l'eau est-elle absorbée ?", a: "Passivement, par osmose : elle suit le sodium et les nutriments absorbés."},
{id: "k-transport", ch: "fonction", q: "Transporteurs des sucres dans l'entérocyte ?", a: "Glucose et galactose : SGLT1, avec le sodium.\nFructose : GLUT5.\nSortie vers le sang : GLUT2."},
{id: "k-segmentation", ch: "fonction", q: "Segmentation et péristaltisme ?", a: "Segmentation : contractions circulaires sur place, qui mélangent le chyme.\nPéristaltisme : contraction en amont et relâchement en aval, qui font avancer le chyme."},
{id: "k-cmm", ch: "fonction", q: "Le complexe moteur migrant ?", a: "Entre les repas, une onde de contractions parcourt l'estomac et le grêle toutes les 90 à 120 min environ (motiline) : elle nettoie le grêle de ses débris et de ses bactéries."},
{id: "k-frein", ch: "fonction", q: "Le frein iléal ?", a: "Des graisses ou nutriments qui atteignent l'iléon libèrent GLP-1 et PYY : la vidange de l'estomac et le transit ralentissent."},
{id: "k-transit", ch: "fonction", q: "Durée du passage dans le grêle ?", a: "Quelques heures : environ 2 à 6 h."},
{id: "k-valvule", ch: "fonction", q: "Rôles de la valvule iléo-cæcale (de Bauhin) ?", a: "Limiter le reflux du contenu et des bactéries du côlon vers l'iléon, et régler le passage vers le cæcum : elle s'ouvre après un repas (réflexe gastro-iléal) et se ferme quand le cæcum est distendu."},

/* Clinique */
{id: "k-crohn", ch: "clinique", g: "clin", q: "Maladie de Crohn : localisation la plus fréquente et signes ?", a: "L'iléon terminal. Douleurs de la fosse iliaque droite, diarrhée chronique, amaigrissement, fièvre, fatigue ; carence en B12 possible."},
{id: "k-occlusion", ch: "clinique", g: "clin", q: "Occlusion du grêle : signes et cause la plus fréquente ?", a: "Douleurs par crises, vomissements précoces, arrêt des matières et des gaz, ventre distendu. Cause la plus fréquente : brides (adhérences après une chirurgie abdominale)."},
{id: "k-ischemie", ch: "clinique", g: "clin", q: "Ischémie mésentérique aiguë : le signe qui doit alerter ?", a: "Une douleur abdominale brutale et intense, disproportionnée par rapport à un ventre encore souple, chez une personne âgée ou en fibrillation atriale. Urgence absolue."},
{id: "k-invagination", ch: "clinique", g: "clin", q: "Invagination intestinale aiguë du nourrisson ?", a: "Le plus souvent iléo-colique, entre environ 3 mois et 3 ans : crises de pleurs avec pâleur, refus du biberon, vomissements, puis sang dans les selles (signe tardif). Urgence."}
],

/* ---------- Quiz ---------- */
quiz: [
/* Anatomie */
{id: "g1", b: "anatomie", ch: "anatomie", q: "Le jéjuno-iléon commence…", o: ["à l'angle duodéno-jéjunal", "au pylore", "à la papille majeure", "à la valvule iléo-cæcale"], e: "Il commence à l'angle duodéno-jéjunal (angle de Treitz), à gauche de L2."},
{id: "g2", b: "anatomie", ch: "anatomie", q: "Le jéjuno-iléon se termine…", o: ["dans la fosse iliaque droite, à la valvule iléo-cæcale", "dans la fosse iliaque gauche, au côlon sigmoïde", "à l'angle droit du côlon", "dans l'hypochondre droit"], e: "L'iléon s'abouche dans le cæcum par la valvule iléo-cæcale, dans la fosse iliaque droite."},
{id: "g3", b: "anatomie", ch: "anatomie", q: "La longueur du jéjuno-iléon est d'environ…", o: ["6 m", "25 cm", "1,5 m", "15 m"], e: "Environ 6 m, moins sur le vivant grâce au tonus des muscles. 25 cm : c'est le duodénum."},
{id: "g4", b: "anatomie", ch: "anatomie", q: "Le jéjunum représente…", o: ["les 2/5 proximaux du jéjuno-iléon", "les 3/5 proximaux", "la moitié", "les 4/5"], e: "Jéjunum : 2/5 proximaux. Iléon : 3/5 distaux."},
{id: "g5", b: "anatomie", ch: "anatomie", q: "Quelle caractéristique est celle de l'iléon ?", o: ["des plaques de Peyer", "des plis circulaires nombreux et hauts", "une paroi plus épaisse", "des vasa recta longs"], e: "Les plaques de Peyer sont surtout iléales. Les trois autres traits sont ceux du jéjunum."},
{id: "g6", b: "anatomie", ch: "anatomie", q: "Le jéjuno-iléon est…", o: ["intrapéritonéal, suspendu par le mésentère", "rétropéritonéal, comme le duodénum", "sous-péritonéal, dans le pelvis", "dépourvu de péritoine"], e: "Entièrement entouré de péritoine, il est suspendu par le mésentère : d'où sa mobilité."},
{id: "g7", b: "anatomie", ch: "anatomie", q: "Les anses iléales sont surtout situées…", o: ["en bas et à droite, et dans le pelvis", "en haut et à gauche", "dans l'hypochondre droit", "derrière l'estomac"], e: "Le jéjunum occupe le haut et la gauche, l'iléon le bas et la droite, jusque dans le pelvis."},
{id: "g8", b: "anatomie", ch: "anatomie", q: "Le diverticule de Meckel est situé…", o: ["sur l'iléon, à environ 60 cm de la valvule iléo-cæcale", "sur le jéjunum, près de l'angle duodéno-jéjunal", "sur le côlon sigmoïde", "sur D2, près de la papille"], e: "Règle des 2 : 2 % de la population, à environ 2 pieds (60 cm) de la valvule, environ 2 pouces (5 cm) de long."},
{id: "g9", b: "anatomie", ch: "anatomie", q: "Le diverticule de Meckel est un reste…", o: ["du canal vitellin (omphalo-mésentérique)", "de l'ouraque", "du canal artériel", "du canal de Wirsung"], e: "Il provient du canal vitellin, qui relie l'intestin au sac vitellin chez l'embryon."},

/* Mésentère */
{id: "g10", b: "mesentere", ch: "anatomie", q: "La racine du mésentère mesure environ…", o: ["15 cm", "6 m", "1 m", "3 cm"], e: "Une racine courte (environ 15 cm) porte un bord intestinal d'environ 6 m : le mésentère s'étale en éventail."},
{id: "g11", b: "mesentere", ch: "anatomie", q: "La racine du mésentère est orientée…", o: ["en bas et à droite", "en bas et à gauche", "horizontalement", "verticalement, sur la ligne médiane"], e: "De l'angle duodéno-jéjunal (à gauche de L2) à la fosse iliaque droite."},
{id: "g12", b: "mesentere", ch: "anatomie", q: "Quelle structure la racine du mésentère ne croise-t-elle pas ?", o: ["le rein gauche", "D3", "l'aorte", "l'uretère droit"], e: "Elle croise D3, l'aorte, la veine cave inférieure, l'uretère droit, les vaisseaux gonadiques droits et le psoas droit."},

/* Vaisseaux et nerfs */
{id: "g13", b: "vaisseaux", ch: "vaisseaux", q: "Le jéjuno-iléon est vascularisé par…", o: ["l'artère mésentérique supérieure", "le tronc cœliaque", "l'artère mésentérique inférieure", "les artères rénales"], e: "Artères jéjunales et iléales, branches de l'artère mésentérique supérieure."},
{id: "g14", b: "vaisseaux", ch: "vaisseaux", q: "L'artère mésentérique supérieure naît de l'aorte au niveau de…", o: ["L1", "T8", "L3", "L5"], e: "En L1, juste sous le tronc cœliaque. L'artère mésentérique inférieure naît en L3."},
{id: "g15", b: "vaisseaux", ch: "vaisseaux", q: "L'artère mésentérique supérieure passe…", o: ["derrière le col du pancréas, puis devant D3", "devant le pancréas, puis derrière D3", "derrière D3 et devant l'aorte", "dans le petit omentum"], e: "Derrière le col du pancréas, puis devant D3 : D3 est pris entre elle et l'aorte (pince aorto-mésentérique)."},
{id: "g16", b: "vaisseaux", ch: "vaisseaux", q: "Dans le jéjunum, les vasa recta sont…", o: ["longs, avec 1 à 2 rangées d'arcades", "courts, avec 3 à 5 rangées d'arcades", "absents", "issus directement de l'aorte"], e: "Jéjunum : peu d'arcades, vasa recta longs. Iléon : arcades multiples, vasa recta courts."},
{id: "g17", b: "vaisseaux", ch: "vaisseaux", q: "Le sang veineux du grêle rejoint le foie par…", o: ["la veine mésentérique supérieure puis la veine porte", "la veine cave inférieure", "les veines hépatiques", "le canal thoracique"], e: "Veine mésentérique supérieure → veine porte → foie : les nutriments passent d'abord par le foie."},
{id: "g18", b: "vaisseaux", ch: "vaisseaux", q: "Les chylomicrons quittent la villosité par…", o: ["le chylifère (lymphe)", "les capillaires sanguins", "la veine porte", "les vasa recta"], e: "Trop gros pour les capillaires, ils passent dans le chylifère, puis le canal thoracique."},
{id: "g19", b: "vaisseaux", ch: "vaisseaux", q: "Une douleur viscérale du grêle est ressentie…", o: ["autour de l'ombilic", "dans l'épigastre", "dans l'hypogastre", "dans l'épaule droite"], e: "Intestin moyen → région ombilicale (T10). Intestin antérieur → épigastre ; intestin postérieur → hypogastre."},
{id: "g20", b: "vaisseaux", ch: "vaisseaux", q: "Le nerf vague, sur le grêle…", o: ["stimule la motricité et les sécrétions", "freine la motricité", "ne joue aucun rôle", "transmet seulement la douleur"], e: "Parasympathique : stimule. Sympathique (nerfs splanchniques) : freine."},

/* Paroi */
{id: "g21", b: "paroi", ch: "paroi", q: "Plis circulaires, villosités et microvillosités multiplient la surface d'environ…", o: ["600 fois", "30 fois", "60 fois", "6 000 fois"], e: "× 3 (plis) × 10 (villosités) × 20 (microvillosités) = × 600."},
{id: "g22", b: "paroi", ch: "paroi", q: "La bordure en brosse correspond…", o: ["aux microvillosités des entérocytes", "aux villosités", "aux plis circulaires", "aux cryptes de Lieberkühn"], e: "Les microvillosités portent les enzymes de finition (lactase, peptidases…)."},
{id: "g23", b: "paroi", ch: "paroi", q: "Les cellules de Paneth, au fond des cryptes, produisent…", o: ["du lysozyme et des défensines", "du mucus", "de la sécrétine", "du facteur intrinsèque"], e: "Elles défendent la muqueuse contre les bactéries. Le mucus vient des cellules caliciformes."},
{id: "g24", b: "paroi", ch: "paroi", q: "L'épithélium du grêle se renouvelle en…", o: ["3 à 5 jours", "3 à 5 semaines", "3 à 5 mois", "il ne se renouvelle pas"], e: "À partir des cellules souches des cryptes : c'est l'un des tissus qui se renouvellent le plus vite."},
{id: "g25", b: "paroi", ch: "paroi", q: "Dans la musculeuse du grêle, la couche circulaire est…", o: ["interne, la longitudinale externe", "externe, la longitudinale interne", "seule présente", "oblique"], e: "Circulaire en dedans, longitudinale en dehors ; le plexus myentérique est entre les deux."},

/* Défenses */
{id: "g26", b: "defenses", ch: "paroi", q: "Les plaques de Peyer sont surtout situées…", o: ["dans l'iléon", "dans le duodénum", "dans l'estomac", "dans le côlon sigmoïde"], e: "Tissu lymphoïde de l'iléon, sur le bord opposé au mésentère."},
{id: "g27", b: "defenses", ch: "paroi", q: "Les cellules M…", o: ["présentent les antigènes de la lumière au tissu lymphoïde", "absorbent les graisses", "sécrètent le mucus", "produisent la CCK"], e: "Elles recouvrent les plaques de Peyer et y font passer les antigènes."},
{id: "g28", b: "defenses", ch: "paroi", q: "Le grêle contient le plus de bactéries…", o: ["dans l'iléon distal", "dans le duodénum", "dans le jéjunum proximal", "partout la même quantité"], e: "Le nombre de bactéries augmente du jéjunum vers l'iléon, puis encore beaucoup dans le côlon."},

/* Absorption */
{id: "g29", b: "absorption", ch: "fonction", q: "La vitamine B12 est absorbée…", o: ["dans l'iléon terminal", "dans le duodénum", "dans le jéjunum", "dans le côlon"], e: "Liée au facteur intrinsèque de l'estomac, dans l'iléon terminal."},
{id: "g30", b: "absorption", ch: "fonction", q: "Les sels biliaires sont réabsorbés…", o: ["dans l'iléon terminal", "dans le duodénum", "dans l'estomac", "dans le rectum"], e: "Puis ils retournent au foie par la veine porte : cycle entéro-hépatique."},
{id: "g31", b: "absorption", ch: "fonction", q: "Le fer est surtout absorbé…", o: ["dans le duodénum", "dans l'iléon terminal", "dans le côlon", "dans l'estomac"], e: "Duodénum et début du jéjunum, avec l'aide de l'acidité gastrique."},
{id: "g32", b: "absorption", ch: "fonction", q: "Chaque jour, le grêle absorbe environ…", o: ["7,5 L d'eau", "1,5 L d'eau", "200 mL d'eau", "20 L d'eau"], e: "Sur environ 9 L : le côlon en reçoit environ 1,5 L, les selles en gardent 100 à 200 mL."},
{id: "g33", b: "absorption", ch: "fonction", q: "L'eau est absorbée dans le grêle…", o: ["passivement, en suivant le sodium et les nutriments", "par un transporteur propre, consommant de l'ATP", "seulement dans l'iléon terminal", "seulement grâce à la bile"], e: "Par osmose : l'eau suit les solutés absorbés."},
{id: "g34", b: "absorption", ch: "fonction", q: "Le glucose entre dans l'entérocyte grâce à…", o: ["SGLT1, avec le sodium", "GLUT5", "la lipase", "l'insuline"], e: "SGLT1 (glucose, galactose) avec le sodium ; GLUT5 pour le fructose ; sortie par GLUT2."},

/* Motricité */
{id: "g35", b: "motricite", ch: "fonction", q: "La segmentation sert surtout à…", o: ["mélanger le chyme", "faire avancer le chyme", "vider l'estomac", "fermer la valvule iléo-cæcale"], e: "Des contractions sur place mélangent le chyme et l'amènent au contact de la muqueuse."},
{id: "g36", b: "motricite", ch: "fonction", q: "Le complexe moteur migrant survient…", o: ["entre les repas, environ toutes les 90 à 120 min", "pendant les repas", "seulement la nuit", "une fois par jour"], e: "À jeun, sous l'effet de la motiline : il nettoie le grêle. S'il manque, les bactéries pullulent."},
{id: "g37", b: "motricite", ch: "fonction", q: "Le frein iléal est déclenché par…", o: ["des nutriments, surtout des graisses, dans l'iléon", "l'acidité dans le duodénum", "la distension du rectum", "le jeûne"], e: "GLP-1 et PYY ralentissent alors la vidange gastrique et le transit."},
{id: "g38", b: "motricite", ch: "fonction", q: "La valvule iléo-cæcale…", o: ["limite le reflux du contenu du côlon vers l'iléon", "sécrète du mucus alcalin", "absorbe la vitamine B12", "règle la sortie de la bile"], e: "Elle protège l'iléon des bactéries du côlon et règle le passage vers le cæcum."},

/* Clinique */
{id: "g39", b: "absorption", ch: "clinique", g: "clin", q: "Après une résection de l'iléon terminal, on surveille surtout…", o: ["la vitamine B12", "le fer", "le calcium", "la vitamine C"], e: "L'iléon terminal absorbe la B12 et les sels biliaires : carence en B12, diarrhée par sels biliaires."},
{id: "g40", b: "vaisseaux", ch: "clinique", g: "clin", q: "Douleur abdominale brutale, intense, ventre souple, chez un patient en fibrillation atriale : y penser…", o: ["ischémie mésentérique aiguë", "intolérance au lactose", "maladie cœliaque", "frein iléal"], e: "Embolie dans l'artère mésentérique supérieure : douleur disproportionnée par rapport à l'examen. Urgence absolue."},
{id: "g41", b: "anatomie", ch: "clinique", g: "clin", q: "Cause la plus fréquente d'occlusion du grêle chez l'adulte ?", o: ["les brides (adhérences après une chirurgie)", "le diverticule de Meckel", "l'intolérance au lactose", "le complexe moteur migrant"], e: "Puis les hernies étranglées et les tumeurs."},
{id: "g42", b: "defenses", ch: "clinique", g: "clin", q: "La maladie de Crohn touche le plus souvent…", o: ["l'iléon terminal", "le rectum seul", "le duodénum seul", "l'œsophage"], e: "Elle peut toucher tout le tube digestif, de la bouche à l'anus, mais d'abord l'iléon terminal."}
],

/* ---------- Clinique : carte de l'abdomen ---------- */
zones: {hd: "Hypochondre droit", epi: "Épigastre", hg: "Hypochondre gauche", fd: "Flanc droit", omb: "Région ombilicale", fg: "Flanc gauche", fid: "Fosse iliaque droite", hypo: "Hypogastre", fig: "Fosse iliaque gauche", dos: "Dos", epaule: "Épaule droite"},
signes: {crises: "Douleurs par crises", brutal: "Brutale, intense", repas: "Après les repas", vomit: "Vomissements", arret: "Arrêt des matières et des gaz", distension: "Ventre distendu", diarrhee: "Diarrhée", gaz: "Ballonnements, gaz", sang: "Sang dans les selles", fievre: "Fièvre", poids: "Amaigrissement", fatigue: "Fatigue, pâleur", enfant: "Nourrisson ou jeune enfant", chir: "Ancienne chirurgie du ventre"},
pathologies: [
{n: "Occlusion du grêle", o: "Jéjuno-iléon", z: ["omb"], s: ["crises", "vomit", "arret", "distension", "chir"], m: "Un obstacle bloque le contenu : le plus souvent une bride (adhérence après une chirurgie abdominale), aussi une hernie étranglée ou une tumeur. En amont, l'intestin se distend et se contracte contre l'obstacle.", x: "Douleurs par crises autour de l'ombilic, vomissements précoces, arrêt des matières et des gaz, ventre distendu.", r: "Urgence : douleur devenue continue ou fièvre font craindre une souffrance de l'intestin (strangulation).", d: "Scanner abdominal.", l: "Péristaltisme (bloc Motricité)."},
{n: "Iléus paralytique", o: "Jéjuno-iléon", z: ["omb"], s: ["arret", "distension", "vomit", "chir"], m: "Le péristaltisme s'arrête sans obstacle : après une chirurgie abdominale, une péritonite, un manque de potassium ou certains médicaments (opioïdes).", x: "Ventre distendu, peu douloureux et silencieux à l'auscultation, arrêt des matières et des gaz, vomissements.", r: "Fièvre ou douleur forte : rechercher une cause (péritonite).", l: "Système nerveux entérique (bloc Vaisseaux et nerfs)."},
{n: "Ischémie mésentérique aiguë", o: "Artère mésentérique supérieure", z: ["omb", "epi"], s: ["brutal", "vomit", "diarrhee", "sang"], m: "L'artère mésentérique supérieure est bouchée par une embolie (souvent venue du cœur en fibrillation atriale) ou une thrombose : le grêle n'est plus irrigué et se nécrose en quelques heures.", x: "Douleur brutale et intense, disproportionnée par rapport à un ventre encore souple, chez une personne âgée ou cardiaque ; vomissements, diarrhée parfois sanglante.", r: "Urgence absolue.", l: "Artère mésentérique supérieure (bloc Vaisseaux et nerfs)."},
{n: "Ischémie mésentérique chronique (angor mésentérique)", o: "Artères digestives", z: ["epi", "omb"], s: ["repas", "poids"], m: "Les artères digestives sont rétrécies par l'athérome : pendant la digestion, le grêle a besoin de plus de sang qu'il n'en reçoit.", x: "Douleur 15 à 30 min après les repas, peur de manger, amaigrissement ; fumeur ou personne âgée.", r: "Risque d'ischémie aiguë : avis médical rapide.", l: "Artère mésentérique supérieure (bloc Vaisseaux et nerfs)."},
{n: "Maladie de Crohn", o: "Le plus souvent l'iléon terminal", z: ["fid", "omb"], s: ["crises", "diarrhee", "fievre", "poids", "fatigue", "sang"], m: "Maladie inflammatoire chronique de toute l'épaisseur de la paroi, par segments ; elle peut toucher tout le tube digestif, de la bouche à l'anus.", x: "Douleurs de la fosse iliaque droite, diarrhée chronique, amaigrissement, fièvre, fatigue ; lésions de l'anus, fistules. Atteinte de l'iléon terminal : carence en B12.", r: "Fièvre avec masse de la fosse iliaque droite (abcès), signes d'occlusion.", d: "Coloscopie avec iléoscopie et biopsies, imagerie du grêle.", l: "Iléon terminal, vitamine B12 (bloc Absorption)."},
{n: "Invagination intestinale aiguë", o: "Le plus souvent iléo-colique", z: ["omb", "fid"], s: ["crises", "vomit", "sang", "enfant"], m: "Un segment d'intestin rentre dans le segment suivant, comme un doigt de gant retourné, et l'obstrue. Surtout chez le nourrisson, entre environ 3 mois et 3 ans ; chez l'adulte, souvent sur une tumeur.", x: "Crises de pleurs avec pâleur, entrecoupées d'accalmies, refus du biberon, vomissements ; sang dans les selles, signe tardif.", r: "Urgence : échographie sans attendre.", l: "Péristaltisme, valvule iléo-cæcale (bloc Motricité)."},
{n: "Diverticule de Meckel compliqué", o: "Iléon, à environ 60 cm de la valvule", z: ["fid", "omb"], s: ["sang", "enfant", "crises", "fievre"], m: "Reste du canal vitellin. Sa muqueuse gastrique ectopique sécrète de l'acide et creuse un ulcère ; il peut aussi s'enflammer ou entraîner une occlusion.", x: "Chez l'enfant, saignement important et indolore dans les selles ; ou douleur de la fosse iliaque droite qui imite une appendicite.", r: "Saignement abondant : urgence.", l: "Règle des 2 (bloc Anatomie)."},
{n: "Maladie cœliaque", o: "Duodénum et début du jéjunum", z: ["omb"], s: ["diarrhee", "gaz", "fatigue", "poids"], m: "Le gluten (blé, orge, seigle) déclenche une réaction immunitaire qui aplatit les villosités : la surface d'absorption diminue.", x: "Diarrhée, ballonnements, amaigrissement, fatigue ; souvent une simple carence en fer ou en folates.", r: "Anémie sans saignement visible : y penser.", d: "Anticorps anti-transglutaminase (IgA) et biopsies du duodénum.", l: "Villosités (bloc Paroi)."},
{n: "Pullulation bactérienne du grêle", o: "Jéjuno-iléon", z: ["omb"], s: ["gaz", "diarrhee", "poids", "fatigue"], m: "Trop de bactéries dans le grêle : complexe moteur migrant défaillant (diabète, sclérodermie), anse exclue après une chirurgie, moins d'acide gastrique (traitement antiacide prolongé).", x: "Ballonnements, gaz, diarrhée ; à la longue, mauvaise absorption et carence en B12, consommée par les bactéries.", r: "Amaigrissement : avis médical.", l: "Complexe moteur migrant (bloc Motricité), microbiote (bloc Défenses)."},
{n: "Intolérance au lactose", o: "Bordure en brosse, côlon", z: ["omb"], s: ["gaz", "diarrhee", "repas"], m: "La lactase de la bordure en brosse est insuffisante : le lactose arrive au côlon, où il attire l'eau et fermente.", x: "Ballonnements, gaz, crampes, diarrhée quelques heures après des produits laitiers.", r: "Fièvre ou sang dans les selles : autre cause à rechercher.", l: "Bordure en brosse (bloc Paroi)."},
{n: "Gastro-entérite aiguë", o: "Estomac et grêle", z: ["omb", "epi"], s: ["vomit", "diarrhee", "fievre", "crises"], m: "Infection, le plus souvent par un virus : la muqueuse sécrète de l'eau et absorbe moins bien.", x: "Diarrhée aiguë, vomissements, crampes, parfois fièvre ; guérit en quelques jours.", r: "Déshydratation (nourrisson, personne âgée), sang dans les selles, fièvre élevée.", l: "Bilan de l'eau (bloc Absorption)."},
{n: "Appendicite (à distinguer)", o: "Appendice, sur le cæcum", z: ["omb", "fid"], s: ["fievre", "vomit"], m: "L'appendice, comme le grêle, dérive de l'intestin moyen : la douleur commence autour de l'ombilic, puis se fixe en fosse iliaque droite quand le péritoine s'irrite.", x: "Douleur péri-ombilicale qui migre en fosse iliaque droite, nausées, fébricule.", r: "Urgence chirurgicale.", l: "Douleur projetée (bloc Vaisseaux et nerfs)."}
]
};
