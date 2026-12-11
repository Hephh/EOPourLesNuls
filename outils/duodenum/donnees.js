/* Duodénum (P2, viscéral) : cartes, quiz, lexique et pathologies.
   Chargé par outils/duodenum.html et par outils/revision.html (« À revoir », « Mes erreurs ») : données seulement.
   ch = catégorie (mêmes clés que `categories` de l'outil dans outils.js, masquables depuis l'admin).
   g = étiquette : verif (écart entre le cours et les manuels), rappel (hors cours), dig / clin (compléments).
   Quiz : o[0] est la bonne réponse (les propositions sont mélangées à l'affichage). Les id ne changent jamais :
   ils servent de clé à la progression et à la répétition espacée du site. */
window.DUODENUM = {
id: "duodenum",
titre: "Duodénum",

chapitres: {
  mobilite: "Anatomie et mobilité",
  physiologie: "Chyme, hormones et enzymes",
  alimentation: "Alimentation",
  fructose: "Foie et fructose",
  digestion: "Digestion des nutriments",
  clinique: "Clinique"
},

etiquettes: {
  verif: "Point à vérifier",
  rappel: "Rappel hors cours",
  dig: "Complément · digestion",
  clin: "Complément · clinique"
},

/* Exercices variés du mode apprentissage : ordres, associations, schémas à légender
   (cibles : [nom, x, y, rayon] dans le viewBox du schéma du bloc b) */
exercices: {"ordres":[{"id":"o-portions","b":"anatomie","titre":"Les portions du duodénum, du pylore au jéjunum","items":["Pylore","D1 (bulbe)","D2 (papille)","D3 (devant l'aorte)","D4","Angle de Treitz"]},{"id":"o-chyme","b":"chyme","titre":"Le trajet du chyme, de l'estomac à la digestion","items":["Estomac : acide et pepsine","Pylore : environ 3 mL à la fois","Duodénum : libération de sécrétine et de CCK","Bicarbonates : le pH redevient neutre","Enzymes pancréatiques : digestion"]},{"id":"o-cascade","b":"enzymes","titre":"L'activation des protéases, d'après le cours","items":["Entérokinase","Chymotrypsinogène → chymotrypsine","Procarboxypeptidase et trypsinogène activés"]},{"id":"o-vesicule","b":"vesicule","titre":"La bile, de la nuit au petit-déjeuner","items":["La nuit, le foie sécrète la bile","La vésicule la stocke et la concentre","Petit-déjeuner contenant des graisses","Libération de CCK","Contraction de la vésicule"]},{"id":"o-dissocie","b":"dissocie","titre":"Repas sans féculent : l'enchaînement","items":["Repas sans glucides","Nutriments au foie par la veine porte","Pas de glucose disponible pour le foie","Néoglucogenèse à partir des acides aminés","Moins de protéines pour les muscles"]},{"id":"o-glyco","b":"foie","titre":"La glycolyse du glucose dans le foie","items":["Glucose","G6P","F6P","F1,6-diP","G3P","Pyruvate","Acétyl-CoA"]},{"id":"o-seuils","b":"chiffres","titre":"Les effets du fructose, du seuil le plus bas au plus haut","items":["> 50 g : TG sanguins en hausse","> 80 g : sensibilité à l'insuline en baisse","> 100 g : TG en hausse même à jeun"]}],"paires":[{"id":"p-mobilite","b":"mobilite","titre":"Associez chaque notion à sa définition","paires":[["Inspiration","Rotation anti-horaire"],["Expiration","Rotation horaire"],["Mobilité","Imposée par le diaphragme"],["Motilité","Mouvement propre de l'organe"]]},{"id":"p-hormones","b":"hormones","titre":"Associez chaque hormone ou enzyme à son effet","paires":[["Sécrétine","Suc riche en bicarbonates"],["CCK","Contraction de la vésicule"],["Amylase pancréatique","Polysaccharides → disaccharides"],["Lipase pancréatique","TG → MG + AG"]]},{"id":"p-4g","b":"fructose","titre":"Les 4 G du fructose : associez chaque G à son mécanisme","paires":[["Gras du foie","Stéatose"],["Gras du sang","VLDL en hausse"],["Glycémie","Insulinorésistance"],["Goutte","Acide urique en excès"]]},{"id":"p-sucrant","b":"chiffres","titre":"Associez chaque sucre à son pouvoir sucrant","paires":[["Glucose","0,7"],["Saccharose","1"],["Fructose","1,3"]]}],"legendes":[{"id":"l-duo","b":"anatomie","titre":"Le duodénum et ses rapports","cibles":[["la papille majeure",159,179,16],["le bulbe (D1)",196,90,20],["le pylore",226,90,12],["l'angle de Treitz",324,170,18],["D3",215,262,22],["D4",303,212,16],["la tête du pancréas",205,192,24],["le cholédoque",186,38,12]]},{"id":"l-porte","b":"dissocie","titre":"La veine porte et ses affluents","cibles":[["la veine porte",186,122,16],["la veine splénique",270,140,16],["la veine mésentérique supérieure",206,222,14],["la veine mésentérique inférieure",263,222,14],["la rate",340,112,28],["la vésicule biliaire",138,100,16],["le foie",90,50,44]]}]},
/* fin des exercices */

/* « Pourquoi ? » du mode apprentissage : [question, réponse modèle] par bloc */
pourquoi: {
  "anatomie": [
  "Pourquoi un ulcère de la face postérieure du bulbe peut-il donner une douleur dans le dos ?",
  "La face postérieure du bulbe est au contact du pancréas : l'ulcère peut l'atteindre, et la douleur se projette alors dans le dos."
  ],
  "mobilite": [
  "Le duodénum n'a pas de muscle pour tourner : pourquoi bouge-t-il à chaque respiration ?",
  "C'est la mobilité : en descendant à l'inspiration, le diaphragme entraîne les viscères ; le duodénum tourne alors dans le sens anti-horaire, puis revient à l'expiration."
  ],
  "chyme": [
  "Pourquoi le pylore ne laisse-t-il passer qu'environ 3 mL de chyme à la fois ?",
  "Le chyme est acide : en petites quantités, le duodénum a le temps de le neutraliser sans que sa paroi soit lésée."
  ],
  "hormones": [
  "Pourquoi un repas gras fait-il contracter la vésicule biliaire ?",
  "Les graisses du chyme déclenchent la sécrétion de CCK, qui contracte la vésicule : la bile arrive et émulsionne ces graisses."
  ],
  "enzymes": [
  "Pourquoi les protéases du pancréas sont-elles fabriquées sous forme inactive ?",
  "Actives dès le pancréas, elles le digéreraient : elles ne s'activent qu'une fois dans le duodénum (sinon, pancréatite)."
  ],
  "vesicule": [
  "Pourquoi le cours conseille-t-il un petit-déjeuner contenant des graisses ?",
  "Pendant la nuit, la bile s'est accumulée et concentrée dans la vésicule ; les graisses déclenchent la CCK, qui vide la vésicule et limite le risque de calculs."
  ],
  "dissocie": [
  "Pourquoi des repas sans féculent répétés peuvent-ils faire perdre du muscle ?",
  "Sans glucides, le foie fabrique son glucose à partir des acides aminés du repas : une grande partie des protéines (75 % d'après le cours) ne sert plus à construire les muscles."
  ],
  "foie": [
  "Pourquoi le fructose se transforme-t-il plus facilement en graisse que le glucose ?",
  "Il entre dans la glycolyse après le frein (PFK-1) : rien ne limite son afflux vers l'acétyl-CoA, et le surplus est transformé en acides gras."
  ],
  "fructose": [
  "Pourquoi un excès de fructose peut-il provoquer une crise de goutte ?",
  "Sa transformation en F1P consomme de l'ATP, dégradé jusqu'à l'AMP puis en acide urique : l'acide urique s'accumule (hyperuricémie)."
  ],
  "chiffres": [
  "Pourquoi le fructose sollicite-t-il le foie bien plus que le glucose ?",
  "Sur 50 g, le foie capte 30 à 40 g de fructose contre 5 à 10 g de glucose : le glucose se répartit dans les muscles, le fructose se concentre sur un seul organe."
  ]
  },

/* ---------- Cartes : question au recto, réponse au verso ---------- */
cartes: [
/* Anatomie et mobilité */
{id: "k-mob-ins", ch: "mobilite", q: "Mobilité du duodénum à l'inspiration ?", a: "Rotation anti-horaire.", t: "INspiration = INverse des aiguilles d'une montre."},
{id: "k-mob-exp", ch: "mobilite", q: "Mobilité du duodénum à l'expiration ?", a: "Rotation horaire : le retour du mouvement inspiratoire.", t: "EXpiration = EXactement comme les aiguilles."},
{id: "k-mob-def", ch: "mobilite", g: "rappel", q: "Mobilité ou motilité : quelle différence ?", a: "Mobilité : mouvement imposé à l'organe par la respiration (le diaphragme).\nMotilité : mouvement propre de l'organe."},
{id: "k-portions", ch: "mobilite", g: "rappel", q: "Les 4 portions du duodénum et leurs repères ?", a: "D1, bulbe (L1)\nD2, descendante (papille)\nD3, horizontale (L3)\nD4, ascendante, jusqu'à l'angle de Treitz (L2)"},
{id: "k-papille", ch: "mobilite", g: "rappel", q: "Où arrivent la bile et le suc pancréatique ?", a: "En D2, par la papille (ampoule de Vater), sous le contrôle du sphincter d'Oddi."},

/* Chyme, hormones et enzymes */
{id: "k-chyme", ch: "physiologie", q: "Le chyme qui arrive dans le duodénum est…", a: "Acido-graisseux : l'acide de l'estomac et les graisses du repas."},
{id: "k-sortie", ch: "physiologie", q: "Où en est la digestion à la sortie de l'estomac ?", a: "Protéines : coupées en polypeptides par la pepsine\nLipides : encore des triglycérides (1 glycérol + 3 acides gras)\nGlucides : les polysaccharides commencent à être coupés en disaccharides"},
{id: "k-pylore", ch: "physiologie", q: "Combien de chyme le pylore laisse-t-il passer à la fois, et pourquoi ?", a: "Environ 3 mL, pour que l'acidité du chyme ne lèse pas la paroi du duodénum."},
{id: "k-secretine", ch: "physiologie", q: "Quelle hormone est libérée au contact du chyme acide ?", a: "La sécrétine.", t: "Sécrétine : S comme bicarbonate de Soude, elle neutralise l'acide."},
{id: "k-secretine-effets", ch: "physiologie", q: "Les 2 effets de la sécrétine ?", a: "Pancréas : suc riche en bicarbonates (HCO3−), qui tamponnent l'acidité.\nFoie et vésicule : petite sécrétion de bile."},
{id: "k-bicar", ch: "physiologie", q: "À quoi servent les bicarbonates du suc pancréatique ?", a: "À tamponner l'acidité du chyme : le pH redevient neutre et les enzymes digestives peuvent agir."},
{id: "k-cck", ch: "physiologie", q: "Quelle hormone est libérée au contact du chyme gras ?", a: "La CCK (cholécystokinine).", t: "Cholé = bile, cysto = vésicule, kinine = mouvement."},
{id: "k-cck-effets", ch: "physiologie", q: "Les 2 effets de la CCK ?", a: "Vésicule biliaire : contraction, la bile part dans le duodénum.\nPancréas : suc riche en enzymes (amylase, lipase, enzymes protéolytiques)."},
{id: "k-bile", ch: "physiologie", q: "Rôle de la bile dans le duodénum ?", a: "Émulsionner les graisses, c'est-à-dire les fragmenter en fines gouttelettes, pour faciliter leur digestion et leur absorption.", t: "La bile agit comme un détergent."},
{id: "k-hormones-sang", ch: "physiologie", q: "Comment la sécrétine et la CCK atteignent-elles leurs cibles ?", a: "Par le sang : ce sont des hormones."},
{id: "k-amylase", ch: "physiologie", q: "Amylase pancréatique : quoi → quoi ?", a: "Polysaccharides → disaccharides."},
{id: "k-lipase", ch: "physiologie", q: "Lipase pancréatique : quoi → quoi ?", a: "Triglycérides (TG) → monoglycérides (MG) + acides gras (AG)."},
{id: "k-proteases", ch: "physiologie", q: "Enzymes protéolytiques : quoi → quoi ?", a: "Protéines → peptides + acides aminés (AA)."},
{id: "k-cascade-cours", ch: "physiologie", g: "verif", q: "Activation des protéases : la version du cours ?", a: "Entérokinase : chymotrypsinogène → chymotrypsine.\nChymotrypsine : procarboxypeptidase → carboxypeptidase, et trypsinogène → trypsine."},
{id: "k-cascade-manuels", ch: "physiologie", g: "verif", q: "Activation des protéases : la version des manuels de physiologie ?", a: "Entérokinase : trypsinogène → trypsine.\nTrypsine : chymotrypsinogène → chymotrypsine, procarboxypeptidase → carboxypeptidase, et autres trypsinogènes."},
{id: "k-zymogene", ch: "physiologie", g: "rappel", q: "Pourquoi les protéases sortent-elles du pancréas sous forme inactive ?", a: "Pour que le pancréas ne se digère pas lui-même : activées trop tôt, elles provoquent une pancréatite.", t: "« -ogène » ou « pro- » = forme inactive."},

/* Alimentation */
{id: "k-porte", ch: "alimentation", q: "Par où les sucres et les acides aminés absorbés rejoignent-ils le foie ?", a: "Par la veine porte, formée par la veine mésentérique supérieure et le tronc spléno-mésaraïque (veine splénique + veine mésentérique inférieure)."},
{id: "k-dissocie", ch: "alimentation", q: "Repas sans féculent (crudités, poulet, légumes) : que fait le foie ?", a: "Faute de glucose, il en fabrique par néoglucogenèse, à partir des acides aminés du repas."},
{id: "k-75", ch: "alimentation", q: "Dans ce cas, que deviennent les protéines du repas, d'après le cours ?", a: "Au moins 75 % servent à la néoglucogenèse. Il en reste 25 % pour les muscles, le système immunitaire et la fixation du calcium sur l'os."},
{id: "k-risques", ch: "alimentation", q: "Risques d'une carence en protéines répétée ?", a: "Fonte musculaire, baisse de l'immunité, ostéoporose, fatigue chronique."},
{id: "k-amidon", ch: "alimentation", q: "Conseil du cours pour un repas riche en protéines ?", a: "L'associer à un aliment riche en amidon (féculent) : le foie s'en sert comme source d'énergie, sans néoglucogenèse, et les protéines restent disponibles."},
{id: "k-nuit", ch: "alimentation", q: "Que devient la bile pendant la nuit ?", a: "Le foie continue de la sécréter. Elle s'accumule dans la vésicule, qui la concentre en réabsorbant son eau."},
{id: "k-matin", ch: "alimentation", q: "Pourquoi un petit-déjeuner contenant des graisses ?", a: "Les graisses déclenchent la CCK : la vésicule se contracte et se vide. Une bile concentrée qui stagne favorise les calculs biliaires."},

/* Foie et fructose */
{id: "k-glyco", ch: "fructose", q: "La glycolyse dans le foie, dans l'ordre ?", a: "Glucose → G6P → F6P → F1,6-diP → G3P → pyruvate → acétyl-CoA → ATP."},
{id: "k-fru-voie", ch: "fructose", q: "Par où le fructose entre-t-il dans cette voie ?", a: "Fructose → F1P → G3P : il arrive après l'étape qui freine la glycolyse (PFK-1).", t: "Le fructose contourne le point de contrôle."},
{id: "k-urique", ch: "fructose", q: "Pourquoi le fructose fait-il monter l'acide urique ?", a: "Son passage en F1P consomme de l'ATP (ATP → ADP → AMP + Pi), et l'AMP est dégradé en acide urique."},
{id: "k-urique-effets", ch: "fructose", q: "Un excès d'acide urique peut donner…", a: "La goutte, des calculs rénaux, une insuffisance rénale."},
{id: "k-sucrant", ch: "fructose", q: "Les pouvoirs sucrants ?", a: "Glucose 0,7 · saccharose 1 (la référence) · fructose 1,3.", t: "Glucose Gentil, Saccharose Standard, Fructose Fort."},
{id: "k-4g", ch: "fructose", q: "Les 4 G d'un excès de fructose ?", a: "Gras du foie (stéatose)\nGras du sang (VLDL en hausse, dyslipidémie)\nGlycémie (insulinorésistance, puis diabète de type 2)\nGoutte (acide urique en excès)\n+ HTA"},
{id: "k-steatose", ch: "fructose", g: "verif", q: "La stéatose hépatique, c'est quoi ?", a: "Des dépôts de graisse (triglycérides) dans le foie, à l'intérieur des hépatocytes. Le cours écrit « en dehors des cellules hépatiques »."},
{id: "k-seuils", ch: "fructose", q: "Les seuils de fructose par jour ?", a: "> 50 g : TG sanguins en hausse\n> 80 g : sensibilité à l'insuline en baisse\n> 100 g : TG en hausse même à jeun", t: "50, 80, 100 : le sang graisse, l'insuline faiblit, même à jeun."},
{id: "k-200", ch: "fructose", q: "Pour +200 kcal, où partent 22 g de lipides, 50 g de glucose et 50 g de fructose ?", a: "Lipides : chylomicrons → tissu adipeux (environ 10 kg)\nGlucose : foie 5 à 10 g, le reste aux muscles (environ 30 kg)\nFructose : foie 30 à 40 g, 10 à 20 g d'effets systémiques"},
{id: "k-50g", ch: "fructose", q: "50 g de fructose, cela représente quoi ?", a: "100 g de sucre blanc · 1 L de coca · 600 mL de jus de raisin · 80 g d'agave · 1,5 kg d'oranges."},
{id: "k-forme", ch: "fructose", q: "Fructose libre ou dans le saccharose : des effets différents ?", a: "Non : quelle que soit sa forme moléculaire, les effets sont identiques."},

/* Compléments : digestion */
{id: "k-carbox", ch: "digestion", g: "dig", q: "Carboxylation, décarboxylation, carboxypeptidase : la différence ?", a: "Carboxylation : on ajoute un COOH (à partir du CO2)\nDécarboxylation : on retire un CO2\nCarboxypeptidase : enzyme qui coupe le dernier acide aminé côté COOH", t: "Ajouter, retirer, couper."},
{id: "k-vitk", ch: "digestion", g: "dig", q: "Quelle carboxylation dépend de la vitamine K ?", a: "Celle des facteurs de coagulation II, VII, IX et X (et des protéines C et S). Les AVK la bloquent."},
{id: "k-acc", ch: "digestion", g: "dig", q: "Première étape de la fabrication des acides gras ?", a: "L'acétyl-CoA carboxylase : acétyl-CoA → malonyl-CoA (coenzyme : biotine), activée par le citrate."},
{id: "k-chylo", ch: "digestion", g: "dig", q: "Comment les graisses digérées rejoignent-elles le sang ?", a: "Micelles → entérocyte : TG reconstruits dans le REL, apoB-48 fabriquée dans le REG, assemblage du chylomicron, maturation dans le Golgi, exocytose → lymphe (chylifère) → canal thoracique → sang."},
{id: "k-golgi", ch: "digestion", g: "dig", q: "REL, REG, Golgi dans l'entérocyte : rôle de chacun pour les lipides ?", a: "REL : reconstruit les TG (acides gras + 2-monoglycérides)\nREG : fabrique l'apolipoprotéine B-48\nGolgi : maturation et emballage du chylomicron en vésicules\nPuis exocytose vers le chylifère"},
{id: "k-fibres", ch: "digestion", g: "dig", q: "Que deviennent les fibres ?", a: "Aucune enzyme humaine ne les coupe : dans le côlon, les bactéries les fermentent en acides gras à chaîne courte (acétate, propionate, butyrate) et en gaz."},

/* Compléments : clinique */
{id: "k-absorption", ch: "clinique", g: "clin", q: "Où sont absorbés le fer, les folates et la vitamine B12 ?", a: "Fer : duodénum\nFolates (B9) : jéjunum\nB12 : iléon terminal, avec le facteur intrinsèque de l'estomac"},
{id: "k-wilkie", ch: "clinique", g: "clin", q: "Syndrome de Wilkie ?", a: "D3 comprimé entre l'aorte et l'artère mésentérique supérieure, souvent après un amaigrissement important : douleur après les repas, vomissements."},
{id: "k-dunbar", ch: "clinique", g: "clin", q: "Syndrome de Dunbar ?", a: "Le ligament arqué médian du diaphragme comprime le tronc cœliaque, surtout à l'expiration : douleur après les repas, amaigrissement."},
{id: "k-charcot", ch: "clinique", g: "clin", q: "Triade de Charcot ?", a: "Douleur + fièvre + ictère : angiocholite (infection des voies biliaires). Urgence."},
{id: "k-douleur", ch: "clinique", g: "clin", q: "Douleur viscérale : où se projette-t-elle selon l'origine embryonnaire ?", a: "Intestin antérieur (estomac, duodénum, foie, pancréas) → épigastre\nIntestin moyen (grêle, appendice, côlon proximal) → région ombilicale\nIntestin postérieur (côlon distal) → hypogastre"},
{id: "k-coeliaque", ch: "clinique", g: "clin", q: "Pourquoi penser à la maladie cœliaque devant une anémie ?", a: "Le gluten abîme les villosités du duodénum, là où le fer est absorbé : carence en fer sans saignement."}
],

/* ---------- Quiz : une seule bonne réponse, o[0] ---------- */
quiz: [
/* Anatomie et mobilité */
{id: "m1", b: "mobilite", ch: "mobilite", q: "À l'inspiration, le duodénum tourne…", o: ["dans le sens anti-horaire", "dans le sens horaire", "il ne tourne pas", "vers le bas, sans rotation"], e: "Inspiration : rotation anti-horaire. À l'expiration, il revient dans le sens horaire."},
{id: "m2", b: "mobilite", ch: "mobilite", q: "À l'expiration, le duodénum…", o: ["tourne dans le sens horaire", "tourne dans le sens anti-horaire", "reste immobile", "descend sans rotation"], e: "Expiration : rotation horaire, le retour du mouvement inspiratoire."},
{id: "m3", b: "mobilite", ch: "mobilite", g: "rappel", q: "La mobilité d'un viscère désigne…", o: ["le mouvement que lui impose la respiration", "son mouvement propre", "sa capacité à se contracter", "son déplacement pendant la digestion"], e: "Mobilité : mouvement imposé par le diaphragme. Le mouvement propre de l'organe s'appelle la motilité."},
{id: "m4", b: "anatomie", ch: "mobilite", g: "rappel", q: "Où arrivent la bile et le suc pancréatique ?", o: ["En D2, par la papille", "En D1, dans le bulbe", "En D3, devant L3", "En D4, à l'angle de Treitz"], e: "La papille (ampoule de Vater) se trouve sur D2, avec le sphincter d'Oddi."},
{id: "m5", b: "anatomie", ch: "mobilite", g: "rappel", q: "Quelle portion du duodénum est la seule mobile ?", o: ["D1, le bulbe", "D2, la portion descendante", "D3, la portion horizontale", "D4, la portion ascendante"], e: "Le bulbe est la seule portion mobile : le reste est plaqué contre la paroi postérieure (rétropéritonéal)."},

/* Chyme, hormones et enzymes */
{id: "p1", b: "chyme", ch: "physiologie", q: "Le pylore ne laisse passer qu'environ 3 mL de chyme à la fois. Pourquoi ?", o: ["Pour que l'acidité ne lèse pas le duodénum", "Pour laisser agir l'amylase salivaire", "Pour ralentir l'absorption du glucose", "Pour remplir la vésicule biliaire"], e: "Le chyme est acide : par petites doses, le duodénum a le temps de le neutraliser."},
{id: "p2", b: "chyme", ch: "physiologie", q: "À la sortie de l'estomac, le chyme est…", o: ["acido-graisseux", "alcalin et sans graisse", "neutre", "déjà entièrement digéré"], e: "Il contient l'acide de l'estomac et les graisses du repas."},
{id: "p3", b: "chyme", ch: "physiologie", q: "À la sortie de l'estomac, les lipides du repas sont surtout encore…", o: ["des triglycérides (1 glycérol + 3 acides gras)", "des monoglycérides", "des chylomicrons", "des acides gras libres"], e: "Les graisses arrivent presque intactes : la bile les émulsionne et la lipase pancréatique les coupe dans le duodénum."},
{id: "p4", b: "hormones", ch: "physiologie", q: "Quelle hormone est libérée au contact du chyme acide ?", o: ["La sécrétine", "La CCK", "L'insuline", "La gastrine"], e: "Chyme acide → sécrétine. Chyme gras → CCK."},
{id: "p5", b: "hormones", ch: "physiologie", q: "Sous l'effet de la sécrétine, le suc pancréatique est surtout riche en…", o: ["bicarbonates (HCO3−)", "lipase", "bile", "acide chlorhydrique"], e: "Les bicarbonates tamponnent l'acidité du chyme."},
{id: "p6", b: "hormones", ch: "physiologie", q: "Pourquoi le chyme doit-il être neutralisé dans le duodénum ?", o: ["Pour que les enzymes digestives puissent agir", "Pour activer la pepsine", "Pour déclencher la sécrétion de gastrine", "Pour faire contracter la vésicule"], e: "Le pH redevient neutre : c'est la condition pour que les enzymes pancréatiques travaillent."},
{id: "p7", b: "hormones", ch: "physiologie", q: "Quel est l'effet de la CCK sur la vésicule biliaire ?", o: ["Elle la fait se contracter", "Elle la relâche pour qu'elle se remplisse", "Elle bloque la sortie de la bile", "Aucun"], e: "Cholé-cysto-kinine : elle met la vésicule en mouvement et la bile part dans le duodénum."},
{id: "p8", b: "hormones", ch: "physiologie", q: "La bile aide surtout à digérer…", o: ["les graisses", "les protéines", "l'amidon", "les fibres"], e: "Elle émulsionne les graisses en fines gouttelettes, plus faciles à digérer et à absorber."},
{id: "p9", b: "hormones", ch: "physiologie", q: "La sécrétine et la CCK atteignent leurs cibles…", o: ["par le sang", "par le canal cholédoque", "par la lymphe", "par simple contact avec la vésicule"], e: "Ce sont des hormones du duodénum : elles circulent dans le sang."},
{id: "p10", b: "enzymes", ch: "physiologie", q: "La lipase pancréatique transforme les triglycérides en…", o: ["monoglycérides + acides gras", "glycérol + glucose", "chylomicrons", "VLDL"], e: "TG → MG + AG."},
{id: "p11", b: "enzymes", ch: "physiologie", q: "L'amylase pancréatique transforme…", o: ["les polysaccharides en disaccharides", "les disaccharides en glucose", "les protéines en peptides", "les triglycérides en acides gras"], e: "Polysaccharides → disaccharides. La coupure en sucres simples se fait ensuite sur la bordure en brosse."},
{id: "p12", b: "enzymes", ch: "physiologie", q: "Les enzymes protéolytiques du pancréas transforment les protéines en…", o: ["peptides et acides aminés", "disaccharides", "monoglycérides", "acides gras"], e: "Protéines → peptides + AA."},
{id: "p13", b: "enzymes", ch: "physiologie", g: "verif", q: "D'après le cours, l'entérokinase active…", o: ["le chymotrypsinogène en chymotrypsine", "la procarboxypeptidase en carboxypeptidase", "la lipase pancréatique", "la sécrétine"], e: "Version du cours : la chymotrypsine active ensuite la carboxypeptidase et la trypsine. Les manuels de physiologie décrivent l'ordre inverse (entérokinase → trypsine, qui active les autres) : voir « Points à vérifier »."},
{id: "p14", b: "enzymes", ch: "physiologie", q: "« -ogène » ou « pro- » dans le nom d'une enzyme indique…", o: ["une forme inactive", "une enzyme de l'estomac", "une hormone", "une forme déjà active"], e: "Trypsinogène, chymotrypsinogène, procarboxypeptidase : formes inactives, activées dans le duodénum."},
{id: "p15", b: "enzymes", ch: "physiologie", g: "rappel", q: "Pourquoi les protéases sont-elles sécrétées sous forme inactive ?", o: ["Pour que le pancréas ne se digère pas lui-même", "Pour économiser de l'ATP", "Parce que le pancréas est trop acide", "Pour pouvoir passer dans le sang"], e: "Activées trop tôt, elles digèrent le pancréas : c'est le mécanisme de la pancréatite aiguë."},

/* Alimentation */
{id: "a1", b: "dissocie", ch: "alimentation", q: "Par quel vaisseau les sucres et les acides aminés absorbés rejoignent-ils le foie ?", o: ["La veine porte", "L'artère hépatique", "La veine cave inférieure", "Le canal thoracique"], e: "La veine porte naît de la veine mésentérique supérieure et du tronc spléno-mésaraïque (veine splénique + veine mésentérique inférieure)."},
{id: "a2", b: "dissocie", ch: "alimentation", q: "Repas de crudités, poulet et légumes, sans féculent : d'après le cours, que fait le foie ?", o: ["Il fabrique du glucose par néoglucogenèse, à partir des protéines du repas", "Il stocke les protéines sous forme de glycogène", "Il transforme les fibres en amidon", "Rien de particulier"], e: "Sans glucides, le foie produit son glucose par néoglucogenèse, au détriment des protéines du repas."},
{id: "a3", b: "dissocie", ch: "alimentation", q: "D'après le cours, quelle part des protéines de ce repas sert alors à la néoglucogenèse ?", o: ["Au moins 75 %", "Environ 10 %", "La moitié", "Aucune"], e: "Il n'en reste qu'environ 25 % pour les muscles, le système immunitaire et la fixation du calcium sur l'os."},
{id: "a4", b: "dissocie", ch: "alimentation", q: "Lequel n'est PAS un risque cité pour une carence en protéines répétée ?", o: ["La stéatose hépatique", "La fonte musculaire", "L'ostéoporose", "La fatigue chronique"], e: "Le cours cite la fonte musculaire, la baisse de l'immunité, l'ostéoporose et la fatigue chronique."},
{id: "a5", b: "dissocie", ch: "alimentation", q: "Pour que les protéines du repas servent à construire, le cours conseille de les associer à…", o: ["un aliment riche en amidon (féculent)", "davantage de protéines", "des fibres uniquement", "un repas sans graisse"], e: "Le foie utilise l'amidon comme source d'énergie, sans néoglucogenèse : les protéines restent disponibles."},
{id: "a6", b: "vesicule", ch: "alimentation", q: "Pendant la nuit, la bile…", o: ["continue d'être sécrétée et s'accumule dans la vésicule", "n'est plus produite", "passe directement dans le duodénum", "est dégradée par le foie"], e: "La digestion est au repos, mais le foie continue de sécréter la bile, stockée dans la vésicule."},
{id: "a7", b: "vesicule", ch: "alimentation", q: "Pourquoi le cours conseille-t-il un petit-déjeuner contenant des graisses ?", o: ["Pour que la CCK vide la vésicule, où la bile s'est concentrée pendant la nuit", "Pour stimuler la sécrétion d'acide gastrique", "Pour remplacer les protéines du repas", "Pour limiter la sécrétion de bile"], e: "Une bile concentrée qui stagne favorise les calculs ; les graisses déclenchent la CCK, qui fait contracter la vésicule."},
{id: "a8", b: "vesicule", ch: "alimentation", q: "Comment la vésicule stocke-t-elle davantage de bile pendant le jeûne ?", o: ["Elle la concentre en réabsorbant son eau", "Elle la renvoie au foie", "Elle la transforme en sels biliaires neufs", "Elle augmente de volume sans limite"], e: "Trop concentrée et immobile, la bile favorise la formation de calculs biliaires."},

/* Foie et fructose */
{id: "f1", b: "foie", ch: "fructose", q: "Dans le foie, la glycolyse du glucose suit l'ordre…", o: ["Glucose → G6P → F6P → F1,6-diP → G3P → pyruvate → acétyl-CoA", "Glucose → F1P → G3P → pyruvate", "Glucose → pyruvate → G6P → acétyl-CoA", "Glucose → acétyl-CoA → G3P → pyruvate"], e: "L'acétyl-CoA sert ensuite à produire de l'ATP."},
{id: "f2", b: "foie", ch: "fructose", q: "Le fructose rejoint la glycolyse au niveau…", o: ["du G3P, après l'étape de contrôle", "du glucose", "de l'acétyl-CoA", "du pyruvate"], e: "Fructose → F1P → G3P : il contourne le frein de la glycolyse (PFK-1), d'où un afflux vers la fabrication de graisses."},
{id: "f3", b: "foie", ch: "fructose", q: "Pourquoi le fructose fait-il monter l'acide urique ?", o: ["Sa transformation consomme de l'ATP, qui finit en AMP puis en acide urique", "Il contient de l'azote", "Il bloque l'élimination rénale", "Il se transforme directement en acide urique"], e: "ATP → ADP → AMP + Pi ; l'AMP est dégradé en acide urique."},
{id: "f4", b: "chiffres", ch: "fructose", q: "Du moins sucrant au plus sucrant :", o: ["glucose < saccharose < fructose", "fructose < saccharose < glucose", "saccharose < glucose < fructose", "glucose < fructose < saccharose"], e: "0,7 < 1 < 1,3. Le saccharose (glucose + fructose) sert de référence."},
{id: "f5", b: "chiffres", ch: "fructose", q: "Sur 50 g de fructose ingérés, le foie en capte…", o: ["30 à 40 g", "5 à 10 g", "aucun", "moins de 1 g"], e: "Pour 50 g de glucose, le foie n'en garde que 5 à 10 g : le reste va aux muscles."},
{id: "f6", b: "chiffres", ch: "fructose", q: "À partir de combien de fructose par jour les TG sanguins augmentent-ils même à jeun ?", o: ["100 g", "20 g", "50 g", "80 g"], e: "> 50 g : TG en hausse. > 80 g : sensibilité à l'insuline en baisse. > 100 g : TG en hausse même à jeun."},
{id: "f7", b: "chiffres", ch: "fructose", q: "À partir de combien de fructose par jour la sensibilité à l'insuline se dégrade-t-elle ?", o: ["80 g", "30 g", "50 g", "200 g"], e: "> 50 g : TG en hausse. > 80 g : sensibilité à l'insuline en baisse. > 100 g : TG en hausse même à jeun."},
{id: "f8", b: "fructose", ch: "fructose", q: "La stéatose hépatique correspond à…", o: ["des dépôts de graisse dans le foie", "une inflammation des voies biliaires", "un calcul dans la vésicule", "une baisse des VLDL"], e: "Précision : il s'agit de triglycérides accumulés à l'intérieur des hépatocytes (le cours écrit « en dehors »)."},
{id: "f9", b: "fructose", ch: "fructose", q: "Le fructose fait monter dans le sang le taux de…", o: ["VLDL", "HDL", "bicarbonates", "sécrétine"], e: "Les VLDL exportent les TG fabriqués par le foie : dyslipidémie."},
{id: "f10", b: "fructose", ch: "fructose", q: "Lequel n'est PAS un effet d'un excès de fructose cité dans le cours ?", o: ["L'anémie", "La goutte", "Le diabète de type 2", "L'HTA"], e: "Les 4 G (gras du foie, gras du sang, glycémie, goutte), plus l'HTA."},
{id: "f11", b: "fructose", ch: "fructose", q: "La résistance à l'insuline liée au fructose est surtout due, d'après le cours, à…", o: ["la dyslipidémie", "l'hyperuricémie", "l'HTA", "une baisse de la sécrétine"], e: "À long terme, elle mène au diabète de type 2."},
{id: "f12", b: "fructose", ch: "fructose", q: "Un excès d'acide urique peut provoquer…", o: ["la goutte, des calculs rénaux, une insuffisance rénale", "une pancréatite aiguë", "une stéatose uniquement", "une hypoglycémie"], e: "Hyperuricémie → goutte, calculs rénaux, insuffisance rénale."},
{id: "f13", b: "fructose", ch: "fructose", q: "Fructose libre ou contenu dans le saccharose : ses effets sont…", o: ["identiques", "plus marqués sous forme libre", "nuls dans le saccharose", "plus marqués dans le saccharose"], e: "Quelle que soit sa forme moléculaire, les effets du fructose sont identiques."},
{id: "f14", b: "chiffres", ch: "fructose", q: "Pour +200 kcal, 22 g de lipides partent surtout…", o: ["dans les chylomicrons, vers le tissu adipeux", "dans le foie", "dans les muscles", "dans la veine porte"], e: "Lipides → chylomicrons → tissu adipeux (environ 10 kg)."},
{id: "f15", b: "chiffres", ch: "fructose", q: "Quelle quantité de coca apporte environ 50 g de fructose ?", o: ["1 L", "100 mL", "250 mL", "3 L"], e: "Comme 100 g de sucre blanc, 600 mL de jus de raisin, 80 g d'agave ou 1,5 kg d'oranges."},

/* Compléments : digestion */
{id: "d1", ch: "digestion", g: "dig", q: "La carboxypeptidase…", o: ["coupe le dernier acide aminé côté COOH d'une protéine", "ajoute un COOH sur une molécule", "retire un CO2", "active la trypsine"], e: "Malgré son nom, ce n'est pas une carboxylation : c'est une coupure au bout COOH."},
{id: "d2", ch: "digestion", g: "dig", q: "Sans vitamine K, quel risque ?", o: ["Des saignements", "Une anémie par manque de fer", "Une stéatose", "Une crise de goutte"], e: "La vitamine K permet la carboxylation des facteurs de coagulation II, VII, IX et X."},
{id: "d3", ch: "digestion", g: "dig", q: "Par où passent d'abord les chylomicrons ?", o: ["Par la lymphe", "Par la veine porte", "Par la bile", "Par le côlon"], e: "Chylifère → canal thoracique → sang : les graisses à chaîne longue ne passent pas d'abord par le foie."},
{id: "d4", ch: "digestion", g: "dig", q: "Qui digère les fibres ?", o: ["Les bactéries du côlon", "L'amylase pancréatique", "La lactase", "La pepsine"], e: "Aucune enzyme humaine : elles sont fermentées en acides gras à chaîne courte et en gaz."},
{id: "d5", ch: "digestion", g: "dig", q: "Où les disaccharides sont-ils coupés en sucres simples ?", o: ["Sur la bordure en brosse de l'intestin grêle", "Dans l'estomac", "Dans la bouche", "Dans le côlon"], e: "Maltase, saccharase et lactase produisent des sucres simples, les seuls absorbés."},
{id: "d7", ch: "digestion", g: "dig", q: "Où les triglycérides sont-ils reconstruits dans l'entérocyte ?", o: ["Dans le réticulum endoplasmique lisse", "Dans le réticulum endoplasmique granuleux", "Dans l'appareil de Golgi", "Dans la bordure en brosse"], e: "REL : TG reconstruits. REG : apoB-48. Golgi : maturation et emballage du chylomicron."},
{id: "d6", ch: "digestion", g: "dig", q: "Les sels biliaires sont réabsorbés…", o: ["dans l'iléon terminal", "dans le duodénum", "dans l'estomac", "dans le côlon"], e: "Ils retournent au foie : c'est le cycle entéro-hépatique."},

/* Compléments : clinique */
{id: "c1", ch: "clinique", g: "clin", q: "Où le fer est-il surtout absorbé ?", o: ["Dans le duodénum", "Dans l'iléon terminal", "Dans le côlon", "Dans l'estomac"], e: "Fer : duodénum. Folates : jéjunum. B12 : iléon terminal."},
{id: "c2", ch: "clinique", g: "clin", q: "Jeune femme mince : douleur après chaque repas, amaigrissement, souffle qui augmente à l'expiration. Quelle piste ?", o: ["Syndrome de Dunbar (ligament arqué médian)", "Intolérance au lactose", "Appendicite", "Ulcère duodénal"], e: "Le ligament arqué médian comprime le tronc cœliaque, davantage à l'expiration."},
{id: "c3", ch: "clinique", g: "clin", q: "Douleur + fièvre + ictère :", o: ["angiocholite (triade de Charcot)", "pancréatite chronique", "maladie cœliaque", "syndrome de Wilkie"], e: "Infection des voies biliaires : urgence."},
{id: "c4", ch: "clinique", g: "clin", q: "Une douleur viscérale du duodénum ou de l'estomac se ressent surtout…", o: ["dans l'épigastre", "autour de l'ombilic", "dans l'hypogastre", "dans la fosse iliaque droite"], e: "Intestin antérieur → épigastre."},
{id: "c5", ch: "clinique", g: "clin", q: "Ulcère duodénal : la douleur est typiquement…", o: ["calmée par le repas, puis de retour 2 à 3 h après et la nuit", "déclenchée par les laitages", "située en fosse iliaque droite", "présente seulement après un repas gras"], e: "L'acide et la pepsine creusent la paroi du bulbe ; le repas les tamponne un temps."},
{id: "c6", ch: "clinique", g: "clin", q: "Calcul biliaire : la douleur typique est…", o: ["sous les côtes à droite, après un repas gras, irradiant vers l'épaule droite", "autour de l'ombilic, après des laitages", "en bas à gauche, avec fièvre", "dans le dos, la nuit, calmée par le repas"], e: "Après un repas gras, la CCK fait contracter la vésicule contre le calcul."}
],

/* ---------- Lexique ---------- */
lexCats: {zym: "Zymogènes", enz: "Enzymes", hor: "Hormones", meta: "Métabolisme", lieu: "Cellules et lieux", mol: "Molécules", mot: "Racines et pièges"},
lexique: [
["Zymogène (proenzyme)", "zym", "Forme inactive d'une enzyme, activée quand un fragment en est retiré. On la reconnaît à « -ogène » ou « pro- »."],
["Pepsinogène → pepsine", "zym", "Estomac (cellules principales). Activé par l'acide chlorhydrique, puis par la pepsine elle-même. Coupe les protéines en polypeptides."],
["Trypsinogène → trypsine", "zym", "Pancréas. D'après les manuels, activé par l'entérokinase dans le duodénum, puis par la trypsine elle-même ; la trypsine active ensuite les autres protéases. Le cours le fait activer par la chymotrypsine."],
["Chymotrypsinogène → chymotrypsine", "zym", "Pancréas. Activé par l'entérokinase d'après le cours, par la trypsine d'après les manuels. Coupe au milieu des chaînes de protéines."],
["Proélastase → élastase", "zym", "Pancréas. Activée par la trypsine. Coupe l'élastine et d'autres protéines."],
["Procarboxypeptidase → carboxypeptidase", "zym", "Pancréas. Activée par la chymotrypsine d'après le cours, par la trypsine d'après les manuels. Coupe le dernier acide aminé, côté COOH."],
["Prophospholipase A2 → phospholipase A2", "zym", "Pancréas. Activée par la trypsine. Coupe les phospholipides."],
["Procolipase → colipase", "zym", "Pancréas. Activée par la trypsine. Fixe la lipase aux gouttelettes de graisse recouvertes de bile."],
["Entérokinase (entéropeptidase)", "enz", "Enzyme de la paroi du duodénum : le point de départ de l'activation des protéases pancréatiques."],
["Amylase salivaire", "enz", "Bouche. Amidon → maltose et dextrines. Inactivée par l'acidité de l'estomac."],
["Amylase pancréatique", "enz", "Duodénum. Polysaccharides (amidon) → disaccharides (maltose)."],
["Maltase", "enz", "Bordure en brosse. Maltose → glucose + glucose."],
["Saccharase (sucrase)", "enz", "Bordure en brosse. Saccharose → glucose + fructose."],
["Lactase", "enz", "Bordure en brosse. Lactose → glucose + galactose. Son déficit donne l'intolérance au lactose."],
["Lipase gastrique", "enz", "Estomac. Commence à couper les triglycérides."],
["Lipase pancréatique", "enz", "Duodénum. Triglycérides → monoglycérides + acides gras. A besoin de la colipase et de la bile."],
["Pepsine", "enz", "Estomac. Coupe les protéines, uniquement en milieu acide."],
["Endopeptidase", "enz", "Coupe au milieu de la chaîne : pepsine, trypsine, chymotrypsine, élastase."],
["Exopeptidase", "enz", "Coupe en bout de chaîne : carboxypeptidase (côté COOH), aminopeptidase (côté NH2)."],
["Aminopeptidases, dipeptidases", "enz", "Bordure en brosse. Terminent la coupure en acides aminés."],
["Hydrolase", "enz", "Enzyme qui coupe une liaison en ajoutant une molécule d'eau : toutes les enzymes digestives en sont."],
["Gastrine", "hor", "Cellules G de l'antre gastrique. Stimule la sécrétion d'acide."],
["Sécrétine", "hor", "Cellules S du duodénum, au contact de l'acide. Suc pancréatique riche en bicarbonates, petite sécrétion de bile."],
["CCK (cholécystokinine)", "hor", "Cellules I du duodénum, au contact des graisses et des protéines. Contracte la vésicule, stimule les enzymes du pancréas, relâche le sphincter d'Oddi."],
["GIP", "hor", "Cellules K du duodénum. Stimule la sécrétion d'insuline après un repas (incrétine)."],
["GLP-1", "hor", "Cellules L de l'iléon et du côlon. Stimule l'insuline, ralentit la vidange gastrique, diminue la faim (incrétine)."],
["Somatostatine", "hor", "Cellules D. Frein général des sécrétions digestives."],
["Ghréline", "hor", "Estomac. Hormone de la faim."],
["Motiline", "hor", "Duodénum. Déclenche les contractions de nettoyage entre les repas (complexe moteur migrant)."],
["Glycolyse", "meta", "Dégradation du glucose : glucose → G6P → F6P → F1,6-diP → G3P → pyruvate, puis acétyl-CoA et ATP. Freinée par la PFK-1."],
["PFK-1 (phosphofructokinase-1)", "meta", "Enzyme de l'étape F6P → F1,6-diP : le point de contrôle de la glycolyse, que le fructose contourne."],
["Néoglucogenèse", "meta", "Fabrication de glucose par le foie à partir d'acides aminés, de glycérol ou de lactate. Les acides gras eux-mêmes ne peuvent pas être convertis en glucose."],
["Lipogenèse", "meta", "Fabrication d'acides gras à partir de l'acétyl-CoA, dans le foie ; première étape : l'acétyl-CoA carboxylase."],
["Cellules pariétales (bordantes)", "lieu", "Estomac. Produisent l'acide chlorhydrique et le facteur intrinsèque."],
["Cellules principales", "lieu", "Estomac. Produisent le pepsinogène et la lipase gastrique."],
["Glandes de Brunner", "lieu", "Sous-muqueuse du duodénum. Mucus alcalin qui protège la paroi de l'acide."],
["Entérocyte", "lieu", "Cellule absorbante de l'intestin, couverte de microvillosités."],
["Bordure en brosse", "lieu", "Microvillosités des entérocytes. Portent les enzymes de finition (lactase, peptidases, entérokinase)."],
["Villosités", "lieu", "Replis en doigt de gant de la muqueuse : multiplient la surface d'absorption."],
["Cryptes de Lieberkühn", "lieu", "Glandes situées entre les villosités. Renouvellent la muqueuse."],
["Cellules caliciformes", "lieu", "Produisent le mucus."],
["REL (réticulum lisse)", "lieu", "Dans l'entérocyte : reconstruit les triglycérides à partir des acides gras et des 2-monoglycérides, estérifie le cholestérol."],
["REG (réticulum granuleux)", "lieu", "Dans l'entérocyte : fabrique l'apolipoprotéine B-48, la protéine du chylomicron."],
["Appareil de Golgi", "lieu", "Dans l'entérocyte : maturation et emballage du chylomicron dans des vésicules, avant l'exocytose."],
["Apolipoprotéine B-48", "mol", "Protéine structurale du chylomicron, fabriquée dans le REG de l'entérocyte."],
["Chylifère", "lieu", "Vaisseau lymphatique au centre de chaque villosité. Recueille les chylomicrons."],
["Plaques de Peyer", "lieu", "Amas de tissu lymphoïde dans l'iléon."],
["Papille (ampoule de Vater)", "lieu", "Sur D2 : abouchement commun du cholédoque et du canal de Wirsung."],
["Sphincter d'Oddi", "lieu", "Muscle qui règle la sortie de la bile et du suc pancréatique à la papille."],
["Cholédoque", "lieu", "Canal qui amène la bile du foie et de la vésicule jusqu'au duodénum."],
["Canaux de Wirsung et de Santorini", "lieu", "Canaux du pancréas : principal (Wirsung, à la papille) et accessoire (Santorini, à la petite papille)."],
["Angle de Treitz", "lieu", "Jonction entre le duodénum et le jéjunum, suspendue par le muscle de Treitz."],
["Veine porte", "lieu", "Amène au foie le sang de l'intestin, chargé des sucres et acides aminés absorbés. Formée par la veine mésentérique supérieure et le tronc spléno-mésaraïque (veine splénique + veine mésentérique inférieure)."],
["Chyme", "mol", "Bouillie acide et grasse qui sort de l'estomac."],
["Bile", "mol", "Produite par le foie, stockée et concentrée dans la vésicule : sels biliaires, bilirubine, cholestérol. Émulsionne les graisses."],
["Sels biliaires", "mol", "Les détergents de la bile : émulsion, puis micelles. Réabsorbés dans l'iléon terminal (cycle entéro-hépatique)."],
["Micelle", "mol", "Petite sphère de sels biliaires qui transporte les graisses digérées jusqu'à l'entérocyte."],
["Chylomicron", "mol", "Lipoprotéine fabriquée dans l'entérocyte avec les triglycérides reconstruits. Rejoint la lymphe."],
["VLDL", "mol", "Lipoprotéine fabriquée par le foie pour exporter ses triglycérides dans le sang."],
["AGCC (acides gras à chaîne courte)", "mol", "Acétate, propionate, butyrate : produits par les bactéries du côlon à partir des fibres."],
["Facteur intrinsèque", "mol", "Protéine des cellules pariétales indispensable à l'absorption de la vitamine B12 dans l'iléon."],
["Bicarbonates (HCO3−)", "mol", "Base du suc pancréatique et de la bile : tamponne l'acidité du chyme."],
["Biotine (vitamine B8)", "mol", "Coenzyme des carboxylases (acétyl-CoA carboxylase, pyruvate carboxylase)."],
["-ase", "mot", "Enzyme : lipase, amylase, protéase."],
["-ogène, pro-", "mot", "Forme inactive : trypsinogène, procarboxypeptidase."],
["Cholé-, cysto-", "mot", "Bile, vessie ou vésicule : cholécystokinine, cholécystite."],
["Entéro-, gastro-, hépato-", "mot", "Intestin, estomac, foie."],
["-ite, -algie, -rrhée, -émie", "mot", "Inflammation, douleur, écoulement (stéatorrhée : graisses dans les selles), présence dans le sang (uricémie)."],
["Exocrine, endocrine", "mot", "Le pancréas fait les deux : suc digestif vers le duodénum (exocrine), insuline dans le sang (endocrine)."],
["Émulsion ≠ digestion", "mot", "Émulsionner : fragmenter en gouttelettes (action physique de la bile). Digérer : couper les molécules (action chimique des enzymes)."],
["Carboxylation ≠ carboxypeptidase", "mot", "Ajouter un COOH sur une molécule ≠ couper l'extrémité COOH d'une protéine."],
["Rétropéritonéal", "mot", "Situé derrière le péritoine, contre la paroi postérieure : presque tout le duodénum, le pancréas."]
],

/* ---------- Clinique : carte de l'abdomen ---------- */
zones: {hd: "Hypochondre droit", epi: "Épigastre", hg: "Hypochondre gauche", fd: "Flanc droit", omb: "Région ombilicale", fg: "Flanc gauche", fid: "Fosse iliaque droite", hypo: "Hypogastre", fig: "Fosse iliaque gauche", dos: "Dos", epaule: "Épaule droite"},
signes: {nuit: "La nuit, calmée par le repas", repas: "Après les repas", gras: "Après un repas gras", brutal: "Brutale, intense", vomit: "Vomissements", fievre: "Fièvre", ictere: "Ictère (jaunisse)", sang: "Sang (selles noires, vomissements)", grasse: "Selles grasses", diarrhee: "Diarrhée", gaz: "Ballonnements, gaz", transit: "Constipation", fatigue: "Fatigue, pâleur, céphalées", poids: "Amaigrissement", coup: "Après un traumatisme"},
pathologies: [
{n: "Ulcère duodénal", o: "Bulbe (D1)", z: ["epi", "dos"], s: ["nuit", "sang", "vomit", "brutal"], m: "L'acide et la pepsine creusent la paroi du bulbe quand ses défenses sont affaiblies : Helicobacter pylori, anti-inflammatoires (AINS), tabac.", x: "Crampe ou faim douloureuse au creux de l'estomac, calmée par le repas, qui revient 2 à 3 h après et réveille la nuit. Ulcère de la face postérieure : douleur dans le dos.", r: "Selles noires ou vomissements de sang (hémorragie), douleur brutale avec ventre dur (perforation).", l: "Pylore et ses 3 mL, sécrétine, bicarbonates."},
{n: "Maladie cœliaque", o: "Duodénum, début du jéjunum", z: ["omb"], s: ["diarrhee", "gaz", "fatigue", "poids", "grasse"], m: "Le gluten (blé, orge, seigle) déclenche une réaction immunitaire qui aplatit les villosités : la surface d'absorption diminue.", x: "Diarrhée, ballonnements, amaigrissement, fatigue. Souvent une simple carence : manque de fer (absorbé dans le duodénum), donc anémie, pâleur, essoufflement, céphalées ; aussi aphtes, fragilité osseuse.", r: "Anémie par carence en fer sans saignement visible : y penser.", d: "Anticorps anti-transglutaminase (IgA) et biopsies du duodénum (D2).", l: "Le duodénum, lieu d'absorption du fer."},
{n: "Pince aorto-mésentérique (syndrome de Wilkie)", o: "D3", z: ["epi"], s: ["repas", "vomit", "poids"], m: "D3 passe entre l'aorte, en arrière, et l'artère mésentérique supérieure, en avant. Après un amaigrissement important, le tissu graisseux qui les sépare fond et la pince se referme.", x: "Douleur et sensation de plénitude après les repas, vomissements, perte de poids qui entretient le problème. Soulagement en décubitus latéral gauche, à plat ventre ou en position genoux-poitrine.", r: "Vomissements répétés, amaigrissement rapide.", l: "Anatomie de D3 (bloc Anatomie de la fiche)."},
{n: "Ligament arqué médian (syndrome de Dunbar)", o: "Tronc cœliaque", z: ["epi"], s: ["repas", "poids"], m: "Le ligament arqué médian du diaphragme, inséré trop bas, comprime le tronc cœliaque, qui vascularise l'estomac, le foie, la rate et le début du duodénum. La compression augmente à l'expiration, quand le diaphragme remonte.", x: "Douleur épigastrique après les repas, amaigrissement, parfois un souffle à l'auscultation qui augmente à l'expiration. Plutôt chez des femmes jeunes et minces.", r: "Douleur après chaque repas avec perte de poids : à explorer (doppler, scanner).", l: "Diaphragme et respiration (bloc Mobilité)."},
{n: "Hématome ou rupture du duodénum après un traumatisme", o: "D1 à D3", z: ["epi", "hd", "dos"], s: ["coup", "vomit", "brutal"], m: "Un choc direct (guidon de vélo, ceinture de sécurité) écrase le duodénum contre le rachis lombaire : un hématome se forme dans sa paroi et l'obstrue. Le pancréas, voisin, est souvent touché aussi.", x: "Douleur, ventre distendu, nausées et vomissements, souvent retardés de plusieurs heures. Une rupture rétropéritonéale peut donner une douleur dorsale.", r: "Tout choc abdominal suivi de douleur ou de vomissements : urgences, même si l'enfant semble aller bien.", l: "Duodénum plaqué contre le rachis (rétropéritonéal)."},
{n: "Pancréatite aiguë", o: "Pancréas, dont la tête est logée dans le C du duodénum", z: ["epi", "hg", "dos"], s: ["brutal", "vomit", "repas"], m: "Les protéases s'activent trop tôt, dans le pancréas : il s'autodigère. Causes principales : calcul biliaire bloqué près de la papille, alcool ; aussi des triglycérides très élevés.", x: "Douleur épigastrique brutale et violente, transfixiante vers le dos, qui coupe la respiration ; position en chien de fusil ; vomissements. Lipase sanguine supérieure à 3 fois la normale.", r: "Urgence.", l: "Zymogènes, papille, triglycérides et fructose."},
{n: "Calcul biliaire : colique hépatique, cholécystite, angiocholite", o: "Vésicule, cholédoque", z: ["hd", "epi", "epaule"], s: ["gras", "fievre", "ictere", "brutal"], m: "Après un repas gras, la CCK fait contracter la vésicule contre un calcul, ou l'engage dans les canaux : la mise en tension brutale est douloureuse. Une bile concentrée et stagnante favorise les calculs.", x: "Douleur brutale sous les côtes à droite ou au creux de l'estomac, qui bloque l'inspiration et irradie vers l'épaule droite. Cholécystite : avec fièvre. Angiocholite : douleur, fièvre et ictère (triade de Charcot).", r: "Fièvre ou ictère avec la douleur : urgence (infection des voies biliaires).", l: "CCK et vésicule (blocs Hormones et Vésicule)."},
{n: "Insuffisance pancréatique exocrine", o: "Pancréas", z: ["epi", "dos"], s: ["grasse", "poids", "gaz", "diarrhee"], m: "Le pancréas ne produit plus assez d'enzymes (pancréatite chronique, mucoviscidose…) : les graisses passent sans être digérées.", x: "Selles grasses, abondantes et malodorantes (stéatorrhée), amaigrissement, ballonnements, carences en vitamines A, D, E et K.", r: "Amaigrissement inexpliqué.", l: "Lipase pancréatique, vitamines liposolubles."},
{n: "Intolérance au lactose", o: "Bordure en brosse, côlon", z: ["omb"], s: ["gaz", "diarrhee", "repas"], m: "La lactase est insuffisante : le lactose n'est pas coupé. Dans le côlon, les bactéries le fermentent (gaz) et il attire l'eau (diarrhée).", x: "Ballonnements, gaz, crampes, diarrhée quelques heures après la prise de produits laitiers.", r: "Fièvre ou sang dans les selles : autre cause à rechercher.", l: "Disaccharidases (Digestion › Glucides)."},
{n: "Intolérance héréditaire au fructose", o: "Foie", z: ["epi"], s: ["vomit", "repas", "fatigue"], m: "Déficit en aldolase B : le fructose-1-phosphate (le F1P du cours) s'accumule dans le foie et le rein.", x: "Dès les premiers fruits ou sucres chez le nourrisson : vomissements, douleurs abdominales, hypoglycémie (sueurs, tremblements, malaise) ; atteinte du foie et des reins si l'exposition continue. Dégoût spontané pour le sucré.", r: "Malaise hypoglycémique après une prise de sucre.", l: "Fructose → F1P (bloc Foie)."},
{n: "Diverticulite", o: "Côlon sigmoïde", z: ["fig"], s: ["fievre", "transit"], m: "De petites hernies de la paroi du côlon (diverticules) s'infectent. Un régime pauvre en fibres est associé à leur formation.", x: "Douleur en fosse iliaque gauche, fièvre, transit perturbé ; plutôt après 50 ans.", r: "Fièvre et douleur en fosse iliaque gauche : avis médical.", l: "Fibres (Digestion › Fibres)."},
{n: "Appendicite", o: "Appendice", z: ["omb", "fid"], s: ["fievre", "vomit"], m: "Exemple type de douleur qui migre : d'abord viscérale, mal localisée autour de l'ombilic (l'appendice dérive de l'intestin moyen), puis précise en fosse iliaque droite quand le péritoine s'irrite.", x: "Douleur péri-ombilicale qui migre en fosse iliaque droite, nausées ou vomissements, fébricule.", r: "Urgence chirurgicale.", l: "Douleur viscérale puis pariétale (Raisonner devant une douleur abdominale)."},
{n: "Carence en vitamine B12", o: "Estomac (facteur intrinsèque) et iléon terminal", z: [], s: ["fatigue"], m: "La vitamine B12 a besoin du facteur intrinsèque des cellules pariétales et ne s'absorbe que dans l'iléon terminal. Gastrite atrophique (maladie de Biermer), chirurgie de l'estomac ou maladie de l'iléon (Crohn) : carence.", x: "Fatigue, pâleur, essoufflement (anémie), paresthésies, troubles de l'équilibre ou de la mémoire.", r: "Signes neurologiques : consulter sans attendre.", l: "Carences (tableau ci-dessous)."}
]
};
