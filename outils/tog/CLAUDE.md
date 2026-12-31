# T.O.G.

- **T.O.G.** (P1 et P2, M. Alcoulombre) : page unique `outils/tog.html` + dossier `outils/tog/` :
  `techniques.js` (P2 : épaule 2e partie, coude, poignet et main, thorax) et `techniques-p1.js` (P1 : bassin, genou, cheville et
  pied, rachis lombaire, épaule 1re partie) = contenu de départ (`window.TOG_BASE` : chapitres avec `annee` et `partie` du corps,
  techniques { id, ch, titre, art, groupe, type, pos (dd, pv, dl, assis, chaise), patient, praticien, mains[], temps[], action,
  pieges[], variante, repere, resume, vf, pq }), `videos-padlet.js` (liens des publications de l'école), `app.js`
  (moteur), `anim.js` (schémas 2D), `anim3d*.js` (animations 3D, voir plus bas), `style.css` (feuille propre, au même dessin que `viscere/style.css` ; emoji d'un chapitre affiché seulement si l'admin l'a choisi : `emojiCh`).
  Les id ne changent jamais (progression, vidéos).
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

## Animations 3D (71 techniques sur 71)
Demandes du propriétaire : « réalistes et fidèles » (02/12/2026), « des bras ou des doigts bizarres qui clipaient », « pas de bras inversés ni de positions impossibles » (03/12/2026),
« ajouter les animations sur toutes les techniques de TOG », « corrige et ne publie quand c'est parfait » (27/12/2026),
« y'en a où le bras est dans des positions anormales, comme par exemple hyperflexion anatomique » (31/12/2026).

| Fichier | Contenu |
|---|---|
| `anim3d.js` | moteur : personnages, table, lumière, prises (`resoudre` : la main va à son point, le bras suit), fenêtre translucide, vues et commandes. Three.js local ; sans WebGL ou maillage absent : schéma 2D ou « 3D indisponible » |
| `anim3d-suite.js` | les scènes, une fonction `D[id]` par technique, rangées par région ; chargé au premier besoin avec les maillages |
| `anim3d-reglages.js` | place du praticien, orientation des mains, coudes, doigts, angle de vue et décalage des flèches : **écrit par `tests/tog-poses/regler.mjs`, jamais à la main** ; il remplace ce que dit la scène |
| `epaule.bin`, `jambes.bin` | corps MakeHuman (CC0), communs aux deux personnages ; format décrit au-dessus de `lireModele` et `lireJambes` |

Source des maillages, CC0 : [MakeHuman HM08](https://github.com/makehumancommunity/makehuman/tree/a8bc2d54ff0ac92e78ff71431b1023eda42bf482/makehuman/data) (Data Collection AB, Joel Palmius, Jonas Hauquier,
Manuel Bastioni) : `3dobjs/base.obj`, `rigs/default_weights.mhw`, cibles `macrodetails/caucasian-male-young` et `universal-male-young-maxmuscle-averageweight` (0,37), adaptées aux longueurs du squelette d'ici.

**Scène ajoutée ou retouchée**
1. Relire la fiche et regarder la vidéo de l'école (comparaison seulement : jamais d'image recopiée ni publiée). Sans vidéo (main sauf poignet, dos), suivre le texte du cours.
2. Écrire l'installation (`installer`, `auBout`, `surLeVentre`…) et les prises : `tenir(k, main, repère, peau(k, repère, point, direction), doigts, { partie, pose, plie, coude })`. Le point est trouvé sur la peau par lancer de rayon.
   `liens` (points qui doivent se toucher), `liensMain` (`surPeau`, `partieDans`, `coudeDans`) et `contact` (poids du corps à corps) guident le réglage.
3. `node tests/tog-poses/regler.mjs mains <id>` (`doigts` : sans déplacer le praticien ; `prise neuf` : repartir de zéro), puis `vue <id>`, `fleches <id>` (flèches écartées des corps) et `mesurer <id>`. Un membre du patient qui suit le praticien demande les deux passes que fait `mains`.
   `vue` retient l'angle où os, mains et flèches se voient le mieux ; angle choisi à l'œil, mesure des pixels d'os visibles à l'appui, pour quelques gestes : `FORCE` de `vue-page.js`.
4. **Regarder la scène** sous au moins six angles, à chaque étape, de loin et au point de contact : les mesures ne voient ni un geste faux ni une posture étrange.
5. `node tests/navigateur/tout.mjs tog` : `parcours-tog-poses.mjs` refuse une main hors de portée, un doigt ou un corps dans la peau ou dans la table, un bras au-delà des amplitudes humaines, forcé, vrillé ou en l'air, un membre qui saute.
   Il refuse aussi une vue de départ où l'os mobilisé ne se voit pas (caché, ou pas en violet) ou une flèche cachée à plus de 40 % (`visible-page.js`, au rendu réel) : changer l'angle ou la place de la flèche.

**Bras au naturel** (patient et praticien ; 31/12/2026 : 18 gestes sur 71 dépassaient les amplitudes humaines, 16 laissaient un bras du patient en l'air à côté de la table)
- `tests/tog-poses/bras-page.js` lit les quatre bras en angles cliniques, sur 60 instants. `mesurer` en tire `bras` (degrés au-delà des amplitudes humaines ; quel bras, quel angle et quand : `forces`), `effort` (praticien : coude levé,
  poignet cassé, avant-bras en bout de course ; compté aussi dans la recherche de `mains`) et `vide` (cm d'un bras du patient en l'air, que ni main ni cuisse ne tient).
- Bras du patient mobilisé : au sens clinique, jamais par des directions devinées. `plierBras(P, côté, direction du bras, { rot, coude, pron, poignet })`, `brasVers` (poignet amené à un point), `pliDuCoude` et `tendreBras` pour les deux temps séparés.
- Bras libre : posé par `installer` selon la position. `brasPose` (coude et poignet sur la table, main à plat), `brasPendant` (procubitus près du bord), `mainSurVentre(k, côté)` si le praticien est de ce côté ;
  couché sur le côté : coussin, coude sur la table, main sous la tête, table décalée vers la tête (`c.tableX`).
- Bras du praticien encore forcé après `mains` : hauteur de table (`sol` > 0 = table plus basse), direction du regard ou point de prise, avant tout autre changement. Instant extrême hors des six mesurés par défaut : `instants` dans la scène.
- Limites du test relevées pour faire passer un geste : jamais ; c'est la scène qui change.

**Repères.** Tête du patient vers -X, plafond +Y. Décubitus dorsal : côté droit vers +Z ; procubitus : vers -Z ; décubitus latéral droit, face à +Z ; assis en bout de table, face à +X. Thorax, bassin : +Y vers la tête, +Z vers l'avant, côté droit en -X.
Praticien : `face` = angle de son regard autour de Y (0 = +Z).

**Rendu du moteur** (à regarder de près après toute retouche, en vue normale et en gros plan)
- Peau du haut du corps déformée par le processeur (`anatomie`), jambes, short et pantalon par la carte graphique (`jambes`). Le **polo** est taillé dans la même peau (`taillerPolo`, une fois) puis suit le corps à chaque image (`polo`) : jamais de volume ajouté par-dessus.
- **Ombres** en deux couches (`ombresFondues`) : net au contact, fondu dès 3 à 9 cm. Mode économie ou appareil modeste (`leger()`) : ombres simples, une image par pixel, sans anticrénelage.
- **Fenêtre translucide** (`fenetre`), dans cet ordre : `interieur` (marque au pochoir la peau de devant), `loin` (efface la profondeur de ce qui est derrière), os, `paroi` du fond (jamais sur un os), `voile`, peau, flèches.
  Ainsi un doigt enfoncé dans la chair, un pli ou l'autre jambe ne se voit pas et ne coupe aucun os. Ces doublures portent `userData.doublure` : les mesures les ignorent.
- **Praticien devant l'articulation** (`percee`, `dessiner`) : quand on tourne derrière lui, deux images se superposent : la scène entière, visible à 10 % (absente en gros plan et en mode économie), sur la scène
  sans son corps ni ses ombres (`P.corps`), où ne restent que ses mains et ses avant-bras, fondus du poignet au coude (`fondre`) ; `P.boules` ferme le poignet. Jamais à moins de 10° de la vue
  de départ, ni en gros plan depuis elle ; une fois effacé, il le reste tant que la caméra ne bouge pas (sinon il clignote à chaque passage du geste). Regarder aussi de dos : un tramage ou un trou aux bords
  francs avait l'air d'un défaut (27/12/2026).
- Tout ce qui passe à moins de 25 cm de la caméra s'efface (`degagerCamera`) : une cuisse ou une manche ne remplit pas l'écran. `vue` recule assez pour qu'un coude du praticien n'y soit jamais.
- Muscles : `fuseau`, de l'attache à l'attache, sous la peau relevée.
- Ouverture d'un geste : programmes graphiques préparés sans bloquer la page (`compileAsync` dans `monter`), puis gardés d'un geste à l'autre (`fermer` ne libère pas les matières). Une valeur propre à une scène
  passe donc par un uniforme, jamais dans le texte du shader (`fond` de `fenetre`) : sinon un programme de plus à préparer par scène.

**À respecter**
- Amplitudes humaines partout : doigts (MCP 90°, IPP 108°, IPD 72° : bornés dans `poser`), doigts voisins pliés à peu près pareil, genou 155° au plus, pronation 100° au plus,
  cheville 30° de flexion dorsale (45° en fente) ; pied d'un patient couché : pointe relâchée de 10 à 15°, dans l'axe de la jambe.
- Une main du patient posée sur le praticien suit son thorax (`localToWorld`, `transformDirection`), et une main libre du patient repose sur quelque chose.
- Objet souple entre deux corps (`coussin`) : moulé sur la peau et le pantalon, jamais un ovale posé à l'œil, qui traverse la cuisse.
- Os : violet = mobilisé, bleu gris = fixé, ambre = étage travaillé, rouge = muscle. Teinter le mobilisé en dernier (`teinter`) : la patella suit le fémur, la fibula suit le tibia. Dessinés seulement dans la fenêtre (`fenetre`), placés sous la peau relevée (`peau`), jamais au travers.
- Une prise du cours ou de la vidéo passe avant une prise plus facile à régler.
