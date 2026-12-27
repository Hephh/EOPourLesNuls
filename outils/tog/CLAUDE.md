# T.O.G.

- **T.O.G.** (P1 et P2, M. Alcoulombre) : page unique `outils/tog.html` + dossier `outils/tog/` :
  `techniques.js` (P2 : épaule 2e partie, coude, poignet et main, thorax) et `techniques-p1.js` (P1 : bassin, genou, cheville et
  pied, rachis lombaire, épaule 1re partie) = contenu de départ (`window.TOG_BASE` : chapitres avec `annee` et `partie` du corps,
  techniques { id, ch, titre, art, groupe, type, pos (dd, pv, dl, assis, chaise), patient, praticien, mains[], temps[], action,
  pieges[], variante, repere, resume, vf, pq }), `videos-padlet.js` (liens des publications de l'école), `app.js`
  (moteur), `anim.js` (schémas 2D) et `anim3d.js` (animations 3D, Three.js de `outils/3d/three.min.js` avec repli 2D ou lien Padlet sans WebGL), `style.css` (feuille propre, au même dessin que `viscere/style.css` ; emoji d'un chapitre affiché seulement si l'admin l'a choisi : `emojiCh`). `anim3d.js` (02/12/2026, « réalistes et
  fidèles ») : personnages aux proportions d'adulte (tronc au tour, mains articulées doigt par doigt, short ou polo et pantalon),
  table à têtière, lumière d'ambiance ; le praticien place ses mains par prises (gâchette, pince pouce-index, berceau, main à cheval,
  talon, thénar, hypothénar : `resoudre`), ses bras suivent par cinématique inverse ; os du poignet sous une peau translucide
  (`mainPatient`). Prises et postures calées sur les vidéos de l'école des techniques voisines (images fixes, jamais recopiées).
  Contrôle du 03/12/2026 (« des bras ou des doigts bizarres qui clipaient ») : un bras ne s'allonge plus jamais ; chaque
  scène règle la place du praticien (`place` : [x, z, orientation, inclinaison]) et ses prises (`paume`, `doigts`, `coude`, `plie`)
  pour des poignets pliés de moins de 60°, des mains à portée et aucun doigt dans le patient : mesurer avant de les changer.
  Second contrôle du 03/12/2026 (« pas de bras inversés ni de positions impossibles ») : sur les 20 images de chaque cycle, chaque bras
  du praticien reste dans les amplitudes humaines (prono-supination ±85°, poignet −60/+65°, inclinaison radiale ≤ 25° et ulnaire ≤ 38°,
  rotation de l'humérus −95/+65°, aucun bras dans son propre tronc, main jamais décrochée) ; bras du patient vérifiés aussi. Toute
  nouvelle scène ou retouche de `place`, `coude`, `paume`, `doigts` doit être remesurée selon ces limites.
  Les 12 scènes du poignet, de la main et du thorax sont complétées par les 8 techniques de l'épaule (5 P1, 3 P2).
  L'épaule et les 51 gestes de la suite ont leurs propres étapes, un gros plan sur les prises et un curseur qui suspend la lecture pour examiner une position.
  Le haut du corps des huit gestes utilise `epaule.bin`, chargé à la demande, avec la 3D simplifiée en secours.
  **Les 71 techniques ont leur animation 3D** (27/12/2026, « ajouter les animations sur toutes les techniques de TOG »). Les 51 du coude, du poignet (radio-ulnaire, carpe), du bassin,
  du genou, du pied et des lombaires sont dans `anim3d-suite.js`, chargé au premier besoin (`SUITE`, `chargerSuite` d'anim3d.js) avec `jambes.bin` : bas du corps MakeHuman (jambes, short du patient, pantalon
  du praticien ; mêmes auteurs et licence CC0 ; 13 repères : bassin puis hanche, genou, cheville, Chopart, Lisfranc et orteils de chaque côté). `fenetre` rend la peau translucide autour de l'articulation,
  `P.souple` courbe le bas du dos, `osGenou`, `osPied`, `osBassin`, `osLombaires`, `osBras` dessinent les os (violet = l'os mobilisé, bleu gris = l'os fixé, ambre = l'étage lombaire travaillé).
  Une prise (`tenir`) = un point de peau trouvé par lancer de rayon et la direction des doigts ; place du praticien, orientation des mains, coudes, doigts et angle de vue sont ensuite **calculés** par
  `tests/tog-poses/regler.mjs` et gardés dans `anim3d-reglages.js` (jamais à la main). Scène ajoutée ou retouchée : `mains <id>`, `vue <id>`, `mesurer <id>`, puis la regarder sous plusieurs angles.
  `parcours-tog-poses.mjs` refuse une main hors de portée, un doigt dans la peau, un poignet impossible ou un membre qui saute.
  Retouche d'une pose (27/12/2026, retour du propriétaire : main du patient en l'air, doigts dans la peau) : regarder la scène sous au moins six angles et à chaque étape, jamais
  seulement depuis la caméra de départ. Une main du patient posée sur le praticien suit son thorax (`localToWorld`, `transformDirection`). `plie` d'une prise : un nombre, ou quatre (index → auriculaire).
  Scènes assises : bassin du praticien vers l'avant, jambe extérieure au sol, l'autre repliée sur la table.
  Source CC0 [MakeHuman HM08](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data)
  (Data Collection AB, Joel Palmius, Jonas Hauquier et Manuel Bastioni). Fichiers de départ `3dobjs/base.obj`,
  `rigs/default_weights.mhw`, cibles `macrodetails/caucasian-male-young` et `universal-male-young-maxmuscle-averageweight`
  (0,37). Adaptation au squelette du cours, occlusion précalculée et découpe du polo. Les deux personnages utilisent
  les mêmes sommets et deux listes de triangles. Les repères 0 et 1 correspondent au thorax et à la tête, 2 à 23 au
  membre supérieur gauche, 24 à 45 au droit et 46 à la scapula mobile. Voir `lireModele` et `anatomie` pour le format.
  Revoir les contacts en gros plan sur le modèle et les angles sur le squelette après toute modification.
  La variante en fente est utilisée en décubitus dorsal pour la gléno-humérale de P1. Les id ne changent jamais (progression, vidéos).
  - Accueil : une seule ligne « Révision T.O.G. » par année, comme M.E. (outils.js : `tog-p1` et `tog`, réorganisation du 02/12/2026 :
    « rearrange l'organisation de tog pour que ça soit mieux » ; avant, 13 lignes : une par chapitre + tirage + apprendre).
    Elle ouvre `?annee=p1|p2` sur l'onglet Techniques ; on y coche années et parties du corps (choix gardé par entrée).
    `?ch=<chapitre>` (anciens liens) : un seul chapitre. Chapitre ajouté par l'admin : visible dans la page de son année ; pour une
    année sans ligne (P3…), `ajouterAuCatalogue` ajoute au catalogue publié la ligne perso `tog-<année>` (type « tog », `annee`).
  - Dans chaque partie du corps, les techniques sont rangées par `groupe` (articulation, ou position pour le rachis), avec un
    intertitre dès que le chapitre a au moins deux groupes ; sans groupe : « Autres techniques », à la fin. L'admin le règle dans « Modifier ».
  - Onglets : Techniques (fiches, animations, liens Padlet, vidéos Premium et antisèche), Apprendre (séance guidée : rappel actif + grille de 4 éléments
    installation/prises/réalisation/action, exercices générés, répétition mentale, pratique, Veille/Matin, répétition espacée par
    technique, séance « Noms et gestes » : 12 QCM d'association, demandée le 03/12/2026 (« j'ai du mal à associer technique et le nom ») :
    `genererQcm` kinds `geste` (vidéo ou animation sans le titre → nom), `nom` (nom → résumé du geste), `resume` (résumé → nom), pièges pris
    dans la même articulation puis le même chapitre ; correction `lienNomGeste` (nom, articulation · type · installation, résumé, « Pour s'en
    souvenir », et la technique réellement choisie en cas d'erreur) ; `geste` et `nom` entrent aussi dans les exercices mélangés),
    Tirage (comme l'examen pratique : chrono, grille, sans répétition ; support à dévoiler au-dessus de la fiche,
    avec démarrage de la vidéo de l'école au dévoilement pour les Premium). Progression : localStorage `tog` synchronisé (`enregistrerModule`), maîtrise `maitrise:tog-<chapitre>`,
    `maitrise:tog` (P2) et `maitrise:tog-p1`.
  - Admin, depuis la page : modifier, masquer, ajouter des techniques ; ajouter des chapitres (année + partie du corps ; la ligne
    de l'accueil est ajoutée au catalogue publié, type « tog ») ; vidéo par technique : envoi d'un fichier (compressé dans le
    navigateur en 480p par MediaRecorder, puis découpé en morceaux d'1 Mo dans Firestore : `videos/{id}` + `morceaux/{000…}` ;
    les fichiers sont mis en cache par compte Premium dans `eo-videos-<uid>`) ou lien vidéo.
  - Sur tout le module, la lecture intégrée est réservée aux Premium et à l'admin. Quand les deux supports existent, le lecteur et
    l'animation s'affichent ensemble, côte à côte sur grand écran et l'un sous l'autre sur mobile. Les autres membres
    disposent du bouton « Voir sur Padlet » au-dessus de l'animation quand elle existe.
    Les tableaux de l'école restent publics. Le site ne recopie aucun fichier vidéo du Padlet.
  - `videos-padlet.js` associe chaque technique à [année, publication] dans `window.TOG_PADLET.posts`.
    `site/techniques` conserve les fiches et le lien du post. Seul ce document est recopié dans le stockage local partagé.
    `premium/tog` contient `videos.padlet.<publication>` (identifiant du flux et durée) et `videos.complements.<technique>`
    (fichier ou lien). La lecture de ce document et des fichiers est protégée par les règles Firestore.
    `compte.js` sépare les données à l'enregistrement et vérifie les droits sur le serveur à la lecture.
  - À la mise en ligne sur main, `.github/videos-tog.js` transfère les anciennes références et actualise les deux sections
    T.O.G. du Padlet en une seule écriture atomique. Pour vérifier les associations sans écrire, utiliser
    `ESSAI=1 node .github/videos-tog.js`. En bêta, avant le premier import, un membre autorisé peut charger le catalogue
    depuis Padlet après vérification des droits par Firestore.
  - L'admin peut rattacher un post dans « Vidéos du Padlet » ou en collant son lien dans « Modifier ».
  - Aucune lecture à voix haute (25/12/2026 : « retirer écoute antisèche », puis « retire voix » dans la répétition mentale) : ne pas la recréer.
  - Écarts du polycopié : signalés « À vérifier » dans les points d'attention, jamais corrigés en silence.
