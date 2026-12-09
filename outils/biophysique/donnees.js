/* Biophysique (P2, avec le sujet de P1 qui tombe aussi au partiel) : questions données par l'enseignant.
   P2 : « Questions BioPhysique P2 » (novembre 2026, cours 5 à 7). P1 : « Questions BioPhysique » (avril 2026).
   Corrigé : P1 = réponses surlignées du document ; P2 = document sans corrigé, réponses établies d'après les tableaux
   du même document et le calcul (signalées « À vérifier » en cas de doute). Les id ne changent jamais (progression).
   QCM : [id, chapitre, énoncé, propositions (« * » devant = exacte), explication facultative, note facultative { v: à vérifier, c: corrigé }]. */
(function () {
"use strict";
const H = (window.BIOPHY = { id: "biophysique", titre: "Biophysique" });

H.chapitres = {
  energie: "Énergie, travail d'une force et puissance",
  ondes: "Ondes : résonance et synchronisation",
  chaleur: "Chaleur et flux de chaleur",
  histoire: "Histoire des sciences et de la médecine",
  calcul: "Kit de survie en calcul",
  mouvement: "Mouvements, forces et couples",
  grandeurs: "Grandeurs physiques fondamentales",
};
H.courts = { energie: "Énergie", ondes: "Ondes", chaleur: "Chaleur", histoire: "Histoire", calcul: "Calcul", mouvement: "Mouvement", grandeurs: "Grandeurs" };
H.annee = { energie: "P2", ondes: "P2", chaleur: "P2", histoire: "P1", calcul: "P1", mouvement: "P1", grandeurs: "P1" };
H.sources = { P2: "Questions P2, cours 5 à 7 (novembre 2026)", P1: "Questions P1 (avril 2026)" };

const Q = [
/* ================= P2 · Cours 5 : énergie, travail, puissance ================= */
["p2-1", "energie", "L'énergie est une grandeur physique :", ["non fondamentale, de dimension M·L·T⁻²", "fondamentale, d'unité le joule", "fondamentale, de dimension M·L·T⁻²", "*non fondamentale, de dimension M·L²·T⁻²"], "Grandeur dérivée des sept fondamentales : 1 J = 1 N·m = 1 kg·m²·s⁻²."],
["p2-2", "energie", "Quelle(s) unité(s) permet(tent) d'exprimer une énergie ?", ["*L'électronvolt (eV)", "*La kilocalorie (kcal)", "Le newton (N)", "*Le joule (J)", "Le watt (W)"], "Le newton mesure une force, le watt une puissance (J/s)."],
["p2-3", "energie", "1 kcal est égale à environ :", ["0,418 kJ", "*4,18 kJ", "41,8 kJ", "418 kJ"], "1 cal = 4,18 J, donc 1 kcal = 4 180 J."],
["p2-4", "energie", "Le premier principe de la thermodynamique, énoncé de façon qualitative, dit que :", ["*L'énergie ne se crée pas, ne se détruit pas, elle se transforme", "L'énergie se détruit progressivement sous forme de chaleur", "L'énergie est créée par les muscles à partir des aliments", "L'énergie d'un système diminue toujours avec le temps"]],
["p2-5", "energie", "Lever un bras contre la gravité correspond principalement à un gain d'énergie :", ["chimique", "électrique", "*potentielle (de position)", "cinétique"]],
["p2-6", "energie", "L'influx nerveux (potentiel d'action) correspond à une énergie :", ["thermique", "cinétique", "*électrique", "chimique"]],
["p2-7", "energie", "Un patient monte un escalier. En quelle(s) forme(s) l'énergie chimique stockée dans ses muscles est-elle transformée ?", ["*Énergie mécanique (énergie potentielle en montant)", "Elle est intégralement transformée en énergie mécanique utile", "Elle est détruite", "*Chaleur (on transpire)"], "Rendement musculaire ≈ 20 à 25 % : le reste part en chaleur ; rien n'est détruit (premier principe)."],
["p2-8", "energie", "Un rendement se définit comme :", ["tout ce qui est utilisé / ce qui est utile", "ce qui est perdu / ce qui est utile", "l'énergie produite × le temps", "*ce qui est utile / tout ce qui est utilisé"]],
["p2-9", "energie", "Le rendement musculaire est d'environ :", ["2 à 5 %", "*20 à 25 %", "50 à 60 %", "80 à 90 %"]],
["p2-10", "energie", "Le travail d'une force constante de direction formant un angle θ avec le sens du mouvement s'écrit :", ["W = F × d × sin θ", "*W = F × d × cos θ", "W = F / d", "W = F × t"], "Seule la composante de la force parallèle au déplacement travaille (projection : cos θ)."],
["p2-11", "energie", "Le travail d'une force s'exprime en :", ["newton", "*joule", "watt", "pascal"]],
["p2-12", "energie", "Un muscle se raccourcit en se contractant pour lever l'avant-bras. Le travail est :", ["résistant (négatif) — contraction excentrique", "nul — contraction isométrique", "*moteur (positif) — contraction concentrique", "nul — contraction concentrique"]],
["p2-13", "energie", "Un muscle freine la descente d'une charge en s'allongeant sous tension. Le travail est :", ["nul — contraction isométrique", "moteur (positif) — contraction excentrique", "moteur (positif) — contraction concentrique", "*résistant (négatif) — contraction excentrique"]],
["p2-14", "energie", "Un patient tient un sac à bout de bras sans bouger. Le travail mécanique est :", ["*nul, mais le muscle consomme de l'ATP en continu", "négatif", "positif", "nul, et le muscle ne consomme pas d'énergie"], "Pas de déplacement, donc W = 0 ; maintenir la tension coûte pourtant de l'ATP (contraction isométrique)."],
["p2-15", "energie", "Dans quel(s) cas le travail d'une force est-il nul ?", ["*La force est perpendiculaire au déplacement (θ = 90°)", "La force et le déplacement sont dans le même sens", "La force s'oppose au déplacement", "*Il n'y a pas de déplacement (d = 0)"], "Même sens : travail moteur ; sens opposé : travail résistant ; cos 90° = 0."],
["p2-16", "energie", "Soulever un carton de 20 kg de 1 m (g ≈ 9,8 m/s²) demande un travail d'environ :", ["20 J", "*200 J", "2 000 J", "20 000 J"], "W = m·g·h = 20 × 9,8 × 1 ≈ 200 J."],
["p2-17", "energie", "Pour une personne de 70 kg, monter un étage (≈ 3 m) représente un travail d'environ :", ["20 J", "200 J", "*2 kJ", "20 kJ"], "W = 70 × 9,8 × 3 ≈ 2 060 J ≈ 2 kJ."],
["p2-18", "energie", "Lever une jambe (≈ 15 % du poids) de 40 cm chez un patient de 70 kg représente un travail d'environ :", ["4 J", "*40 J", "400 J", "4 kJ"], "W = (0,15 × 70) × 9,8 × 0,4 ≈ 41 J."],
["p2-19", "energie", "La puissance est :", ["*un débit d'énergie (énergie par unité de temps)", "une quantité d'énergie", "une force appliquée pendant un temps donné", "un déplacement par unité de temps"]],
["p2-20", "energie", "1 watt (W) équivaut à :", ["1 J·s", "*1 J/s", "1 N/s", "1 kcal/h"]],
["p2-21", "energie", "Deux personnes fournissent le même travail total : la première en 10 s, la seconde en 60 s. Laquelle développe la plus grande puissance ?", ["*La première", "La seconde", "Elles développent la même puissance", "On ne peut pas savoir"], "P = W / t : même travail en moins de temps, donc puissance six fois plus grande."],
["p2-22", "energie", "Pour une force constante dans le sens du déplacement, la puissance s'écrit aussi :", ["P = F / v", "P = W × t", "P = F × d", "*P = F × v"], "P = W / t = F × d / t = F × v."],
["p2-23", "energie", "Le métabolisme de base d'un adulte au repos correspond à une puissance d'environ :", ["8 – 10 W", "*80 – 100 W", "800 – 1 000 W", "3 000 W"], "Une ampoule à incandescence."],
["p2-24", "energie", "Une marche normale correspond à une puissance d'environ :", ["15 – 20 W", "50 – 80 W", "*150 – 200 W", "800 – 1 200 W"]],
["p2-25", "energie", "Un sprint (phase d'accélération) développe une puissance d'environ :", ["80 – 100 W", "250 – 350 W", "*800 – 1 200 W", "10 000 W"], "Un four à micro-ondes, pendant quelques secondes."],
["p2-26", "energie", "Le pic de puissance d'un saut vertical (détente) est de l'ordre de :", ["300 – 500 W", "800 – 1 200 W", "*3 000 – 5 000 W", "50 000 W"]],
["p2-27", "energie", "Plus la puissance développée est élevée, plus la durée pendant laquelle on peut la maintenir est :", ["*plus courte", "plus longue", "inchangée"]],
["p2-28", "energie", "L'ATP est constitué de :", ["créatine + 1 groupement phosphate", "adénosine + 2 groupements phosphate", "glucose + 3 groupements phosphate", "*adénosine + 3 groupements phosphate"], "Adénosine triphosphate ; l'ADP n'en a que deux."],
["p2-29", "energie", "Le rôle de l'ATP est :", ["de neurotransmetteur", "de réserve énergétique à long terme", "de constituant des membranes", "*de « monnaie énergétique » universelle entre les aliments et le travail cellulaire"]],
["p2-30", "energie", "L'hydrolyse de l'ATP en ADP + Pi libère environ :", ["3 kJ/mol", "*30 kJ/mol", "300 kJ/mol", "3 000 kJ/mol"]],
["p2-31", "energie", "Quelle(s) fonction(s) utilise(nt) directement l'énergie libérée par l'hydrolyse de l'ATP ?", ["*Contraction musculaire (glissement actine-myosine)", "*Synthèses cellulaires", "*Transport actif membranaire (pompe Na⁺/K⁺)", "Rayonnement infrarouge de la peau"], "Le rayonnement de la peau est une perte de chaleur, pas une utilisation de l'ATP."],
["p2-32", "energie", "Le stock d'ATP directement utilisable dans une cellule musculaire permet de tenir :", ["*quelques secondes", "quelques minutes", "plusieurs heures", "24 heures"]],
["p2-33", "energie", "1 g de lipides apporte environ … kcal, contre … kcal pour 1 g de glucides :", ["4 kcal contre 9 kcal", "*9 kcal contre 4 kcal", "9 kcal contre 9 kcal", "4 kcal contre 4 kcal"]],
["p2-34", "energie", "Pourquoi les lipides sont-ils la réserve de choix pour le stockage à long terme ?", ["Ils fournissent de l'ATP sans oxygène", "Ils sont plus rapides à mobiliser", "*Ils sont plus légers pour la même quantité d'énergie stockée", "Ils sont stockés dans le foie"], "9 kcal/g, et stockés sans eau, contrairement au glycogène."],
["p2-35", "energie", "Le glycogène hépatique (≈ 80 – 100 g) sert surtout à :", ["fournir de l'ATP aux muscles pendant un sprint", "*réguler la glycémie", "fabriquer des protéines", "stocker l'énergie à très long terme"]],
["p2-36", "energie", "Quelle voie de régénération de l'ATP permet les puissances les plus élevées, mais seulement ≈ 10 s ?", ["*Anaérobie alactique (phosphocréatine)", "Anaérobie lactique (glycolyse)", "Aucune des trois", "Aérobie (mitochondries)"]],
["p2-37", "energie", "Une série de squats intenses de quelques minutes sollicite surtout la voie :", ["aucune des trois", "aérobie", "anaérobie alactique", "*anaérobie lactique (glycolyse)"]],
["p2-38", "energie", "La voie aérobie est caractérisée par :", ["l'absence de consommation de lipides", "une puissance intermédiaire pendant quelques minutes", "*un démarrage lent, une durée quasi illimitée et une puissance soutenable de 150 – 350 W", "une puissance très élevée pendant 10 s"]],
["p2-39", "energie", "Lors d'un jeûne prolongé, l'ordre de mobilisation des réserves est :", ["*glycogène (épuisé en ≈ 24 h), puis lipides, puis protéines musculaires", "lipides, glycogène, protéines", "glycogène, protéines, lipides", "protéines, lipides, glycogène"]],
["p2-40", "energie", "Monter 10 m d'escalier représente ≈ 6,9 kJ de travail utile. Avec un rendement musculaire de 25 %, l'énergie chimique consommée est d'environ :", ["1,7 kJ", "6,9 kJ", "*27,6 kJ", "69 kJ"], "Énergie consommée = travail utile / rendement = 6,9 / 0,25 = 27,6 kJ."],
["p2-41", "energie", "Dans l'exemple précédent, quelle part de l'énergie consommée est dissipée en chaleur ?", ["≈ 25 %", "≈ 50 %", "*≈ 75 %", "≈ 100 %"], "100 % − 25 % utiles = 75 % en chaleur."],
["p2-42", "energie", "Pourquoi une contraction isométrique prolongée fatigue-t-elle alors que le travail mécanique est nul ?", ["Parce que la puissance est élevée", "*Parce que le muscle consomme de l'ATP en continu pour maintenir la tension", "Parce que le travail est négatif", "Parce que le rendement est de 100 %"]],
["p2-43", "energie", "Pourquoi un patient peut-il marcher des heures mais pas sprinter plus de ≈ 15 s ?", ["La marche utilise la phosphocréatine", "Le sprint ne consomme pas d'ATP", "*La puissance développée et la voie énergétique sollicitée sont différentes", "Le sprint a un meilleur rendement"], "Marche : voie aérobie, ≈ 150 – 200 W ; sprint : phosphocréatine, ≈ 1 000 W pendant ≈ 10 s."],
["p2-44", "energie", "Un thrust (HVBA) du praticien correspond à :", ["un travail nul et une puissance nulle", "un grand travail avec une faible puissance", "un effort aérobie prolongé", "*un petit déplacement très rapide : travail modeste mais puissance instantanée élevée"], "P = W / t : petit travail, durée très courte."],
["p2-45", "energie", "Le praticien maintient une prise myofasciale statique plusieurs minutes. On peut dire que :", ["le rendement est de 25 %", "le travail mécanique est élevé", "*le travail mécanique est quasi nul mais le coût énergétique est réel", "le muscle ne consomme pas d'énergie"]],
["p2-46", "energie", "Le test du lever de chaise (sit-to-stand) renseigne sur :", ["la capacité aérobie maximale", "*la puissance musculaire des membres inférieurs", "la glycémie", "la densité osseuse"]],
["p2-47", "energie", "Énergie, travail et puissance correspondent respectivement à :", ["un transfert, un débit, une quantité", "*une quantité, un transfert, un débit", "un débit, un transfert, une quantité", "une force, une vitesse, une durée"]],

/* ================= P2 · Cours 6 : ondes ================= */
["p2-48", "ondes", "Une onde mécanique transporte :", ["de la matière et de l'énergie", "de la matière uniquement", "*de l'énergie, sans transport de matière", "ni matière ni énergie"]],
["p2-49", "ondes", "Dans une onde transversale, le déplacement du milieu est :", ["nul", "*perpendiculaire à la direction de propagation", "dans le sens opposé à la propagation", "parallèle à la direction de propagation"], "Parallèle : onde longitudinale (son)."],
["p2-50", "ondes", "Lequel de ces exemples est une onde longitudinale ?", ["*Son dans l'air", "Onde sur une corde", "Onde de cisaillement dans un tissu mou", "Aucun des trois"], "Corde et cisaillement : ondes transversales."],
["p2-51", "ondes", "La fréquence f est reliée à la période T par :", ["f = 2π/T", "f = T²", "*f = 1/T", "f = T"], "2π/T est la pulsation ω, pas la fréquence."],
["p2-52", "ondes", "Quelle est la relation fondamentale entre célérité, longueur d'onde et fréquence ?", ["*v = λ × f", "v = f / λ", "v = λ / f", "v = λ + f"]],
["p2-53", "ondes", "Quelle grandeur dépend uniquement du milieu (densité, rigidité) et non de la source ?", ["La période", "La fréquence", "L'amplitude", "*La célérité"], "Période, fréquence et amplitude sont imposées par la source."],
["p2-54", "ondes", "Dans un même milieu, si on double la fréquence, la longueur d'onde est :", ["*divisée par 2", "doublée", "multipliée par 4", "inchangée"], "λ = v / f, avec v fixée par le milieu."],
["p2-55", "ondes", "Une échographie émet à 5 MHz dans un tissu mou (v ≈ 1 540 m/s). La longueur d'onde est d'environ :", ["0,03 mm", "*0,3 mm", "3 mm", "30 mm"], "λ = v / f = 1 540 / 5 × 10⁶ ≈ 3 × 10⁻⁴ m = 0,3 mm."],
["p2-56", "ondes", "Pour un ultrason de 3,5 MHz dans le foie (v ≈ 1 540 m/s), la longueur d'onde est d'environ :", ["0,044 mm", "*0,44 mm", "4,4 mm", "44 mm"], "λ = 1 540 / 3,5 × 10⁶ = 4,4 × 10⁻⁴ m = 0,44 mm."],
["p2-57", "ondes", "La célérité du son dans les tissus mous (moyenne en échographie) est d'environ :", ["340 m/s", "*1 540 m/s", "5 000 m/s", "3 × 10⁸ m/s"], "340 m/s : air ; 3 × 10⁸ m/s : lumière."],
["p2-58", "ondes", "La célérité d'une onde de cisaillement dans les tissus mous (élastographie) est de l'ordre de :", ["*1 – 10 m/s", "100 m/s", "1 540 m/s", "3 000 m/s"]],
["p2-59", "ondes", "L'énergie transportée par une onde sinusoïdale est proportionnelle à :", ["A + f", "*A² × f²", "A × f", "A / f"]],
["p2-60", "ondes", "Si on double l'amplitude de l'onde (à fréquence constante), l'énergie délivrée est :", ["doublée", "*multipliée par 4", "multipliée par 8", "inchangée"], "E ∝ A² : 2² = 4."],
["p2-61", "ondes", "L'intensité d'une onde est :", ["une énergie par unité de temps (J/s)", "une amplitude au carré (m²)", "*une puissance par unité de surface (W/m²)", "une fréquence par unité de longueur"], "I = P / S. Une énergie par unité de temps est une puissance."],
["p2-62", "ondes", "Le seuil d'audibilité humaine (1 kHz) correspond à :", ["*10⁻¹² W/m² (0 dB)", "10⁻⁶ W/m² (60 dB)", "1 W/m² (120 dB)", "1 W/cm²"]],
["p2-63", "ondes", "Une conversation normale (≈ 60 dB) correspond à une intensité d'environ :", ["10⁻¹² W/m²", "*10⁻⁶ W/m²", "10⁻³ W/m²", "1 W/m²"], "60 dB = 6 ordres de grandeur au-dessus de 10⁻¹² W/m²."],
["p2-64", "ondes", "Une intensité de 10⁻⁴ W/m² correspond à :", ["40 dB", "60 dB", "*80 dB", "120 dB"], "L = 10 log₁₀(10⁻⁴ / 10⁻¹²) = 10 × 8 = 80 dB."],
["p2-65", "ondes", "Pourquoi utilise-t-on l'échelle en décibels ?", ["Parce que l'intensité varie peu", "Parce qu'on mesure l'amplitude", "*Parce que l'oreille perçoit les intensités de façon logarithmique et que l'étendue audible couvre 12 ordres de grandeur", "Parce que les décibels sont l'unité SI de l'intensité"], "L'unité SI de l'intensité est le W/m²."],
["p2-66", "ondes", "Une augmentation de 10 dB correspond à une intensité :", ["multipliée par 2", "*multipliée par 10", "multipliée par 100", "additionnée de 10 W/m²"], "+ 20 dB : × 100."],
["p2-67", "ondes", "La fréquence propre f₀ d'un système mécanique est déterminée par :", ["la température uniquement", "l'amplitude de l'excitation", "la fréquence de la source", "*sa masse et sa raideur"]],
["p2-68", "ondes", "Le facteur de qualité Q d'un diapason en acier est d'environ :", ["1", "5", "100", "*1 000"], "Très peu amorti : il résonne longtemps. À comparer aux tissus biologiques, Q ≈ 1 – 5.", { v: "Valeur absente des tableaux du document : réponse à confirmer avec le cours." }],
["p2-69", "ondes", "Le facteur de qualité des tissus biologiques (beaucoup d'eau, très amortis) est d'environ :", ["*1 – 5", "100", "1 000", "10 000"]],
["p2-70", "ondes", "Les tissus mous humains sont des milieux :", ["peu dissipatifs, qui résonnent comme un diapason", "sans fréquence propre", "parfaitement élastiques", "*fortement dissipatifs (viscoélastiques) : une résonance franche n'y existe quasiment pas"]],
["p2-71", "ondes", "L'exemple du pont qui s'est effondré sous le pas des soldats en marche au XIXe siècle illustre :", ["*une résonance", "une onde de choc", "un battement", "la synchronisation spontanée"]],
["p2-72", "ondes", "La fréquence du MRP décrite en ostéopathie crânienne est de l'ordre de :", ["60 à 100 cycles/min", "12 à 20 cycles/min", "*6 à 14 cycles/min (≈ 0,1 – 0,23 Hz)", "1 kHz"], "60 – 100 : cœur ; 12 – 20 : respiration."],
["p2-73", "ondes", "La synchronisation spontanée apparaît lorsque des oscillateurs sont :", ["*faiblement couplés entre eux (support commun, signal sonore, contact…)", "totalement isolés", "identiques et en phase au départ", "fortement couplés à un chef d'orchestre"]],
["p2-74", "ondes", "La synchronisation des applaudissements illustre :", ["*l'auto-organisation collective, sans chef d'orchestre, par couplage acoustique", "l'effet d'un chef d'orchestre", "un battement", "la résonance d'une cavité"]],
["p2-75", "ondes", "Le modèle de synchronisation appliqué à l'« écoute fasciale » est :", ["une démonstration expérimentale", "une preuve physique que les tissus se comportent comme des horloges de Huygens", "*une analogie pédagogique pour comprendre comment un couplage faible peut produire un ajustement progressif de phase", "un modèle quantitatif validé"]],
["p2-76", "ondes", "Deux ondes de fréquences très voisines f₁ et f₂ produisent un battement de fréquence :", ["*|f₁ − f₂|", "f₁ + f₂", "f₁ × f₂", "(f₁ + f₂)/2"]],
["p2-77", "ondes", "Deux diapasons à 440 Hz et 442 Hz produisent un battement de :", ["0,5 Hz", "*2 Hz", "441 Hz", "882 Hz"], "|442 − 440| = 2 Hz. 441 Hz est la fréquence entendue (moyenne)."],
["p2-78", "ondes", "Deux tissus ont des fréquences propres de 0,15 Hz et 0,18 Hz. Si on les couplait, la fréquence de battement serait :", ["0,015 Hz", "*0,03 Hz", "0,165 Hz", "0,33 Hz"], "|0,18 − 0,15| = 0,03 Hz, soit un battement toutes les ≈ 33 s."],

/* ================= P2 · Cours 7 : chaleur ================= */
["p2-79", "chaleur", "Quelle proposition distingue correctement chaleur et température ?", ["La chaleur s'exprime en kelvin ; la température en joule", "Les deux sont des énergies", "La température est extensive, la chaleur intensive", "*La chaleur est une énergie (J, grandeur extensive) ; la température est un état (K ou °C, grandeur intensive)"]],
["p2-80", "chaleur", "Une bouilloire de 1,7 L à 100 °C ou une baignoire de 150 L à 40 °C : laquelle contient le plus de chaleur (par rapport à 20 °C) ?", ["Les deux autant", "On ne peut pas comparer", "*La baignoire, ≈ 22 fois plus d'énergie thermique", "La bouilloire, car elle est plus chaude"], "Q = m·c·ΔT : bouilloire 1,7 × 80 = 136 ; baignoire 150 × 20 = 3 000 (× c de l'eau), soit ≈ 22 fois plus."],
["p2-81", "chaleur", "Un écart de température de 1 K est :", ["*identique à un écart de 1 °C (T(K) = T(°C) + 273,15)", "égal à 273 °C", "égal à 1,8 °C", "différent d'un écart de 1 °C"], "1,8 : conversion vers les degrés Fahrenheit."],
["p2-82", "chaleur", "La température centrale normale est d'environ :", ["33 – 34 °C", "*36,5 – 37,5 °C", "38 – 39 °C", "40 – 41 °C"], "33 – 34 °C : peau du tronc ; ≥ 38 °C : fièvre."],
["p2-83", "chaleur", "La température cutanée du tronc en thermoneutralité est d'environ :", ["*33 – 34 °C", "28 °C", "37 °C", "40 °C"]],
["p2-84", "chaleur", "L'énergie thermique échangée par un corps de masse m qui change de température de ΔT est :", ["*Q = m · c · ΔT", "Q = m + c + ΔT", "Q = c · ΔT / m", "Q = m · ΔT / c"]],
["p2-85", "chaleur", "La chaleur massique de l'eau est d'environ :", ["500 J·kg⁻¹·K⁻¹", "1 000 J·kg⁻¹·K⁻¹", "*4 180 J·kg⁻¹·K⁻¹", "40 000 J·kg⁻¹·K⁻¹"], "500 : acier ; 1 000 : air."],
["p2-86", "chaleur", "Pour un même chauffage, laquelle de ces matières chauffe le plus vite (c le plus faible) ?", ["Graisse (≈ 2 300)", "Muscle (≈ 3 600)", "*Os (≈ 1 300)", "Eau (4 180)"], "ΔT = Q / (m·c) : plus c est faible, plus la température monte vite."],
["p2-87", "chaleur", "La capacité thermique d'un sujet de 70 kg est d'environ :", ["2,45 kJ/K", "24,5 kJ/K", "*245 kJ/K (≈ 59 kcal/K, soit ≈ 59 L d'eau)", "2 450 kJ/K"], "C = m·c = 70 × 3 500 ≈ 245 000 J/K."],
["p2-88", "chaleur", "Un corps humain au repos produit une chaleur d'environ :", ["8 W", "*80 W (une ampoule à incandescence)", "800 W", "8 kW"]],
["p2-89", "chaleur", "Sans aucune perte de chaleur, un sujet de 70 kg qui produit 80 W au repos voit sa température monter d'environ :", ["0,1 K par heure", "*1,2 K par heure", "12 K par heure", "1,2 K par minute"], "En 1 h : 80 × 3 600 = 288 kJ ; ΔT = 288 / 245 ≈ 1,2 K."],
["p2-90", "chaleur", "Lors d'une course à 10 km/h (≈ 600 W de chaleur), sans aucune perte, la température centrale monterait d'environ 1 K toutes les :", ["10 secondes", "*7 minutes", "1 heure", "3 heures"], "t = 245 000 / 600 ≈ 410 s ≈ 7 min."],
["p2-91", "chaleur", "Pendant un changement d'état (fusion de la glace, vaporisation), l'énergie échangée (chaleur latente) :", ["fait monter la température", "*ne modifie pas la température : elle sert à rompre ou former des liaisons", "est nulle", "fait baisser la température"]],
["p2-92", "chaleur", "L'évaporation de 1 L de sueur évacue environ :", ["24 kJ", "240 kJ", "*2,4 MJ, soit ≈ 8 h de production de chaleur au repos", "24 MJ"], "Chaleur latente de vaporisation de l'eau ≈ 2,4 MJ/kg ; 2,4 × 10⁶ / 80 ≈ 30 000 s ≈ 8 h."],
["p2-93", "chaleur", "Une poche de glace de 500 g qui fond complètement absorbe environ :", ["16,7 kJ", "*167 kJ ≈ 40 kcal, soit ≈ 35 min de production de chaleur au repos", "1,67 MJ", "10 kcal"], "Chaleur latente de fusion ≈ 334 kJ/kg : 0,5 × 334 ≈ 167 kJ ; 167 000 / 80 ≈ 2 100 s ≈ 35 min."],
["p2-94", "chaleur", "La fièvre augmente le métabolisme d'environ :", ["1 % par °C", "*10 % par °C", "50 % par °C", "100 % par °C"]],
["p2-95", "chaleur", "Le flux de chaleur Φ s'exprime en … et la densité de flux φ en … :", ["*W ; W/m²", "W/m² ; W", "K ; K/m", "J ; J/m²"], "Densité de flux = flux par unité de surface."],
["p2-96", "chaleur", "Le flux de chaleur va spontanément :", ["dans les deux sens", "du froid vers le chaud", "*du chaud vers le froid", "du plus léger vers le plus lourd"]],
["p2-97", "chaleur", "La densité de flux du corps humain au repos (80 W pour ≈ 1,8 m²) est d'environ :", ["0,09 W/m²", "*45 W/m²", "1 000 W/m²", "60 000 W/m²"], "φ = Φ / S = 80 / 1,8 ≈ 44 W/m²."],
["p2-98", "chaleur", "La loi de Fourier pour une plaque de surface S et d'épaisseur e s'écrit :", ["Φ = S · ΔT · e / λ", "Φ = λ · e / (S · ΔT)", "*Φ = λ · S · ΔT / e", "Φ = h · S · ΔT"], "Φ = h · S · ΔT : loi de Newton (convection)."],
["p2-99", "chaleur", "Les matériaux « isolants » (laine, plumes, polystyrène, vêtements) isolent parce qu'ils :", ["ont une conductivité très élevée", "*emprisonnent de l'air immobile (λ ≈ 0,026)", "ont une forte chaleur massique", "reflètent la lumière"]],
["p2-100", "chaleur", "L'eau conduit la chaleur environ … fois mieux que l'air :", ["2", "*23", "230", "15 000"], "λ eau 0,6 / λ air 0,026 ≈ 23. 15 000 : cuivre."],
["p2-101", "chaleur", "Pour des couches en série, la résistance thermique surfacique totale est :", ["la moyenne des résistances", "l'inverse de la somme", "*la somme des résistances r = Σ eᵢ/λᵢ", "la plus grande des résistances"]],
["p2-102", "chaleur", "Flux conductif à travers 2 cm de tissu (λ = 0,2 W·m⁻¹·K⁻¹) sur 1,8 m² avec un écart de 4 K :", ["7,2 W", "*72 W", "720 W", "7 200 W"], "Φ = λ·S·ΔT / e = 0,2 × 1,8 × 4 / 0,02 = 72 W."],
["p2-103", "chaleur", "La couverture de survie (feuille de quelques µm) agit surtout en :", ["produisant de la chaleur", "absorbant la sueur", "*réfléchissant le rayonnement infrarouge et en bloquant la convection", "augmentant la conduction"]],
["p2-104", "chaleur", "Un patient en sous-vêtements dans un cabinet à 20 °C perd :", ["exactement ce qu'il produit", "*plus de chaleur qu'il n'en produit : sensation de froid en quelques minutes", "aucune chaleur", "moins de chaleur qu'il n'en produit"]],
["p2-105", "chaleur", "Quels sont les quatre modes de transfert de chaleur du corps ?", ["Conduction, diffusion, rayonnement, ventilation", "Conduction, convection, résonance, évaporation", "Convection, dilatation, rayonnement, évaporation", "*Conduction, convection, rayonnement, évaporation"]],
["p2-106", "chaleur", "La loi de Newton du refroidissement s'écrit :", ["Φ = ε · σ · T⁴", "Φ = ρ · c · Q_v · ΔT", "*Φ = h · S · (T_peau − T_fluide)", "Φ = λ · S · ΔT / e"], "ε·σ·T⁴ : Stefan-Boltzmann (rayonnement) ; λ·S·ΔT / e : Fourier (conduction)."],
["p2-107", "chaleur", "Le coefficient de convection h d'un corps dans l'air calme est d'environ :", ["*3 – 5 W·m⁻²·K⁻¹", "20 – 30", "100 – 500", "1 000 – 5 000"], "20 – 30 : vent modéré ; 100 – 500 : eau calme."],
["p2-108", "chaleur", "À écart de température égal, la perte convective dans l'eau est, par rapport à l'air calme :", ["identique", "2 à 3 fois plus grande", "*20 à 100 fois plus grande", "10 000 fois plus grande"], "h eau calme 100 – 500 contre 3 – 5 dans l'air calme."],
["p2-109", "chaleur", "Concernant le rayonnement thermique, quelle(s) proposition(s) est/sont correcte(s) ?", ["Il nécessite un contact avec la peau", "Il est émis uniquement par les corps chauds (> 100 °C)", "*Aucun milieu matériel n'est nécessaire", "*La peau est presque un corps noir (ε ≈ 0,98 dans l'infrarouge)"], "Tout corps au-dessus de 0 K rayonne ; le contact, c'est la conduction."],
["p2-110", "chaleur", "Dans la loi de Stefan-Boltzmann φ = ε·σ·T⁴, la température T s'exprime en :", ["degrés Celsius", "degrés Fahrenheit", "joules", "*kelvin"]],
["p2-111", "chaleur", "La peau à 33 °C émet par rayonnement environ :", ["49 W/m²", "*490 W/m²", "4 900 W/m²", "49 000 W/m²"], "φ = 0,98 × 5,67 × 10⁻⁸ × 306⁴ ≈ 490 W/m² ; la perte nette est bien plus faible, car le corps reçoit aussi le rayonnement des parois."],
["p2-112", "chaleur", "Le corps humain émet son rayonnement maximal vers une longueur d'onde d'environ :", ["0,5 µm (visible)", "*9,5 µm (infrarouge lointain, caméras thermiques)", "95 µm", "1 mm"], "Loi de Wien : λ max ≈ 2 898 / 306 ≈ 9,5 µm."],
["p2-113", "chaleur", "Quelle est la répartition approximative des pertes de chaleur au repos (20 – 25 °C) ?", ["*Rayonnement 60 %, évaporation 22 %, convection 15 %, conduction 3 %", "Conduction 60 %, convection 22 %, rayonnement 15 %, évaporation 3 %", "Convection 60 %, conduction 22 %, évaporation 15 %, rayonnement 3 %", "Évaporation 60 %, rayonnement 22 %, conduction 15 %, convection 3 %"]],
["p2-114", "chaleur", "À l'effort, la voie majeure d'évacuation de la chaleur est :", ["le rayonnement", "la conduction", "la convection", "*l'évaporation (≈ 80 % des pertes)"]],
["p2-115", "chaleur", "Concernant la sueur, quelle(s) proposition(s) est/sont correcte(s) ?", ["Toute la sueur produite refroidit, qu'elle s'évapore ou ruisselle", "Dans un air saturé en vapeur d'eau, la sudation refroidit très efficacement", "*Seule la sueur évaporée refroidit", "*Une sudation maximale de 1 – 2 L/h permet d'évacuer 700 à 1 300 W"], "Air saturé : la sueur ne s'évapore plus et ruisselle sans refroidir."],
["p2-116", "chaleur", "Un patient très peu vêtu est à l'aise dans un cabinet à environ :", ["15 – 17 °C", "20 – 22 °C", "*25 – 27 °C", "30 – 32 °C"], "20 – 22 °C : confort d'un sujet habillé.", { v: "Réponse absente du tableau du document (qui ne donne que 20 – 22 °C pour un sujet habillé) : à confirmer avec le cours." }],
["p2-117", "chaleur", "Dans l'expérience des trois bols (main gauche dans le froid, main droite dans le chaud, puis les deux dans l'eau tiède), la main qui sort du froid ressent :", ["du froid", "la même chose que l'autre main", "rien", "*du chaud, car le récepteur s'adapte et réagit à un écart, pas à une température absolue"]],
["p2-118", "chaleur", "Les nocicepteurs signalent la douleur thermique à partir d'environ :", ["30 °C ou 36 °C", "*> 45 °C ou < 15 °C", "> 38 °C", "< 25 °C"]],
["p2-119", "chaleur", "La zone neutre de la peau (rien ne se ressent si la variation est lente) est d'environ :", ["15 – 20 °C", "*30 – 36 °C", "36 – 43 °C", "> 45 °C"]],
["p2-120", "chaleur", "Pourquoi un barreau d'acier à 20 °C paraît-il plus froid qu'un morceau de bois à 20 °C ?", ["*L'acier a une effusivité bien plus élevée : il prend la chaleur de la peau beaucoup plus vite, la température de contact est plus basse", "L'acier absorbe le rayonnement", "L'acier est réellement plus froid", "Le bois est un meilleur conducteur"]],
["p2-121", "chaleur", "Peau à 33 °C au contact de surfaces à 20 °C : quelle température de contact est ressentie, de la plus froide à la plus chaude ?", ["*Acier (≈ 21 °C) < carrelage (≈ 26 °C) < bois (≈ 30 °C) < tapis (≈ 32 °C)", "Bois < acier < tapis < carrelage", "Tapis < bois < carrelage < acier", "Toutes ≈ 20 °C"]],
["p2-122", "chaleur", "Un praticien aux mains à 25 °C touche la peau d'un patient à 33 °C (même effusivité). La température de contact est de :", ["25 °C", "*29 °C, ce qui donne une sensation de froid nette", "33 °C", "58 °C"], "Même effusivité : moyenne des deux, (25 + 33) / 2 = 29 °C."],
["p2-123", "chaleur", "À quelle température de contact une brûlure survient-elle en ≈ 5 secondes ?", ["44 °C", "50 °C", "55 °C", "*60 °C"], "44 °C : plusieurs heures ; 50 °C : 5 à 10 min ; 55 °C : ≈ 30 s ; 70 °C : ≈ 1 s."],
["p2-124", "chaleur", "Quel patient est le plus exposé au risque de brûlure par bouillotte ou coussin chauffant ?", ["Un sportif entraîné", "*Un patient avec neuropathie diabétique, âgé ou avec troubles sensitifs", "Un nourrisson fébrile", "Un patient en bonne santé"]],
["p2-125", "chaleur", "Concernant la palpation thermique, quelle(s) proposition(s) est/sont correcte(s) ?", ["*La main évalue un flux (effusivité, contact, pression, temps), pas une température", "*Des asymétries de l'ordre de 0,5 °C peuvent exister chez le sujet sain", "La fiabilité interobservateur est excellente", "*La comparaison gauche/droite dans les mêmes conditions est plus informative qu'une valeur absolue"]],

/* ================= P1 · Histoire des sciences ================= */
["p1-1", "histoire", "Hippocrate a principalement été reconnu pour avoir mis les bases :", ["De la pharmacologie", "*De la médecine clinique", "De la sémiologie", "De l'épidémiologie"]],
["p1-2", "histoire", "Aristote a créé le premier système de compréhension du monde qu'il intitule Physique (« Phusis » en grec, ce qui signifie Nature) :", ["*Au IVe s. av. J.-C.", "Au IVe s. apr. J.-C.", "Lors de la révolution scientifique de la Renaissance", "Plusieurs milliers d'années avant l'époque moderne"]],
["p1-3", "histoire", "Galien était un médecin :", ["*De l'Antiquité", "Du Moyen Âge", "De la Renaissance", "Du siècle des Lumières", "De l'époque contemporaine"], "IIe siècle apr. J.-C."],
["p1-4", "histoire", "Vésale, avec son livre De humani corporis fabrica, peut être considéré comme le père de l'anatomie moderne. C'est un scientifique :", ["De l'Antiquité", "Du Moyen Âge", "*De la Renaissance", "Du siècle des Lumières", "De l'époque contemporaine"], "La Fabrica paraît en 1543."],
["p1-5", "histoire", "Galilée est un physicien :", ["De l'Antiquité", "Du Moyen Âge", "*De la Renaissance", "Du siècle des Lumières", "De l'époque contemporaine"]],
["p1-6", "histoire", "Newton est un physicien :", ["De l'Antiquité", "Du Moyen Âge", "De la Renaissance", "*Du siècle des Lumières", "De l'époque contemporaine"], "Principia en 1687."],
["p1-7", "histoire", "Pasteur est un chimiste-biologiste :", ["De l'Antiquité", "Du Moyen Âge", "De la Renaissance", "Du siècle des Lumières", "*De l'époque contemporaine"], "XIXe siècle."],
["p1-8", "histoire", "La démarche scientifique a toujours été définie, claire et structurée :", ["Oui", "*Non"]],
["p1-9", "histoire", "La notion de force, dans l'histoire des sciences, apparaît :", ["*Dans l'Antiquité", "Au Moyen Âge", "À la Renaissance", "Durant le siècle des Lumières", "À l'époque contemporaine"]],
["p1-10", "histoire", "La notion d'énergie, dans l'histoire des sciences, a connu un développement important :", ["Dans l'Antiquité", "Au Moyen Âge", "À la Renaissance", "Durant le siècle des Lumières", "*À l'époque contemporaine"], "XIXe siècle : thermodynamique."],
["p1-11", "histoire", "La démarche scientifique, c'est :", ["Une observation scientifique rigoureuse, grâce à un vocabulaire précis et efficace", "La formulation d'hypothèses et de contre-hypothèses", "L'expérimentation pour valider ou invalider une hypothèse", "*L'ensemble des points précédents"]],
["p1-12", "histoire", "Le déterminisme, c'est :", ["*Tous les événements, et en particulier les actions humaines, sont liés et déterminés par la chaîne des événements antérieurs", "Ne rien lâcher, rester déterminé pour trouver une solution", "Chaque événement peut être découpé en de plus petits éléments pour déterminer une solution"], "Découper en petits éléments : réductionnisme."],
["p1-13", "histoire", "Aujourd'hui, le déterminisme :", ["Est dépassé : le temps est au chaos et à l'indéterminisme", "*N'est pas la réalité en soi, mais, dans de nombreux domaines d'application, des outils déterministes sont toujours fondamentaux et très utiles"]],
["p1-14", "histoire", "Le progrès scientifique, c'est :", ["*La croissance des connaissances fondamentales pour comprendre concrètement la vie et le monde", "L'ensemble des connaissances qui visent à répondre à la question fondamentale : « qu'est-ce qu'une vie bonne pour un mortel ? »", "L'application des connaissances scientifiques pour créer des outils, des objets et des solutions à des problèmes concrets"], "La vie bonne : philosophie (éthique) ; l'application : progrès technique."],
["p1-15", "histoire", "Popper propose au XXe siècle un critère pour définir ce qu'est une théorie dite scientifique. Ce critère s'appelle :", ["*Le critère de falsifiabilité", "Le critère scientifique", "Le critère de la rigueur", "Le critère de la vérité absolue"]],
["p1-16", "histoire", "Le théorème d'incomplétude de Gödel implique :", ["*Il existe des propositions vraies mais indémontrables dans certains systèmes formels", "Tout système formel cohérent est incomplet", "*Certains systèmes formels ne peuvent être à la fois complets et cohérents", "L'ensemble des points précédents"], "« Tout système formel cohérent est incomplet » n'est vrai qu'avec des hypothèses (système assez riche pour contenir l'arithmétique) : la logique propositionnelle, par exemple, est cohérente et complète.", { c: "Le document surligne « L'ensemble des points précédents », mais marque lui-même la 2e proposition comme fausse sans hypothèses : seules la 1re et la 3e sont exactes." }],

/* ================= P1 · Kit de survie en calcul ================= */
["p1-17", "calcul", "⅓ = 1,3333… est :", ["Un entier naturel", "Un entier relatif", "*Un nombre rationnel", "Un réel irrationnel"], "Quotient de deux entiers, donc rationnel (ℚ). Remarque : ⅓ vaut 0,333…, et non 1,333…", { c: "Le sujet écrit « un entier rationnel » et « ⅓ = 1,3333… » : ⅓ n'est pas un entier et vaut 0,333…" }],
["p1-18", "calcul", "Un nombre décimal appartient à quel(s) ensemble(s) ?", ["ℕ", "ℤ", "*ℚ", "*ℝ", "*ℂ"], "Un décimal (2,5 par exemple) n'est pas forcément entier : pas toujours dans ℕ ni ℤ. Il est toujours dans ℚ, donc dans ℝ et dans ℂ (ℚ ⊂ ℝ ⊂ ℂ).", { c: "Le document ne coche que ℚ et ℝ ; ℝ est inclus dans ℂ, un décimal appartient donc aussi à ℂ." }],
["p1-19", "calcul", "Un vecteur peut être une variable dans un calcul :", ["*Oui", "Non"]],
["p1-20", "calcul", "« Une fonction ne peut pas être une variable dans un calcul » :", ["Oui, c'est exact", "*Non, c'est faux : une fonction peut être une variable"]],
["p1-21", "calcul", "Le résultat du produit scalaire de deux vecteurs A et B est :", ["*Un scalaire", "Un vecteur"], "A · B = ‖A‖ × ‖B‖ × cos θ, un nombre."],
["p1-22", "calcul", "Le résultat du produit vectoriel de deux vecteurs A et B est :", ["Un scalaire", "*Un vecteur"], "A ∧ B est perpendiculaire à A et à B."],

/* ================= P1 · Mouvements, forces et couples ================= */
["p1-23", "mouvement", "Décrire le mouvement d'un système, ça veut dire décrire :", ["Sa trajectoire", "Sa vitesse", "Son accélération", "*L'ensemble des points précédents"]],
["p1-24", "mouvement", "Une antéversion du bassin seule a tendance à déplacer le centre de masse du corps (deux réponses) :", ["*Vers l'avant", "Vers l'arrière", "Légèrement vers le haut", "*Légèrement vers le bas"]],
["p1-25", "mouvement", "Une rétroversion du bassin seule a tendance à déplacer le centre de masse du corps (deux réponses) :", ["Vers l'avant", "*Vers l'arrière", "*Légèrement vers le haut", "Légèrement vers le bas"], "Inverse de l'antéversion."],
["p1-26", "mouvement", "Lors de la marche, le centre de masse du corps oscille :", ["Verticalement", "Latéralement", "*Les deux"]],
["p1-27", "mouvement", "Une marche avec un centre de masse sans oscillation verticale (deux réponses) :", ["*Est coûteuse en énergie musculaire", "N'est pas coûteuse en énergie musculaire", "C'est la signature d'une démarche naturelle de référence", "*Peut signer une démarche antalgique"], "La marche normale échange énergie potentielle et cinétique à chaque pas grâce à l'oscillation verticale ; la supprimer coûte de l'énergie musculaire."],
["p1-28", "mouvement", "Une forte oscillation latérale du centre de masse pendant la marche peut signer :", ["*Une stratégie de stabilisation", "*Une faiblesse des abducteurs de hanche", "*Une compensation liée à une douleur ou un trouble de l'équilibre"]],
["p1-29", "mouvement", "Pour étudier un mouvement de translation rectiligne, on privilégie un système de coordonnées :", ["*cartésiennes", "polaires", "cylindriques", "sphériques"]],
["p1-30", "mouvement", "Pour étudier un mouvement de rotation circulaire, on privilégie un système de coordonnées :", ["cartésiennes", "*polaires", "cylindriques", "sphériques"]],
["p1-31", "mouvement", "Pour étudier un mouvement de rotation en spirale, on privilégie un système de coordonnées :", ["cartésiennes", "polaires", "*cylindriques", "sphériques"], "Coordonnées polaires plus une hauteur z."],
["p1-32", "mouvement", "Pour étudier un mouvement complexe dans l'espace, on privilégie un système de coordonnées :", ["*cartésiennes", "polaires", "cylindriques", "sphériques"]],
["p1-33", "mouvement", "Pour faire une observation scientifique, il faut donner systématiquement :", ["Le système étudié", "Le référentiel de l'étude", "Décrire le mouvement étudié", "*L'ensemble des points précédents"]],
["p1-34", "mouvement", "Décrire une force, c'est donner :", ["Son vecteur (norme, direction, sens)", "Son point d'application", "*Les deux ensemble"]],
["p1-35", "mouvement", "Un système est étudié dans un référentiel donné. Décrire le couple d'une force qui s'y applique, c'est décrire :", ["Le vecteur force", "Le point d'application de la force", "Le point O autour duquel on étudie l'effet de rotation de cette force", "*Tous les points précédents"]],
["p1-36", "mouvement", "Projeter une force F sur un axe, ça veut dire :", ["*Faire le produit scalaire de F avec le vecteur directeur unitaire de l'axe en question : F · uₓ", "Faire le produit vectoriel de F avec le vecteur directeur unitaire de l'axe en question : F ∧ OM", "Aucune des deux propositions"]],
["p1-37", "mouvement", "Calculer le couple d'une force par rapport à un point O, ça veut dire :", ["Faire le produit scalaire OM · F où M est le point d'application de la force F", "*Faire le produit vectoriel OM ∧ F où M est le point d'application de la force F", "Faire le produit vectoriel F ∧ OM où M est le point d'application de la force F", "F ∧ OM ou OM ∧ F, c'est pareil car le produit vectoriel est commutatif", "Aucune des propositions"], "Le produit vectoriel est anticommutatif : F ∧ OM = − OM ∧ F."],

/* ================= P1 · Grandeurs fondamentales ================= */
["p1-38", "grandeurs", "Combien y a-t-il de grandeurs physiques fondamentales ?", ["1", "3", "*7", "99"], "Longueur, masse, temps, intensité du courant, température absolue, quantité de matière, intensité lumineuse."],
];

/* Questions rédigées : [id, chapitre, question, réponse] ; « (réponse rédigée pour le site) » = sans réponse dans le document. */
H.redigees = [
["r2-1", "energie", "Citer trois formes d'énergie avec un exemple corporel pour chacune.", "Cinétique (membre en mouvement, course) ; potentielle de position (lever un bras, se pencher) ; chimique (liaisons des glucides et lipides) ; thermique (chaleur du métabolisme) ; électrique (influx nerveux)."],
["r2-2", "energie", "Définir la puissance et donner son unité.", "Débit d'énergie : P = W / t (énergie ou travail fourni par unité de temps). Unité : le watt (1 W = 1 J/s)."],
["r2-3", "energie", "Définir le rendement musculaire et donner sa valeur.", "Rendement = ce qui est utile / tout ce qui est utilisé. Muscle : ≈ 20 à 25 % ; le reste (≈ 75 %) est dissipé en chaleur."],
["r2-4", "ondes", "Définir une onde mécanique.", "Propagation d'une perturbation (déformation, pression, déplacement) dans un milieu matériel, avec transport d'énergie mais sans transport de matière."],
["r2-5", "ondes", "Définir la résonance.", "Tout système possède une fréquence propre f₀ (fixée par sa masse et sa raideur). Excité à une fréquence proche de f₀, l'amplitude de sa réponse augmente fortement : c'est la résonance."],
["r2-6", "ondes", "Définir le battement.", "Deux ondes de fréquences très voisines f₁ et f₂ se superposent : l'amplitude varie lentement, à la fréquence f_batt = |f₁ − f₂|."],
["r2-7", "chaleur", "Distinguer chaleur et température.", "Chaleur : énergie échangée (joule, grandeur extensive, dépend de la quantité de matière). Température : état du corps (kelvin ou °C, grandeur intensive)."],
["r2-8", "chaleur", "Citer les quatre modes de transfert de chaleur du corps et leur part au repos.", "Rayonnement ≈ 60 % ; évaporation (peau et respiration) ≈ 22 % ; convection ≈ 15 % ; conduction (contact) ≈ 3 %. À l'effort : évaporation ≈ 80 %."],
["r1-1", "histoire", "Expliquer le principe de falsifiabilité (réfutabilité) de la méthode scientifique. À quelle époque et qui l'a théorisé sous sa forme la plus claire et la plus moderne ?", "Début du XXe siècle (1934), Karl Popper : « une théorie qui n'est réfutable par aucun événement qui se puisse concevoir est dépourvue de caractère scientifique ». Une théorie scientifique doit pouvoir être mise à l'épreuve et contredite par l'expérience."],
["r1-2", "calcul", "Dans le corps des réels, la loi + est associative et commutative : que cela veut-il dire ?", "Associative : (a + b) + c = a + (b + c), l'ordre des regroupements ne change pas le résultat. Commutative : a + b = b + a, l'ordre des termes ne change pas le résultat. (Réponse rédigée pour le site.)"],
["r1-3", "calcul", "Dans le corps des réels, la loi × est associative et commutative : que cela veut-il dire ?", "Associative : (a × b) × c = a × (b × c). Commutative : a × b = b × a. (Réponse rédigée pour le site.)"],
["r1-4", "calcul", "La loi × est distributive pour la loi + : que cela veut-il dire ?", "a × (b + c) = a × b + a × c : multiplier une somme revient à multiplier chacun de ses termes. (Réponse rédigée pour le site.)"],
["r1-5", "calcul", "Donner la définition du produit scalaire entre deux vecteurs A et B.", "A · B = ‖A‖ × ‖B‖ × cos θ (θ : angle entre A et B) = AₓBₓ + A_yB_y + A_zB_z. Résultat : un scalaire, nul si les vecteurs sont perpendiculaires. (Réponse rédigée pour le site.)"],
["r1-6", "calcul", "Une application concrète pour laquelle l'outil du produit scalaire est utile aux ostéopathes ?", "La projection d'une force sur un axe : quelle quantité du vecteur force appliqué ou ressenti agit selon tel ou tel axe."],
["r1-7", "calcul", "Donner la définition du produit vectoriel entre deux vecteurs A et B.", "A ∧ B est un vecteur perpendiculaire au plan formé par A et B, de norme ‖A‖ × ‖B‖ × sin θ, de sens donné par la règle de la main droite (trièdre direct). Anticommutatif : B ∧ A = − A ∧ B ; nul si A et B sont colinéaires. (Réponse rédigée pour le site.)"],
["r1-8", "calcul", "Une application concrète pour laquelle l'outil du produit vectoriel est utile aux ostéopathes ?", "Les bras de levier (moment d'une force) et les couples : à distance d'une articulation, quelle quantité du vecteur force appliqué ou ressenti participe au mouvement de rotation de cette articulation."],
["r1-9", "mouvement", "Qu'est-ce qu'un repère de l'espace ?", "Un point origine O et trois axes orientés (vecteurs unitaires uₓ, u_y, u_z) qui permettent de donner la position d'un point par ses coordonnées. (Réponse rédigée pour le site.)"],
["r1-10", "mouvement", "Qu'est-ce qu'un référentiel ?", "Un objet de référence par rapport auquel on étudie le mouvement, muni d'un repère d'espace et d'un repère de temps (horloge). Un même mouvement se décrit différemment selon le référentiel. (Réponse rédigée pour le site.)"],
["r1-11", "mouvement", "Définition du centre de masse d'un système.", "Point où l'on peut considérer toute la masse du système concentrée (barycentre des masses) ; point d'application du poids dans un champ de pesanteur uniforme (centre de gravité). Debout, chez l'adulte : environ en avant de S2. (Réponse rédigée pour le site.)"],
["r1-12", "mouvement", "Définition du polygone de sustentation.", "Surface au sol délimitée par le contour des points d'appui. Équilibre statique tant que la projection verticale du centre de masse tombe à l'intérieur. (Réponse rédigée pour le site.)"],
["r1-13", "mouvement", "Donner proprement la 1re loi de Newton (nom et énoncé).", "Principe d'inertie : dans un référentiel galiléen, un corps soumis à aucune force, ou à des forces qui se compensent (ΣF = 0), reste immobile ou garde un mouvement rectiligne uniforme. (Réponse rédigée pour le site.)"],
["r1-14", "mouvement", "Donner proprement la 2e loi de Newton (nom et énoncé).", "Principe fondamental de la dynamique : dans un référentiel galiléen, la somme des forces appliquées à un corps est égale au produit de sa masse par son accélération : ΣF = m · a. (Réponse rédigée pour le site.)"],
["r1-15", "mouvement", "Donner proprement la 3e loi de Newton (nom et énoncé).", "Principe des actions réciproques (action-réaction) : si A exerce une force sur B, B exerce sur A une force de même norme, même direction et sens opposé : F(A→B) = − F(B→A). (Réponse rédigée pour le site.)"],
["r1-16", "mouvement", "Donner le nom des 3 lois de Newton.", "1re : principe d'inertie ; 2e : principe fondamental de la dynamique ; 3e : principe des actions réciproques (action-réaction)."],
["r1-17", "grandeurs", "Grandeur physique et unité sont-elles synonymes ? Expliquer et donner un exemple.", "Non. Grandeur physique : propriété mesurable d'un phénomène, d'un objet ou d'un corps, universelle (dimension physique). Unité : référence utilisée pour exprimer cette grandeur de façon quantitative ; elle dépend des cultures et des circonstances. La grandeur, c'est ce qu'on mesure ; l'unité, comment on l'exprime. Exemple : la longueur (grandeur) se mesure en mètres, en pieds ou en miles (unités)."],
["r1-18", "grandeurs", "Combien y a-t-il de grandeurs physiques fondamentales ? Les citer.", "Sept, à partir desquelles les autres se construisent : longueur (L), masse (M), temps (t), intensité du courant électrique (I), température absolue (T), quantité de matière (n), intensité lumineuse (Iv)."],
];

/* Tableaux à connaître : [id, chapitre, titre, intitulés des colonnes, lignes] ; le 1er élément d'une ligne = recto de la carte. */
H.tableaux = [
["t-travail", "energie", "Ordres de grandeur du travail mécanique", ["Situation", "Calcul (approximatif)", "Travail"], [
  ["Soulever un carton de 20 kg de 1 m", "W = m·g·h ≈ 20 × 9,8 × 1", "≈ 200 J"],
  ["Monter un étage (≈ 3 m), personne de 70 kg", "W = 70 × 9,8 × 3", "≈ 2 000 J (2 kJ)"],
  ["Monter 10 m d'escalier, personne de 70 kg", "W = 70 × 9,8 × 10", "≈ 6 900 J ≈ 1,6 kcal"],
  ["Une pompe (≈ 30 cm), personne de 70 kg", "W = 70 × 9,8 × 0,3", "≈ 200 J"],
  ["Lever une jambe (≈ 15 % du poids) de 40 cm, patient de 70 kg", "W = (0,15 × 70) × 9,8 × 0,4", "≈ 40 J"]]],
["t-puissance", "energie", "Puissance chez l'humain et durée soutenable", ["Situation", "Puissance approximative", "Durée soutenable"], [
  ["Métabolisme de base (repos)", "≈ 80 – 100 W (une ampoule)", "en continu"],
  ["Marche normale", "≈ 150 – 200 W", "plusieurs heures"],
  ["Marche rapide, montée d'escalier", "≈ 300 – 500 W", "quelques minutes"],
  ["Cyclisme, effort d'endurance entraîné", "≈ 200 – 300 W", "1 à plusieurs heures"],
  ["Course de fond (marathon), coureur entraîné", "≈ 250 – 350 W", "plusieurs heures"],
  ["Sprint (100 m), phase d'accélération", "≈ 800 – 1 200 W (un micro-ondes)", "quelques secondes"],
  ["Saut vertical, geste explosif", "≈ 3 000 – 5 000 W (pic)", "une fraction de seconde"]]],
["t-reserves", "energie", "Réserves énergétiques du corps", ["Réserve", "Localisation", "Quantité approximative", "Énergie disponible"], [
  ["ATP – phosphocréatine", "Muscle", "Quelques grammes", "≈ 10 secondes d'effort intense"],
  ["Glycogène musculaire", "Muscle", "≈ 300 – 400 g", "≈ 1 200 – 1 600 kcal"],
  ["Glycogène hépatique", "Foie", "≈ 80 – 100 g", "Régule la glycémie"],
  ["Lipides", "Tissu adipeux", "Plusieurs kg", "Dizaines de milliers de kcal"],
  ["Protéines", "Muscle (secours)", "—", "Mobilisées en dernier recours"]]],
["t-voies", "energie", "Les trois voies de régénération de l'ATP", ["Voie", "Durée", "Puissance", "Exemple"], [
  ["Anaérobie alactique (phosphocréatine)", "≈ 10 s", "800 – 5 000 W", "Sprint, geste explosif"],
  ["Anaérobie lactique (glycolyse)", "quelques minutes", "≈ 400 – 600 W", "Effort intense, série de squats"],
  ["Aérobie (mitochondries)", "quasi illimitée", "≈ 150 – 350 W", "Marche, endurance"]]],
["t-celerite", "ondes", "Vitesses de propagation", ["Milieu", "Célérité approximative", "Type d'onde"], [
  ["Air (20 °C)", "340 m/s", "son"], ["Eau", "1 500 m/s", "son"], ["Tissus mous (moyenne échographie)", "1 540 m/s", "son"],
  ["Os cortical", "3 000 – 4 000 m/s", "son"], ["Acier", "5 000 – 6 000 m/s", "son"], ["Tissus mous (élastographie)", "1 – 10 m/s", "onde de cisaillement"],
  ["Paroi artérielle", "4 – 10 m/s", "onde de pouls (pression)"], ["Lumière (pour mémoire)", "3 × 10⁸ m/s", "électromagnétique"]]],
["t-intensite", "ondes", "Intensité des ondes", ["Situation", "Intensité approximative"], [
  ["Seuil d'audibilité (1 kHz)", "10⁻¹² W/m² (0 dB)"], ["Conversation normale (≈ 60 dB)", "≈ 10⁻⁶ W/m²"], ["Concert, seuil de douleur (≈ 120 dB)", "≈ 1 W/m²"],
  ["Échographie diagnostique", "1 – 100 mW/cm² (10 – 1 000 W/m²)"], ["Ultrasons thérapeutiques (physiothérapie)", "0,5 – 3 W/cm²"]]],
["t-rythmes", "ondes", "Rythmes physiologiques lents", ["Rythme", "Fréquence", "Période"], [
  ["Battements cardiaques (adulte au repos)", "1 – 1,7 Hz (60 – 100 bpm)", "0,6 – 1 s"], ["Respiration (adulte au repos)", "0,2 – 0,33 Hz (12 – 20/min)", "3 – 5 s"],
  ["MRP décrit en ostéopathie crânienne", "0,1 – 0,23 Hz (6 – 14 cycles/min)", "4 – 10 s"], ["Ondes cérébrales delta (sommeil profond)", "0,5 – 4 Hz", "0,25 – 2 s"]]],
["t-formules-ondes", "ondes", "Formulaire à connaître (ondes)", ["Concept", "Formule"], [
  ["Vitesse de propagation", "v = λ × f"], ["Énergie d'une onde", "E ∝ A² f²"], ["Intensité", "I = P / S"],
  ["Niveau sonore", "L (dB) = 10 log₁₀(I / I₀), I₀ = 10⁻¹² W/m²"], ["Résonance tube ouvert-ouvert ou fermé-fermé", "f₀ = v / (2L)"],
  ["Résonance tube fermé-ouvert", "f₀ = v / (4L)"], ["Fréquence de battement", "f_batt = |f₁ − f₂|"]]],
["t-temperatures", "chaleur", "Repères de température", ["Situation", "Température", "Commentaire"], [
  ["Pièce de cabinet", "20 – 22 °C", "Confort d'un sujet habillé"], ["Peau (tronc, thermoneutralité)", "≈ 33 – 34 °C", "20 à 36 °C selon la zone et l'ambiance"],
  ["Température centrale normale", "≈ 36,5 – 37,5 °C", "Régulée à ± 0,5 °C"], ["Fièvre, fièvre élevée", "≥ 38 °C, ≥ 40 °C", "Consigne hypothalamique relevée"],
  ["Fenêtre de survie (centrale)", "≈ 35 – 41 °C", "Environnement : −30 à +50 °C"], ["Seuil de brûlure lente", "≈ 44 °C", "Plusieurs heures de contact"],
  ["Eau du chauffe-eau", "≈ 55 – 60 °C", "Brûlure en quelques secondes"]]],
["t-c", "chaleur", "Chaleurs massiques", ["Matériau", "c (J·kg⁻¹·K⁻¹)", "Pour retenir"], [
  ["Eau", "4 180", "Valeur de référence"], ["Tissus mous (corps moyen)", "≈ 3 500", "Le corps est en grande partie de l'eau"], ["Muscle", "≈ 3 600", "—"],
  ["Graisse", "≈ 2 300", "Chauffe plus vite que le muscle"], ["Os", "≈ 1 300", "—"], ["Air", "≈ 1 000", "Mais très peu de masse par litre"], ["Acier", "≈ 500", "Stocke mal la chaleur"]]],
["t-lambda", "chaleur", "Conductivité thermique λ", ["Matériau", "λ (W·m⁻¹·K⁻¹)", "Rapport à l'air"], [
  ["Air immobile", "0,026", "1"], ["Polystyrène, laine de verre", "0,035 – 0,04", "≈ 1,5"], ["Bois", "0,10 – 0,20", "≈ 4 – 8"], ["Graisse sous-cutanée", "≈ 0,2", "≈ 8"],
  ["Muscle, peau", "≈ 0,4 – 0,5", "≈ 15 – 20"], ["Eau", "0,6", "≈ 23"], ["Acier", "≈ 50", "≈ 2 000"], ["Cuivre", "≈ 400", "≈ 15 000"]]],
["t-h", "chaleur", "Coefficients de convection h", ["Situation", "h (W·m⁻²·K⁻¹)", "Commentaire"], [
  ["Air calme (convection naturelle)", "≈ 3 – 5", "Pièce fermée, sujet immobile"], ["Air avec vent modéré (≈ 5 m/s)", "≈ 20 – 30", "Température ressentie"],
  ["Eau calme", "≈ 100 – 500", "Immersion : perte beaucoup plus rapide"], ["Eau agitée, courant", "≈ 500 – 1 000", "Natation, courant froid"]]],
["t-pertes", "chaleur", "Bilan des pertes de chaleur au repos", ["Mode de transfert", "Part (repos)", "Puissance (pour 80 W)", "Ce qui la fait varier"], [
  ["Rayonnement", "≈ 60 %", "≈ 48 W", "Température des parois, vêtements, surface exposée"], ["Évaporation (peau et respiration)", "≈ 22 %", "≈ 18 W", "Humidité, vent, sudation"],
  ["Convection", "≈ 15 %", "≈ 12 W", "Vent, fluide (air ou eau), posture"], ["Conduction (contact)", "≈ 3 %", "≈ 2 W", "Table, siège, objets au contact"]]],
["t-contact", "chaleur", "Sensation de contact (peau à 33 °C, surface à 20 °C)", ["Matériau", "Température de contact", "Sensation"], [
  ["Tapis, moquette", "≈ 32 °C", "Sol « tiède »"], ["Bois (pin)", "≈ 30 °C", "Presque aucun froid"], ["Carrelage", "≈ 25,6 °C", "Frais"], ["Acier", "≈ 21 °C", "Très froid"]]],
["t-brulure", "chaleur", "Durée avant brûlure selon la température de contact", ["Température de contact", "Durée avant brûlure", "Situation courante"], [
  ["≈ 44 °C", "Plusieurs heures", "Bouillotte très chaude oubliée, coussin chauffant"], ["≈ 50 °C", "≈ 5 à 10 min", "Eau très chaude du bain"],
  ["≈ 55 °C", "≈ 30 s", "Réglage élevé du chauffe-eau"], ["≈ 60 °C", "≈ 5 s", "Eau du chauffe-eau à 60 °C"], ["≈ 70 °C", "≈ 1 s", "Boisson chaude renversée"]]],
["t-fondamentales", "grandeurs", "Dimensions physiques fondamentales et unités du Système international", ["Dimension physique", "Unité SI"], [
  ["Longueur (L)", "mètre (m)"], ["Masse (M)", "kilogramme (kg)"], ["Temps (t)", "seconde (s)"], ["Intensité du courant électrique (I)", "ampère (A)"],
  ["Température absolue (T)", "kelvin (K)"], ["Quantité de matière (n)", "mole (mol)"], ["Intensité lumineuse (Iv)", "candela (cd)"]],
  "Corrigé : le document écrit « moles (m) » ; le symbole de la mole est mol (m désigne le mètre)."],
["t-derivees", "grandeurs", "Grandeurs non fondamentales courantes", ["Grandeur physique", "Unité usuelle", "Unité SI"], [
  ["Le poids, une force", "newton (N)", "kg·m·s⁻²"], ["Une vitesse", "km/h", "m/s"], ["Une accélération", "en g (multiple de la pesanteur)", "m·s⁻² (m/s²)"],
  ["Une pression", "pascal, mmHg, bar, atm", "kg·m⁻¹·s⁻² (une force sur une surface)"], ["Un moment, un couple de force", "N·m", "kg·m²·s⁻²"], ["Une énergie, un travail", "joule (J), kcal", "kg·m²·s⁻²"]]],
["t-segments", "grandeurs", "Proportion usuelle des segments (en % du poids du corps)", ["Structure ou segment", "Proportion typique"], [
  ["Tête (adulte)", "≈ 13 % du poids"], ["Membre supérieur", "≈ 5 % du poids par membre"], ["Membre inférieur", "≈ 16 % du poids par membre"],
  ["Tronc (thorax et abdomen)", "≈ 43 % du poids"], ["Masse musculaire totale", "≈ 40 % de la masse corporelle (homme)"], ["Masse osseuse totale", "≈ 15 % de la masse corporelle"]],
  "À vérifier : valeurs du document ; les tables anthropométriques usuelles donnent plutôt ≈ 7 – 8 % pour la tête et le cou. Apprendre la valeur du cours pour l'examen."],
];

/* Annales : questions à rédiger des deux documents avec leur réponse telle qu'écrite dans le document (seule la typographie est harmonisée).
   Seules les questions qui ont une réponse dans le document. Réponse fausse : corrigée dans r, avec la version du document en note c (« Corrigé »).
   { id, ch, q, r: texte ou tab: [intitulés, lignes], c?: correction } ; les id ne changent jamais (progression). */
H.annales = [
{ id: "a2-1", ch: "energie", q: "Citer trois formes d'énergie avec un exemple corporel pour chacune.", r: "Cinétique (membre en mouvement, course) ; potentielle de position (lever un bras, se pencher) ; chimique (liaisons des glucides et lipides) ; thermique (chaleur du métabolisme) ; électrique (influx nerveux)." },
{ id: "a2-2", ch: "energie", q: "Définir la puissance et donner son unité.", r: "La puissance est un débit d'énergie : P = W / t (énergie ou travail fourni par unité de temps). Son unité est le watt (1 W = 1 J/s)." },
{ id: "a2-3", ch: "ondes", q: "Définir une onde mécanique.", r: "Propagation d'une perturbation (déformation, pression, déplacement) dans un milieu matériel, avec transport d'énergie mais sans transport de matière." },
{ id: "a2-4", ch: "ondes", q: "Définir la résonance.", r: "Tout système possède une fréquence propre f₀ (fixée par sa masse et sa raideur). Si on l'excite à une fréquence proche de f₀, l'amplitude de sa réponse augmente fortement : c'est la résonance." },
{ id: "a1-1", ch: "histoire", q: "Expliquer le principe de falsifiabilité (« réfutabilité ») de la méthode scientifique. À quelle époque et qui l'a théorisé sous sa forme la plus claire et la plus moderne ?", r: "Début du XXe siècle (1934), Karl Popper : « une théorie qui n'est réfutable par aucun événement qui se puisse concevoir est dépourvue de caractère scientifique »." },
{ id: "a1-2", ch: "calcul", q: "Une application concrète pour laquelle l'outil du produit scalaire est utile aux ostéopathes ?", r: "La projection d'une force sur un axe par exemple. « Quelle quantité de ce vecteur de force que j'applique ou que je ressens a un impact sur tel ou tel axe ? »" },
{ id: "a1-3", ch: "calcul", q: "Une application concrète pour laquelle l'outil du produit vectoriel est utile aux ostéopathes ?", r: "Les bras de levier (= moment d'une force) et les couples : « À distance d'une articulation, quelle quantité du vecteur force que j'applique ou que je ressens participe au mouvement de rotation de cette articulation ? »" },
{ id: "a1-4", ch: "grandeurs", q: "Grandeur physique et unité de mesure sont-elles synonymes ? Expliquer et donner un exemple.", r: "Non, grandeur physique et unité de mesure ne sont pas des synonymes. Une grandeur physique est une propriété mesurable d'un phénomène, d'un objet ou d'un corps. Une unité de mesure est la référence utilisée pour exprimer cette grandeur de façon quantitative. Donc une grandeur, c'est ce que l'on mesure, et une unité, comment on l'exprime." },
{ id: "a1-5", ch: "grandeurs", q: "Combien y a-t-il de grandeurs physiques fondamentales ?", r: "Sept grandeurs physiques fondamentales à partir desquelles les autres se construisent. Il s'agit de : la longueur (L), la masse (M), le temps (t), l'intensité du courant électrique (I), la température absolue (T), la quantité de matière (n), l'intensité lumineuse (Iv)." },
{ id: "a1-6", ch: "grandeurs", q: "Donner les dimensions physiques fondamentales et leurs unités de mesure associées.", tab: [["Dimension physique", "Unité du Système international"], [
  ["Longueur (L)", "mètre (m)"], ["Masse (M)", "kilogramme (kg)"], ["Temps (t)", "seconde (s)"], ["Intensité du courant électrique (I)", "ampère (A)"],
  ["Température absolue (T)", "kelvin (K)"], ["Quantité de matière (n)", "mole (mol)"], ["Intensité lumineuse (Iv)", "candela (cd)"]]],
  c: "le document écrit « moles (m) » ; le symbole de la mole est mol (m désigne le mètre)." },
{ id: "a1-7", ch: "grandeurs", q: "Donner deux grandeurs physiques couramment utilisées, non fondamentales, leur unité courante et leur unité dans le Système international (SI).", tab: [["Grandeur physique", "Unité usuelle", "Unité SI"], [
  ["Le poids", "newton (N)", "kg·m·s⁻²"], ["Une force", "newton (N)", "kg·m·s⁻²"], ["Une vitesse", "km/h", "m/s"], ["Une accélération", "en g (multiple de la constante de gravité g)", "m·s⁻² (idem que m/s²)"],
  ["Une pression", "pascal, mmHg, bar, atm", "kg·m⁻¹·s⁻² (une force / une surface)"], ["Un moment, un couple de force", "N·m", "kg·m²·s⁻²"]]] },
{ id: "a1-8", ch: "grandeurs", q: "Donner la proportion usuelle des structures suivantes (en % du poids du corps).", tab: [["Structure ou segment", "Proportion typique"], [
  ["Tête (adulte)", "≈ 7 % du poids (≈ 8 % avec le cou)"], ["Membre supérieur", "≈ 5 % du poids par membre supérieur"], ["Membre inférieur", "≈ 16 % du poids par membre inférieur"],
  ["Tronc (thorax + abdomen)", "≈ 43 % du poids"], ["Masse musculaire totale", "≈ 40 % de la masse corporelle (homme)"], ["Masse osseuse totale", "≈ 15 % de la masse corporelle"]]],
  c: "le document donne ≈ 13 % pour la tête ; les tables anthropométriques (Dempster, Winter) donnent ≈ 7 % pour la tête, ≈ 8 % avec le cou. Si l'enseignant attend 13 %, répondre avec la valeur du cours." },
];

/* L'essentiel : formules et chiffres clés de chaque chapitre */
H.essentiel = {
  energie: ["Énergie : grandeur non fondamentale, M·L²·T⁻², en joules (1 kcal = 4,18 kJ). Premier principe : elle ne se crée ni ne se détruit, elle se transforme.", "Travail : W = F × d × cos θ (J) ; nul si θ = 90° ou d = 0 ; moteur en concentrique, résistant en excentrique, nul en isométrique (mais coût en ATP).", "Puissance : P = W / t = F × v (W = J/s). Repos 80 – 100 W, marche 150 – 200 W, sprint 800 – 1 200 W, saut 3 000 – 5 000 W.", "Rendement musculaire 20 – 25 % : le reste (≈ 75 %) en chaleur. Énergie consommée = travail utile / rendement.", "ATP = adénosine + 3 phosphates ; hydrolyse ≈ 30 kJ/mol ; stock de quelques secondes. Lipides 9 kcal/g, glucides 4 kcal/g.", "Voies : alactique ≈ 10 s (très puissante), lactique quelques minutes, aérobie quasi illimitée (150 – 350 W)."],
  ondes: ["Onde mécanique : transport d'énergie sans transport de matière. Transversale (corde, cisaillement) ou longitudinale (son).", "f = 1/T ; v = λ × f ; la célérité dépend du milieu seulement. Tissus mous 1 540 m/s, air 340 m/s, cisaillement 1 – 10 m/s.", "E ∝ A² f² ; I = P / S (W/m²) ; L = 10 log₁₀(I / 10⁻¹²) ; + 10 dB = × 10.", "Résonance : excitation proche de la fréquence propre f₀ (masse et raideur). Tissus très amortis : Q ≈ 1 – 5 ; diapason ≈ 1 000.", "Synchronisation : oscillateurs faiblement couplés ; écoute fasciale = analogie pédagogique. Battement : f = |f₁ − f₂|.", "MRP 6 – 14 cycles/min (0,1 – 0,23 Hz) ; respiration 12 – 20/min ; cœur 60 – 100 bpm."],
  chaleur: ["Chaleur = énergie (J, extensive) ; température = état (K ou °C, intensive) ; écart de 1 K = écart de 1 °C.", "Q = m·c·ΔT ; c eau 4 180, corps ≈ 3 500 J·kg⁻¹·K⁻¹ ; capacité d'un sujet de 70 kg ≈ 245 kJ/K. Production au repos 80 W (≈ + 1,2 K/h sans pertes).", "Chaleur latente : sans changement de température. 1 L de sueur évaporée ≈ 2,4 MJ ; 500 g de glace fondue ≈ 167 kJ.", "Fourier : Φ = λ·S·ΔT / e ; résistances en série additionnées. Newton : Φ = h·S·ΔT. Stefan-Boltzmann : φ = ε·σ·T⁴ (T en kelvin), peau ≈ 490 W/m², pic vers 9,5 µm.", "Pertes au repos : rayonnement 60 %, évaporation 22 %, convection 15 %, conduction 3 % ; à l'effort, évaporation ≈ 80 %.", "Sensation : écart et flux (effusivité), pas température absolue ; zone neutre 30 – 36 °C ; douleur > 45 °C ou < 15 °C ; brûlure en 5 s à 60 °C."],
  histoire: ["Antiquité : Hippocrate (médecine clinique), Aristote (IVe s. av. J.-C., Physique), Galien. Renaissance : Vésale (Fabrica), Galilée. Lumières : Newton. Époque contemporaine : Pasteur, essor de la notion d'énergie.", "La notion de force apparaît dès l'Antiquité. La démarche scientifique n'a pas toujours été définie : observation rigoureuse, hypothèses et contre-hypothèses, expérimentation.", "Déterminisme : chaque événement est déterminé par la chaîne des événements antérieurs ; aujourd'hui, pas la réalité en soi, mais des outils toujours très utiles.", "Popper (1934) : critère de falsifiabilité (réfutabilité). Gödel : incomplétude des systèmes formels."],
  calcul: ["ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ ⊂ ℂ ; ⅓ est rationnel ; un décimal est dans ℚ et ℝ.", "Vecteurs et fonctions peuvent être des variables.", "Lois + et × associatives et commutatives ; × distributive sur +.", "Produit scalaire → un scalaire (projection d'une force). Produit vectoriel → un vecteur (moment d'une force, bras de levier)."],
  mouvement: ["Décrire un mouvement : trajectoire, vitesse, accélération, dans un référentiel donné, pour un système donné.", "Coordonnées : cartésiennes (translation, mouvement complexe), polaires (rotation circulaire), cylindriques (spirale).", "Antéversion du bassin : centre de masse en avant et légèrement en bas ; rétroversion : en arrière et légèrement en haut.", "Marche : oscillations verticales et latérales du centre de masse ; sans oscillation verticale = coûteux, parfois antalgique.", "Force : vecteur (norme, direction, sens) et point d'application. Projection = produit scalaire F · u ; couple = produit vectoriel OM ∧ F (anticommutatif).", "Newton : inertie, principe fondamental de la dynamique (ΣF = m·a), actions réciproques."],
  grandeurs: ["Sept grandeurs fondamentales : longueur (m), masse (kg), temps (s), courant (A), température (K), quantité de matière (mol), intensité lumineuse (cd).", "Grandeur ≠ unité : la grandeur est ce que l'on mesure (universelle), l'unité la façon de l'exprimer.", "Force et poids en newtons (kg·m·s⁻²), pression en pascals (kg·m⁻¹·s⁻²), moment en N·m (kg·m²·s⁻²)."],
};

H.qcm = Q.map(([id, ch, q, o, e, n]) => ({ id, ch, q, o: o.map((t) => [t.replace(/^\*/, ""), t[0] === "*"]), e: e || "", n: n || null }));
/* Forme commune aux modules à questions (revision.html) : { id, ch, q, o: [[texte, bonne]], e, m, r, multi, src, cas } */
H.questions = function () {
  return H.qcm.map((q) => ({ id: q.id, ch: q.ch, q: q.q, o: q.o, e: [q.e, q.n && q.n.v && "À vérifier : " + q.n.v, q.n && q.n.c && "Corrigé : " + q.n.c].filter(Boolean).join(" "),
    m: "", r: "", multi: q.o.filter((x) => x[1]).length > 1, src: "cours", cas: null, an: H.annee[q.ch] }));
};
})();
