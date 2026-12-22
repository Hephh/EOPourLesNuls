# T.O.G.

- **T.O.G.** (P1 et P2, M. Alcoulombre) : page unique `outils/tog.html` + dossier `outils/tog/` :
  `techniques.js` (P2 : épaule 2e partie, coude, poignet et main, thorax) et `techniques-p1.js` (P1 : bassin, genou, cheville et
  pied, rachis lombaire, épaule 1re partie) = contenu de départ (`window.TOG_BASE` : chapitres avec `annee` et `partie` du corps,
  techniques { id, ch, titre, art, groupe, type, pos (dd, pv, dl, assis, chaise), patient, praticien, mains[], temps[], action,
  pieges[], variante, repere, resume, vf, pq }), `videos-padlet.js` (vidéo de l'école de chaque technique, voir plus bas), `app.js`
  (moteur), `anim.js` (schémas 2D) et `anim3d.js` (animations 3D, Three.js de `outils/3d/three.min.js` ; repli sur le 2D sans WebGL) : seulement pour les techniques qui n'ont pas encore de vidéo, `style.css`. `anim3d.js` (02/12/2026, « réalistes et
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
  Scènes : les 12 techniques sans vidéo (fin du poignet et main, thorax) ; les autres ont la vidéo de l'école. Les id ne changent jamais (progression, vidéos).
  - Accueil : une seule ligne « Révision T.O.G. » par année, comme M.E. (outils.js : `tog-p1` et `tog`, réorganisation du 02/12/2026 :
    « rearrange l'organisation de tog pour que ça soit mieux » ; avant, 13 lignes : une par chapitre + tirage + apprendre).
    Elle ouvre `?annee=p1|p2` sur l'onglet Techniques ; on y coche années et parties du corps (choix gardé par entrée).
    `?ch=<chapitre>` (anciens liens) : un seul chapitre. Chapitre ajouté par l'admin : visible dans la page de son année ; pour une
    année sans ligne (P3…), `ajouterAuCatalogue` ajoute au catalogue publié la ligne perso `tog-<année>` (type « tog », `annee`).
  - Dans chaque partie du corps, les techniques sont rangées par `groupe` (articulation, ou position pour le rachis), avec un
    intertitre dès que le chapitre a au moins deux groupes ; sans groupe : « Autres techniques », à la fin. L'admin le règle dans « Modifier ».
  - Onglets : Techniques (fiches avec la vidéo de l'école, ou l'animation en attendant ; antisèche), Apprendre (séance guidée : rappel actif + grille de 4 éléments
    installation/prises/réalisation/action, exercices générés, répétition mentale, pratique, Veille/Matin, répétition espacée par
    technique, séance « Noms et gestes » : 12 QCM d'association, demandée le 03/12/2026 (« j'ai du mal à associer technique et le nom ») :
    `genererQcm` kinds `geste` (vidéo ou animation sans le titre → nom), `nom` (nom → résumé du geste), `resume` (résumé → nom), pièges pris
    dans la même articulation puis le même chapitre ; correction `lienNomGeste` (nom, articulation · type · installation, résumé, « Pour s'en
    souvenir », et la technique réellement choisie en cas d'erreur) ; `geste` et `nom` entrent aussi dans les exercices mélangés),
    Tirage (comme l'examen pratique : chrono, grille, sans répétition ; la vidéo est présente mais cachée sous un cache
    à dévoiler, et démarre au dévoilement ; elle reste au-dessus de la fiche, sans doublon). Progression : localStorage `tog` synchronisé (`enregistrerModule`), maîtrise `maitrise:tog-<chapitre>`,
    `maitrise:tog` (P2) et `maitrise:tog-p1`.
  - Admin, depuis la page : modifier, masquer, ajouter des techniques ; ajouter des chapitres (année + partie du corps ; la ligne
    de l'accueil est ajoutée au catalogue publié, type « tog ») ; vidéo par technique : envoi d'un fichier (compressé dans le
    navigateur en 480p par MediaRecorder, puis découpé en morceaux d'1 Mo dans Firestore : `videos/{id}` + `morceaux/{000…}` ;
    pas de Firebase Storage sur le plan gratuit ; chaque appareil ne le télécharge qu'une fois, Cache Storage `eo-videos`)
    ou lien (YouTube et Google Drive intégrés, autres liens dans un nouvel onglet). Tout est dans `site/techniques`
    (`chapitres`, `techniques.<id>`, `videos.<id>`) via compte.js (`chargerTechniques`, `enregistrerTechniques`,
    `envoyerVideo`, `lierVideo`, `retirerVideo`, `lireVideo`).
  - Vidéos de démonstration de l'école (demande du propriétaire, 02/12/2026 : « remplace les animations 3D par la véritable
    vidéo du Padlet ») : celles des Padlet de la promo (sections TOG, publics), à la place de l'animation dans la fiche, la
    découverte, le rappel et le tirage. Affichées par le lecteur de Padlet (iframe `mediagci.padlet.com/1/widget?url=…` : le flux
    Cloudflare Stream de Padlet ; `&autoplay=true` après un clic) et une miniature `videodelivery.net/<vidéo>/thumbnails/…`,
    le lecteur ne se charge qu'au clic. Les fichiers ne sont jamais téléchargés ni recopiés : si l'école retire un post, sa
    vidéo disparaît. `tog/videos-padlet.js` (`window.TOG_PADLET`) : `tableaux` (P1, P2 : adresse, id `board_…`, section TOG)
    et `videos` { technique: [année, post, vidéo, durée en s] } ; au 02/12 : 59 vidéos (P1 47 sur 47, P2 12 sur 24 : il manque
    la fin du poignet et main, et le thorax). Fusionnées dans chaque technique : `padlet` (lien du post), `padletVideo`, `padletDuree`.
  - Nouvelles vidéos : Admin · chapitres ▸ « Vidéos du Padlet » lit l'API publique de Padlet (`padlet.com/api/10/wishes?wall_hashid=…`,
    sans identifiants), liste les vidéos non rattachées (technique proposée d'après le titre), les vidéos retirées du Padlet et
    les techniques sans vidéo ; « Rattacher » écrit `padlet`, `padletVideo`, `padletDuree` dans `site/techniques.techniques.<id>`.
    Ou « Modifier » ▸ Vidéo de l'école : coller le lien du post (la vidéo est lue sur Padlet à l'enregistrement ; lien vidé =
    plus de vidéo). Les animations restantes sont des dessins originaux (pas de reprise des vidéos ni des polycopiés).
  - Écarts du polycopié : signalés « À vérifier » dans les points d'attention, jamais corrigés en silence.
