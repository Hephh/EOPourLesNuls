/* Estomac (P2, viscéral, TD pratique) : cartes et quiz.
   Chargé par outils/estomac.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   ch = catégorie (mêmes clés que `categories` de l'outil dans outils.js, masquables depuis l'admin).
   Quiz : o[0] est la bonne réponse (les propositions sont mélangées à l'affichage). Les id ne changent jamais :
   ils servent de clé à la progression et à la répétition espacée du site. */
window.ESTOMAC = {
id: "estomac",
titre: "Estomac",

chapitres: {
  mobilite: "Mobilité",
  indications: "Indications et contre-indications",
  reperage: "Repérage et palpation",
  tests: "Tests",
  ligaments: "Moyens d'union",
  techniques: "Techniques"
},

etiquettes: {},

/* Exercices variés du mode apprentissage : ordres, associations, schémas à légender
   (cibles : [nom, x, y, rayon] dans le viewBox du schéma du bloc b) */
exercices: {"ordres":[{"id":"o-schema","b":"ligaments","titre":"Le schéma commun des techniques ligamentaires","items":["Inspiration : suivre les organes","Expiration : maintenir l'estomac, éloigner l'autre insertion","Répéter jusqu'à ne plus gagner","Apnée expiratoire"]},{"id":"o-quadrants","b":"reperage","titre":"L'examen des quadrants abdominaux","items":["Test de chaleur des 9 quadrants","Palpation des 9 quadrants","Écoute globale"]},{"id":"o-manson","b":"tests","titre":"Le test de Manson, étape par étape","items":["Patient assis en légère flexion, praticien derrière","Doigts sous le xiphoïde, dirigés vers le haut","Début d'inspiration : pression vers le haut","Positif s'il reproduit les symptômes"]},{"id":"o-elevation","b":"t-elevation","titre":"L'élévation de l'estomac, temps par temps","items":["Inspiration : suivre l'ouverture du grill","Expiration : garder le grill ouvert, refouler l'estomac","Inspiration suivante : empêcher la redescente","Au maximum : apnée expiratoire"]},{"id":"o-hiatale","b":"t-hiatale","titre":"La technique de la hernie hiatale, temps par temps","items":["Inspiration : suivre","Expiration : majorer et maintenir l'abaissement","Levier cervical : extension puis rotation droite","Majorer avec une déglutition"]},{"id":"o-pylore","b":"t-pylore","titre":"Normalisation pyloro-sous-hépatique","items":["Inspiration : amener le grill costal en avant","Expiration : garder le grill ouvert, presser vers le pylore avec vibrations","Répéter plusieurs cycles"]}],"paires":[{"id":"p-plans","b":"mobilite","titre":"Plan → mouvement de l'estomac à l'inspiration","paires":[["Plan frontal","Abaissement + rotation horaire"],["Plan sagittal","Rotation antérieure"],["Plan horizontal","Rotation droite"]]},{"id":"p-tests","b":"tests","titre":"Test → ce qu'il recherche","paires":[["Battement épigastrique","Ptose ou hypertonie"],["Test de Manson","Hernie hiatale ou RGO"],["Percussion","Limite supérieure, ptose"]]},{"id":"p-ligaments","b":"ligaments","titre":"Ligament raccourci → position de l'estomac","paires":[["Gastro-phrénique","Élévation"],["Gastro-colique","Abaissement"],["Gastro-splénique","Rotation antihoraire"],["Petit épiploon","À tester : rétracté ou étiré"]]},{"id":"p-praticien","b":"praticien","titre":"Technique → place du praticien","paires":[["Petit épiploon","À gauche"],["Élévation de l'estomac","Derrière"],["Hernie hiatale","À la tête"],["Gastro-colique","À droite"]]}],"legendes":[{"id":"l-reperage","b":"reperage","titre":"Les repères de l'estomac sur la paroi","cibles":[["le cardia",203,66,14],["le pylore",118,209,14],["l'espace de Traube",308,186,20],["le fundus",262,52,22],["l'ombilic",180,262,12],["le foie",80,120,34]]},{"id":"l-ligaments","b":"ligaments","titre":"L'estomac et ses moyens d'union","cibles":[["le foie",96,72,36],["la rate",342,128,26],["le petit épiploon",176,140,18],["le grand épiploon",224,292,24],["le côlon transverse",54,276,18],["le pylore",137,203,14],["le fundus",252,66,20]]}]},
/* fin des exercices */

/* « Pourquoi ? » du mode apprentissage : [question, réponse modèle] par bloc */
pourquoi: {
  "mobilite": [
  "Pourquoi l'estomac tourne-t-il dans le sens horaire à l'inspiration ?",
  "La coupole gauche descend plus que le centre phrénique : le fundus est abaissé et porté en dedans, ce qui fait tourner l'estomac."
  ],
  "indications": [
  "Pourquoi faut-il arrêter la séance devant des signes neurovégétatifs ?",
  "Sudation, malaise, nausée ou troubles du rythme montrent que le système nerveux autonome réagit trop fortement : continuer exposerait le patient à un malaise."
  ],
  "reperage": [
  "Pourquoi la percussion est-elle indispensable pour dépister une ptose ?",
  "Seule la percussion trouve la limite supérieure de l'estomac (le fundus, sonore) : si elle est plus basse que le 5e espace intercostal gauche, l'estomac est descendu."
  ],
  "diagnostic": [
  "Comment reconnaître une dysfonction d'inspiration de l'estomac ?",
  "Pendant la respiration, l'estomac reste bloqué en bas (abaissement et rotation horaire) et ne remonte pas à l'expiration."
  ],
  "tests": [
  "Pourquoi sent-on l'aorte battre en superficie en cas de ptose ?",
  "Le petit épiploon, étiré, devient mince et tendu : il transmet le pouls aortique jusqu'à la main posée sur l'épigastre."
  ],
  "ligaments": [
  "Pourquoi un ligament gastro-colique raccourci donne-t-il une dysfonction d'inspiration ?",
  "Il tire la grande courbure vers le bas : l'estomac reste abaissé, c'est-à-dire dans la position de l'inspiration."
  ],
  "praticien": [
  "Pourquoi le praticien se place-t-il à gauche pour le petit épiploon et le pylore ?",
  "Il doit travailler vers la droite du patient, du côté du foie : depuis la gauche, il a la bonne direction de travail."
  ],
  "t-phrenique": [
  "Pourquoi terminer par une apnée expiratoire ?",
  "À l'expiration, l'estomac est maintenu en bas pendant que le diaphragme remonte : l'apnée prolonge cet écart et majore l'étirement du ligament."
  ],
  "t-epiploon": [
  "Pourquoi refouler le foie sous les côtes à l'expiration ?",
  "On éloigne les deux insertions du petit épiploon (petite courbure en bas, foie en haut) : c'est ce qui l'étire."
  ],
  "t-colique": [
  "Pourquoi écarter les mains à l'expiration ?",
  "L'estomac remonte avec le diaphragme : en retenant le côlon transverse vers le bas, on éloigne les deux insertions du ligament gastro-colique."
  ],
  "t-splenique": [
  "Pourquoi repérer la rate avant la technique gastro-splénique ?",
  "La main droite doit se placer sur la rate : sans repérage par percussion, on ne sait pas où prendre l'insertion splénique."
  ],
  "t-elevation": [
  "Pourquoi le patient crochette-t-il la table avec le bras gauche ?",
  "Le bras en abduction ouvre le grill costal gauche : cela laisse la place pour remonter l'estomac sous l'hypochondre gauche."
  ],
  "t-hiatale": [
  "Pourquoi ajouter une extension puis une rotation droite des cervicales ?",
  "C'est un levier supérieur : il met en tension les fixations supérieures pendant que l'estomac est maintenu en bas."
  ],
  "t-pylore": [
  "Pourquoi amener le grill costal en avant à l'inspiration ?",
  "Cela crée de l'espace sous la rampe chondrale droite pour atteindre la zone pyloro-sous-hépatique et le pylore."
  ]
  },

/* ---------- Cartes : question au recto, réponse au verso ---------- */
cartes: [
/* Mobilité */
{id: "e-mob-frontal", ch: "mobilite", q: "Plan frontal : que fait l'estomac à l'inspiration ?", a: "Abaissement + rotation horaire. La coupole gauche descend plus que le centre phrénique : le fundus va en bas et en dedans."},
{id: "e-mob-sagittal", ch: "mobilite", q: "Plan sagittal : que fait l'estomac à l'inspiration ?", a: "Rotation antérieure : la grosse tubérosité va en bas et en avant, la petite tubérosité recule légèrement."},
{id: "e-mob-horizontal", ch: "mobilite", q: "Plan horizontal : que fait l'estomac à l'inspiration ?", a: "Rotation droite autour d'un axe vertical œsophagien (l'œsophage sert d'ancrage)."},
{id: "e-mob-expi", ch: "mobilite", q: "Que fait l'estomac à l'expiration ?", a: "Élévation + rotation antihoraire : l'inverse de l'inspiration."},
{id: "e-mob-dysf", ch: "mobilite", q: "Dysfonction d'inspiration ou d'expiration : dans quelle position l'estomac est-il bloqué ?", a: "Dysfonction d'inspiration : bloqué en bas (abaissement, rotation horaire).\nDysfonction d'expiration : bloqué en haut (élévation, rotation antihoraire)."},

/* Indications et contre-indications */
{id: "e-ci", ch: "indications", q: "Les 4 contre-indications ?", a: "Cicatrice abdominale de moins de 6 semaines\nFièvre\nGanglion de Troisier palpable\nDéfense ou contracture abdominale"},
{id: "e-arret", ch: "indications", q: "Quels signes imposent d'arrêter le traitement viscéral ?", a: "Les signes neurovégétatifs : sudation, douleur vive, défense, forte nausée ou vomissements, vertiges, troubles du rythme cardiaque."},
{id: "e-indic", ch: "indications", q: "Les indications locales du traitement de l'estomac ?", a: "Douleurs épigastriques, de l'hypochondre gauche ou droit ; dyspepsie, RGO, ulcère, gastrite, hernie hiatale, ptose."},
{id: "e-distance", ch: "indications", q: "Quelles douleurs à distance sont des indications ?", a: "Dorsalgies, scapulalgies, cervicalgies, périarthrite scapulo-humérale."},
{id: "e-objectifs", ch: "indications", q: "Les 6 objectifs du traitement de l'estomac ?", a: "Viscoélasticité des tissus conjonctifs\nInfluence viscérale sur le système neuro-musculo-squelettique\nDouleur et hypersensibilité viscérale\nTonus du muscle lisse (déspasmer, péristaltisme)\nCirculation vasculaire et lymphatique (décongestionner)\nPression intra-cavitaire"},

/* Repérage et palpation */
{id: "e-limite-sup", ch: "reperage", q: "Où se trouve la limite supérieure normale de l'estomac ?", a: "Dans l'espace sonore de Traube, en regard du 5e espace intercostal gauche. Elle se trouve par percussion."},
{id: "e-traube", ch: "reperage", q: "Les 4 limites de l'espace de Traube ?", a: "Bord inférieur du poumon gauche, bord antérieur de la rate, rebord costal gauche, bord inférieur du lobe gauche du foie."},
{id: "e-percussion", ch: "reperage", q: "Pourquoi la percussion est-elle indispensable ?", a: "C'est la seule façon de trouver la limite supérieure (le fundus) et donc de dépister une ptose."},
{id: "e-cardia", ch: "reperage", q: "Où se projette le cardia ?", a: "2 cm à gauche de la ligne médiane, en arrière du 7e cartilage costal gauche. Non palpable (sous le foie, derrière le grill costal)."},
{id: "e-petite-courbure", ch: "reperage", q: "Comment trouver la petite courbure ?", a: "Maintenir le foie sous le grill costal droit, glisser sur le petit épiploon à l'épigastre et buter sur la petite courbure."},
{id: "e-pylore", ch: "reperage", q: "Où se situe le pylore ?", a: "Environ 4 cm au-dessus de l'ombilic (3 à 4 travers de doigt), entre le flanc gauche et le flanc droit de L1 selon le remplissage. Sensation de boule musculaire."},
{id: "e-quadrants", ch: "reperage", q: "Les 3 temps de l'examen des quadrants abdominaux ?", a: "Test de chaleur des 9 quadrants · palpation des 9 quadrants · écoute globale."},
{id: "e-chaleur", ch: "reperage", q: "Test de chaleur : quadrant froid ou chaud, qu'évoque-t-il ?", a: "Froid : vascularisation diminuée ?\nChaud : congestion veineuse ?"},
{id: "e-diag", ch: "reperage", q: "Diagnostic de mobilité : les 2 positions de mains ?", a: "Position 1 : talon de la main droite sur la face antérieure de l'estomac sous la rampe chondrale, doigts étalés sur le grill costal gauche.\nPosition 2 : colonne du pouce de la main inférieure le long de la petite courbure, main supérieure en renfort sur le grill costal gauche."},

/* Tests */
{id: "e-battement", ch: "tests", q: "Test du battement épigastrique : à quoi sert-il ?", a: "À rechercher une ptose ou une hypertonie gastrique."},
{id: "e-battement-mains", ch: "tests", q: "Battement épigastrique : position de la main ?", a: "À plat sur l'épigastre, bout des doigts sous le xiphoïde, paume légèrement relevée."},
{id: "e-battement-lecture", ch: "tests", q: "Pulsations aortiques perçues en superficie : interprétation ?", a: "Ptose (côlon transverse + estomac : le petit épiploon étiré, mince et tendu transmet le pouls) ou hypertonie gastrique (les parois transmettent les vibrations)."},
{id: "e-manson", ch: "tests", q: "Test de Manson : position et objectif ?", a: "Patient assis en légère flexion, praticien derrière. Oriente vers une hernie hiatale ou un RGO."},
{id: "e-manson-action", ch: "tests", q: "Test de Manson : quand pousse-t-on, et quand est-il positif ?", a: "En début d'inspiration, pression vers le haut sous le xiphoïde. Positif s'il reproduit les symptômes (brûlure, RGO, nausée)."},

/* Moyens d'union */
{id: "e-phrenique", ch: "ligaments", q: "Ligament gastro-phrénique : que relie-t-il, et s'il est raccourci ?", a: "Grosse tubérosité + une partie de la grande courbure ↔ diaphragme. Il s'oppose à l'abaissement.\nRaccourci : estomac en élévation (dysfonction d'expiration)."},
{id: "e-epiploon", ch: "ligaments", q: "Petit épiploon : que relie-t-il, quel effet ?", a: "Petite courbure ↔ foie. Il tire vers la droite et majore la rotation horaire. À tester : rétracté ou étiré."},
{id: "e-colique", ch: "ligaments", q: "Ligament gastro-colique : que relie-t-il, et s'il est raccourci ?", a: "Grande courbure ↔ côlon transverse. Il tire l'estomac vers le bas.\nRaccourci : estomac en abaissement (dysfonction d'inspiration)."},
{id: "e-splenique", ch: "ligaments", q: "Épiploon gastro-splénique : que relie-t-il, et s'il est raccourci ?", a: "Partie moyenne de la grande courbure ↔ rate. Il tire vers la gauche, un peu en haut et en arrière.\nRaccourci : estomac en rotation antihoraire (dysfonction d'expiration)."},
{id: "e-schema", ch: "ligaments", q: "Schéma commun des techniques ligamentaires ?", a: "Inspiration : suivre les organes.\nExpiration : maintenir l'estomac et éloigner l'autre insertion.\nRépéter jusqu'à ne plus gagner, puis apnée expiratoire. Le premier cycle sert de test d'élasticité."},

/* Techniques */
{id: "e-rate", ch: "techniques", q: "Comment repérer la rate avant la technique gastro-splénique ?", a: "Patient en décubitus latéral droit, percussion du thorax en arrière de la ligne médio-axillaire, entre K9 et K11."},
{id: "e-gauche", ch: "techniques", q: "Pour quelles techniques le praticien se place-t-il à gauche ?", a: "Petit épiploon et normalisation pyloro-sous-hépatique : les deux techniques du côté du foie."},
{id: "e-elevation", ch: "techniques", q: "Élévation de l'estomac : objectif et position ?", a: "Libérer les fixations inférieures et replacer l'estomac sous l'hypochondre gauche. Patient en décubitus latéral droit, praticien derrière."},
{id: "e-hiatale", ch: "techniques", q: "Technique de la hernie hiatale : objectif ?", a: "Libérer les fixations supérieures pour majorer l'abaissement de l'estomac."},
{id: "e-hiatale-levier", ch: "techniques", q: "Hernie hiatale : quel levier en fin de technique ?", a: "Cervicales en extension puis rotation droite (main gauche en coupe sous les cervicales), et déglutition du patient."},
{id: "e-hiatale-main", ch: "techniques", q: "Hernie hiatale : où se place la main droite ?", a: "Sur la JOCT (colonne du pouce ou bord ulnaire), sans déborder sur le sternum ni sur les rampes chondrales."},
{id: "e-pyloro", ch: "techniques", q: "Normalisation pyloro-sous-hépatique : 2 objectifs ?", a: "Libérer les contraintes du pylore sur le bord libre du petit épiploon (et le pédicule hépatique).\nNormaliser un pylore hypertonique."},
{id: "e-pyloro-expi", ch: "techniques", q: "Normalisation pyloro-sous-hépatique : que fait-on à l'expiration ?", a: "On garde le grill costal ouvert et on presse vers le pylore en faisant des vibrations."},
{id: "e-elev-hiatale", ch: "techniques", q: "Élévation ou hernie hiatale : comment ne pas les confondre ?", a: "Élévation : on libère les fixations inférieures et on remonte l'estomac (décubitus latéral droit, praticien derrière).\nHernie hiatale : on libère les fixations supérieures et on majore l'abaissement (décubitus, praticien à la tête)."}
],

/* ---------- Quiz : une seule bonne réponse, o[0] ---------- */
quiz: [
{id: "q-mob1", b: "mobilite", ch: "mobilite", q: "À l'inspiration, dans le plan frontal, l'estomac :", o: ["s'abaisse et tourne dans le sens horaire", "s'élève et tourne dans le sens antihoraire", "s'abaisse et tourne dans le sens antihoraire", "ne bouge pas"], e: "La coupole gauche descend plus que le centre phrénique : abaissement + rotation horaire."},
{id: "q-mob2", b: "mobilite", ch: "mobilite", q: "À l'inspiration, dans le plan horizontal, l'estomac fait :", o: ["une rotation droite autour d'un axe œsophagien", "une rotation gauche", "une rotation antérieure", "une translation postérieure"], e: "L'œsophage sert d'ancrage, la grosse tubérosité tourne à droite."},
{id: "q-mob3", b: "mobilite", ch: "mobilite", q: "À l'inspiration, dans le plan sagittal, l'estomac fait :", o: ["une rotation antérieure", "une rotation postérieure", "une élévation", "une rotation droite"], e: "La grosse tubérosité va en bas et en avant, la petite tubérosité recule légèrement."},
{id: "q-mob4", b: "diagnostic", ch: "mobilite", q: "Une dysfonction d'expiration de l'estomac, c'est un estomac bloqué en :", o: ["élévation / rotation antihoraire", "abaissement / rotation horaire", "rotation antérieure", "rotation droite"], e: "Expiration = élévation + rotation antihoraire."},
{id: "q-ind1", b: "indications", ch: "indications", q: "Lequel n'est PAS une contre-indication ?", o: ["La dyspepsie", "La fièvre", "Une cicatrice abdominale de 3 semaines", "Un ganglion de Troisier palpable"], e: "La dyspepsie est une indication."},
{id: "q-ind2", b: "indications", ch: "indications", q: "Une cicatrice abdominale contre-indique le traitement si elle date de moins de :", o: ["6 semaines", "2 semaines", "3 mois", "6 mois"], e: "Moins de 6 semaines."},
{id: "q-ind3", b: "indications", ch: "indications", q: "Laquelle est une indication à distance du traitement de l'estomac ?", o: ["Une scapulalgie", "Une entorse de cheville", "Une gonalgie", "Une lombalgie basse"], e: "Douleurs à distance : dorsalgies, scapulalgies, cervicalgies, périarthrite scapulo-humérale."},
{id: "q-ind4", b: "indications", ch: "indications", q: "Lequel de ces signes impose d'arrêter la séance ?", o: ["Une sudation brutale", "Un gargouillement abdominal", "Une sensation de chaleur sous la main", "Une détente du ventre"], e: "Signes neurovégétatifs : sudation, douleur vive, défense, forte nausée ou vomissements, vertiges, troubles du rythme cardiaque."},
{id: "q-ind5", b: "indications", ch: "indications", q: "Lequel n'est PAS un des 6 objectifs du traitement de l'estomac ?", o: ["Augmenter la sécrétion acide", "Améliorer la viscoélasticité des tissus conjonctifs", "Moduler le tonus du muscle lisse", "Harmoniser la pression intra-cavitaire"], e: "Les objectifs : viscoélasticité, influence neuro-musculo-squelettique, douleur, tonus du muscle lisse, circulation, pression intra-cavitaire."},
{id: "q-rep1", b: "reperage", ch: "reperage", q: "La limite supérieure physiologique de l'estomac se trouve :", o: ["au 5e espace intercostal gauche, dans l'espace de Traube", "au 7e espace intercostal droit", "au niveau de L1", "sous l'ombilic"], e: "Espace sonore de Traube, en regard du 5e espace intercostal gauche."},
{id: "q-rep2", b: "reperage", ch: "reperage", q: "Laquelle n'est PAS une limite de l'espace de Traube ?", o: ["La grande courbure de l'estomac", "Le bord inférieur du poumon gauche", "Le bord antérieur de la rate", "Le bord inférieur du lobe gauche du foie"], e: "Les 4 limites : poumon gauche, rate, rebord costal gauche, lobe gauche du foie."},
{id: "q-rep3", b: "reperage", ch: "reperage", q: "Le cardia se projette :", o: ["2 cm à gauche de la ligne médiane, en arrière du 7e cartilage costal gauche", "4 cm au-dessus de l'ombilic", "au 5e espace intercostal gauche", "sous le rebord costal droit"], e: "Et il n'est pas palpable."},
{id: "q-rep4", b: "reperage", ch: "reperage", q: "Le pylore se situe environ :", o: ["4 cm au-dessus de l'ombilic", "2 cm sous le xiphoïde", "au niveau de T10", "dans l'espace de Traube"], e: "3 à 4 travers de doigt au-dessus de l'ombilic, entre le flanc gauche et le flanc droit de L1."},
{id: "q-rep5", b: "reperage", ch: "reperage", q: "Au test de chaleur, un quadrant chaud évoque :", o: ["une congestion veineuse", "une vascularisation diminuée", "une ptose", "une hernie hiatale"], e: "Froid : vascularisation diminuée ? Chaud : congestion veineuse ?"},
{id: "q-rep6", b: "reperage", ch: "reperage", q: "Le test de chaleur et la palpation portent sur combien de quadrants abdominaux ?", o: ["9", "4", "6", "12"], e: "Les 9 quadrants, puis l'écoute globale."},
{id: "q-rep7", b: "reperage", ch: "reperage", q: "Seule la percussion permet de trouver :", o: ["la limite supérieure de l'estomac (fundus)", "le pylore", "la petite courbure", "le cardia"], e: "Elle sert aussi à dépister une ptose."},
{id: "q-test1", b: "tests", ch: "tests", q: "Au battement épigastrique, des pulsations aortiques perçues en superficie évoquent :", o: ["une ptose ou une hypertonie gastrique", "une hernie hiatale", "un RGO", "une gastrite"], e: "Petit épiploon étiré (ptose) ou parois qui transmettent les vibrations (hypertonie)."},
{id: "q-test2", b: "tests", ch: "tests", q: "Le test de Manson se fait patient :", o: ["assis en légère flexion", "en décubitus", "en décubitus latéral droit", "debout"], e: "Praticien derrière, doigts sous le xiphoïde."},
{id: "q-test3", b: "tests", ch: "tests", q: "Dans le test de Manson, on pousse vers le haut :", o: ["en début d'inspiration", "en fin d'expiration", "pendant une apnée", "pendant la déglutition"], e: "Quand l'estomac descend sur les doigts."},
{id: "q-lig1", b: "ligaments", ch: "ligaments", q: "Un ligament gastro-phrénique raccourci donne un estomac en :", o: ["élévation", "abaissement", "rotation antihoraire", "rotation antérieure"], e: "Il s'oppose à l'abaissement : dysfonction d'expiration."},
{id: "q-lig2", b: "ligaments", ch: "ligaments", q: "Un ligament gastro-colique raccourci donne :", o: ["une dysfonction d'inspiration (estomac abaissé)", "une dysfonction d'expiration", "une hernie hiatale", "une rotation droite"], e: "Il tire la grande courbure vers le bas."},
{id: "q-lig3", b: "ligaments", ch: "ligaments", q: "Un épiploon gastro-splénique raccourci donne un estomac en :", o: ["rotation antihoraire", "rotation horaire", "abaissement", "rotation antérieure"], e: "Il tire la grande courbure vers la gauche : dysfonction d'expiration."},
{id: "q-lig4", b: "ligaments", ch: "ligaments", q: "Le petit épiploon relie :", o: ["la petite courbure et le foie", "la grande courbure et la rate", "la grande courbure et le côlon transverse", "le fundus et le diaphragme"], e: "Il tire la petite courbure vers la droite et majore la rotation horaire."},
{id: "q-lig5", b: "ligaments", ch: "ligaments", q: "À la fin d'une technique ligamentaire, on demande :", o: ["une apnée expiratoire", "une apnée inspiratoire", "une toux", "une déglutition"], e: "Pour majorer l'étirement du ligament."},
{id: "q-tech1", b: "praticien", ch: "techniques", q: "Pour la technique du petit épiploon, le praticien est :", o: ["à gauche", "à droite", "à la tête", "derrière"], e: "Comme pour la normalisation pyloro-sous-hépatique."},
{id: "q-tech2", b: "t-splenique", ch: "techniques", q: "Pour repérer la rate, on percute :", o: ["en décubitus latéral droit, en arrière de la ligne médio-axillaire, entre K9 et K11", "en décubitus, au 5e espace intercostal gauche", "assis, sous le xiphoïde", "en décubitus latéral gauche, sur la ligne médio-claviculaire"], e: "Avant la technique de l'épiploon gastro-splénique."},
{id: "q-tech3", b: "t-elevation", ch: "techniques", q: "L'élévation de l'estomac se fait patient en :", o: ["décubitus latéral droit", "décubitus dorsal", "décubitus latéral gauche", "position assise"], e: "Praticien derrière : on remonte l'estomac vers l'hypochondre gauche."},
{id: "q-tech4", b: "t-hiatale", ch: "techniques", q: "La technique de la hernie hiatale vise à :", o: ["libérer les fixations supérieures pour majorer l'abaissement", "remonter l'estomac", "détendre le pylore", "étirer le ligament gastro-colique"], e: "À l'inverse de l'élévation, qui libère les fixations inférieures."},
{id: "q-tech5", b: "t-hiatale", ch: "techniques", q: "Dans la technique de la hernie hiatale, le levier cervical est :", o: ["extension + rotation droite", "flexion + rotation gauche", "inclinaison gauche", "flexion seule"], e: "Puis on peut majorer avec une déglutition."},
{id: "q-tech6", b: "t-pylore", ch: "techniques", q: "Dans la normalisation pyloro-sous-hépatique, à l'expiration, le praticien :", o: ["garde le grill costal ouvert et presse vers le pylore avec des vibrations", "relâche tout", "refoule le foie vers le bas", "tracte le côlon transverse"], e: "À l'inspiration, il avait amené le grill costal en avant."},
{id: "q-tech7", b: "t-elevation", ch: "techniques", q: "Pour l'élévation de l'estomac, le bras gauche du patient est :", o: ["en abduction, il crochette la table pour ouvrir le grill costal gauche", "le long du corps", "derrière la tête du praticien", "en rotation interne"], e: "Le grill costal ouvert laisse la place pour remonter l'estomac sous l'hypochondre gauche."},
{id: "q-tech8", b: "t-phrenique", ch: "techniques", q: "Technique du ligament gastro-phrénique : où se place le pouce gauche ?", o: ["Sous le xiphoïde, dirigé vers le diaphragme", "Sur le pylore", "Sous la rampe chondrale droite", "Sur la grande courbure"], e: "La main droite est sur la face antérieure de l'estomac."},
{id: "q-tech9", b: "t-epiploon", ch: "techniques", q: "Technique du petit épiploon : à l'expiration, on…", o: ["garde l'estomac bas et refoule le foie sous les côtes", "laisse remonter l'estomac", "tracte le foie vers le bas", "relâche les deux mains"], e: "On éloigne ainsi la petite courbure du foie."},
{id: "q-tech10", b: "t-colique", ch: "techniques", q: "Technique du ligament gastro-colique : à l'expiration, on…", o: ["écarte les mains : côlon transverse vers le bas, estomac vers le haut", "rapproche les mains", "maintient le côlon vers le haut", "relâche les deux mains"], e: "On éloigne ainsi les deux insertions du ligament."}
]
};
