# Ostéopathie crânienne

- **Ostéopathie crânienne** (P2, matière Crânien, M. Fabre ; créé le 14/12/2026 à partir de l'Excel des techniques, de la présentation Prezi et des
  polycopiés (bases, MTR, occiput, temporal, sphénoïde, nerfs II, III-IV-VI, VIII), publiés avec l'accord de l'enseignant ; demande : techniques 18 à 34
  sauf 22, « animations 3D », théorie « comme anat snc P2 et T.O.G. mais en mieux », tirage à balayer « simple mais efficace ») : `outils/cranien.html` +
  dossier `outils/cranien/`. `donnees.js` (`window.CRANIEN` : groupes occiput, temporal, sphenoide (TD 14 à 17) ; 16 techniques `n` 18-21 et 23-34,
  id = numéro, jamais changé ; chacune a les **7 points clés** `H.cles` (axes, biseau, sutures, points craniométriques, technique, rotation, inspir/expir),
  `rem`, `v` (À vérifier), `manque` (prises de 27 et 33 non décrites : « démonstration du TD », jamais inventées), `video: true` (vidéo Premium), `d3`
  (préréglage 3D : vue, sutures en rouge, points, axes, animation) ; `H.biseaux`, `H.points` (20), `H.foramens`, `H.theorie` (6 chapitres), `H.qcm` (82),
  `H.lexique` (40 [terme, définition]), `H.phases` (inspir/expir) ; `H.questions()` = 147 questions, ids q*, b*, f*, n<numéro>, ie*, r* (repères et changements de biseau : `H.reperes`, `H.pivots`) jamais réutilisés).
  `crane3d.js` (module ES : Three.js 0.170 de `outils/3d/three.min.js`, message sans WebGL ; `crane.bin` = 22 os de BodyParts3D simplifiés, CC BY-SA 2.1 Japon ;
  repères `REPERES` en mm, x = gauche du patient ; orbite au doigt, pincement, molette, clavier ; animation du MRP (inspir = flexion) : sphénoïde +8°,
  occiput −4°, temporaux ±6° autour de l'axe jugulaire-apex du rocher, pariétaux ±3° ; limite du modèle rigide : la pointe de la mastoïde descend, contraire
  au cours, ne jamais l'affirmer à l'écran). **Sutures** (14/12/2026 : « comment différencier [les sutures de la légende], passer la souris dessus ne me dit
  pas le nom », « les os ont l'air gonflés ») : une couleur par suture de la technique, dans l'ordre de la légende (`--sut-1…6` de cranien/style.css,
  `ordreSutures`, `nomSuture`), os ramenés vers l'ivoire tant que des sutures sont colorées ; entrées `d3.sut` = `[os, os, portion?]`, portion = id de
  `SUTURES` (om, pj, pb, sp, ssq, pm, psq…) calculée par `classer` (occiput-temporal : pj à moins de 9 mm du processus jugulaire, sinon pb vers l'apex ou om
  vers l'astérion ; sphénoïde-temporal : sp si |x| < 30 mm, sinon ssq ; pariétal-temporal : pm sous l'astérion + 15 mm, sinon psq) ; rubans de suture
  construits au chargement. Nom du point, de la suture ou de l'os au survol de la souris (`.c3-survol`) et au toucher. Relief : lumières attachées à la
  caméra avec leur cible, bords assombris (`onBeforeCompile`), creux ombrés (`o.cav`) ; éclairage plus doux en mode planche. Vues endo et dessus : front
  en haut de l'écran (convention des atlas). **Geste de chaque technique** (14/12/2026 : « je veux les mouvements de la technique [...] voir en 3D les répercussions de la technique en direct »,
  à la place de l'animation du MRP, gardée seulement dans le mode 3D libre) : `GESTES` de crane3d.js, par numéro = `{ vue?, zoom?, etapes: [{ t, e: état
  { mrp, ra, bas, tr } de chaque os, f: flèches }] }` ; flèches attachées à l'os (`app` appui orange, `tr` traction bleue, `mv` déplacement vert calculé),
  couleurs `--fl-*` de cranien/style.css ; lecture en boucle (transition, maintien, retour au repos) ou étape par étape (panneau « Geste de la technique »,
  `blocGeste` d'app.js) ; déplacements amplifiés, pas d'amplitude réelle ; prises de 27 et 33 marquées « démonstration du TD » (mouvements du point 6 seulement).
  La liste regroupe les fiches par TD. Le lien 3D de chaque ligne ouvre directement le geste correspondant. La progression globale
  (techniques et QCM) reste distincte du nombre de techniques sues.
  En 3D, les commandes sous la scène permettent de zoomer, de recentrer et de masquer les noms des repères. Les étiquettes évitent
  les flèches projetées. La lecture propose un ralenti à demi-vitesse et un parcours manuel des étapes nommées avec retour au repos.
  La caméra rejoint la vue choisie en 360 ms, immédiatement en mode économie ou mouvement réduit. Le rendu est suspendu hors écran.
  Aucune flèche sur un point que le modèle rigide déplace contre le cours (mastoïde en RE, opisthion, sphéno-squameuse). Os du geste opaques, autres os
  en transparence (`G.os`, `fantome`, `OP_FANTOME` 0,16 ; demande : « os concernés opacité normale et le reste en transparent [...] pour qu'on puisse se situer »). Un préréglage
  sans animation remet le crâne au repos (`repos`) ; un à trois os seuls : caméra centrée sur eux (`centrer`). Crédits du modèle 3D et des illustrations Servier
  seulement dans À propos ▸ Contenus (demandes : « retire la mention » du panneau 3D, puis « retire ce genre de mentions » sous les planches) : ne pas les remettre sur la page. `app.js` : onglets Techniques (fiche à 7 points, « Mode rappel » `cranien-rappel`, Su / À revoir),
  Tirage (cartes à balayer : droite = Su, gauche = À revoir, toucher = retourner, flèches et espace ; filtre par os ; recto Numéro ou Intitulé
  `cranien-recto` ; reprise des À revoir), 3D, Théorie (chapitres, biseaux, points, orifices, lexique ; `#theorie/lexique/<terme>` filtre le lexique),
  Jeux (13 en trois familles, dont quatre sur le crâne 3D), QCM. Progression : localStorage `cranien` (`enregistrerModule`), maîtrise `maitrise:cranien` ; questions dans
  `outils/banque.js` (`SOURCES`), techniques, théorie et lexique dans la recherche ; `#theorie/<chapitre>/<rang>` ouvre un bloc ; crédit dans À propos ▸ Contenus. Pas d'image des polycopiés ni du Prezi. Écarts :
  « À vérifier » (lambdoïde de la 19, variante de la 34, ossification du sphénoïde, IV « strabisme convergent », Rinne ; avec leur source, constante `V` de donnees.js et
  `aVerifier` d'app.js : âge d'ossification de la SSB, 95 % du retour veineux), jamais corrigés en silence.
  Vidéos de l'école : **Premium seulement**, identifiants jamais dans un fichier du site (Firestore `premium/cranien`) ; **import automatique** à chaque
  mise en ligne sur main (14/12/2026 : « fais comme pour les vidéos de T.O.G. ») : `.github/videos-cranien.js` (étape du workflow de mise en ligne, compte de
  service ; fusion, rien d'écrit sans changement ; mêmes règles que `PREFIXE` / `REGLES` d'app.js, titres normalisés en NFC car Padlet écrit certains accents
  en deux caractères ; essai sans écrire : `ESSAI=1 node .github/videos-cranien.js`) ; import à la main toujours possible : Techniques ▸
  « Admin · vidéos Premium » ▸ « Lire le Padlet » (titres « Occiput - », « Temporal - », « Sphénoïde - » ; 28 et 29 partagent une vidéo ; aucune
  pour 18, 23, 30, 31, 34) ▸ Enregistrer.
  **Fiche d'une technique** (14/12/2026 : « manque d'image », « la disposition pc [...] fait trop mobile », « mode lexique en plus ») : sur ordinateur (conteneur ≥ 900 px)
  planche fixe à gauche, points clés à droite ; liste des techniques en cartes avec vignette (`img/t<n>-mini.webp`). Planche au choix (`cranien-planche`) :
  « Planche » = dessin au trait du crâne 3D (`img/t<n>.webp`, style des manuels : rendu « gravure » de crane3d.js, sutures de la technique en rouge) et
  « Servier » = illustration Servier Medical Art (CC BY 4.0, `img/servier-profil.webp`, `servier-dessus.webp`, repères `SERVIER` / `SV_T` d'app.js vérifiés
  sur l'image agrandie). Noms reliés par des traits (`svgLegende`) ; planche étroite (< 700 px) : numéros sur l'image et liste dessous. `planches.js`
  (`window.CRANIEN_PL` : repères projetés et place des os) et les images sont générés hors du site par un script Playwright (preset de chaque technique
  en mode `gravure`, 760 × 500, `projeter`, zoom forcé à 1 pour les vues endo) : toute retouche d'un préréglage `d3` ou d'un repère demande de les régénérer et de refaire le contrôle
  (aucun nom hors du cadre ni superposé, à 360 et 1280 px). Vue inférieure (21, 27, 28) : pariétaux et frontal jamais nommés, visibles seulement à travers le trou
  occipital et derrière la face (`nomme`, 22/12/2026). Mouvements du point 6 (même demande : « quand je passe la souris sur occiput en flexion, montre une animation ») : lignes reconnues par
  `MV_DE` d'app.js (occiput en flexion, sphénoïde en flexion, temporal en RE, RA, pariétal en RE) → bulle `#cr-mvb` au survol de la souris ou au bouton
  (feuille en bas sur téléphone) avec une bande de 6 images `img/mv-<id>.webp` (dessin au trait, flèches vertes) jouée en aller-retour, fixe si mouvement
  réduit ; images générées hors du site d'après `MOUVEMENTS` de crane3d.js (script Playwright, mode gravure, 600 × 400) : à régénérer si un mouvement change.
  **Sommaire et petits dessins** (14/12/2026 : « un petit dessin pour les axes et les biseaux et les sutures et les points craniométriques [...] rapidement naviguer
  entre suture, points [...] peu importe à quel niveau ») : sommaire des 7 points clés collé sous l'en-tête (`.cr-som`, `allerCle`, `majSommaire` : point clé en cours
  surligné, pastille teintée quand la réponse est affichée en mode rappel) ; chaque point clé a un id `cle-<clé>`. Vignettes flottantes à droite (`vignette`, agrandies
  par `ouvrirVg` dans `#cr-vgd`) : axes (`img/ax-<n>.webp` : base vue d'en haut, plus la voûte vue de dessus quand l'axe des pariétaux est concerné ; axes verticaux de RE/RI
  de l'occiput non représentés), sutures en couleur (`img/su-<n>.webp`, mêmes couleurs que la légende), points craniométriques de la nomenclature seulement (Lambda, Bregma, Ptérion, Astérion, Inion, Nasion, Basion, Opisthion : `CRANIO`, `ptsCranio`) ; **points craniométriques d'une technique** (14/12/2026 : « les points craniométriques [...] pertinents avec la technique, si on agit dessus ou si on a le doigt dessus ») = champ `cr` de donnees.js, seuls repères de la planche au trait (`planches.js` projeté d'après `cr`, image inchangée) et de la planche Servier (`plancheServier` retire les autres repères) ; point 4 : points de la nomenclature d'abord puis « Autres repères du cours » (`listePoints`, texte du cours inchangé) ; aucun pour 21, 27, 28, 29, 32, 33 ; ces points sont aussi numérotés sur l'image des sutures (`ptsSu`, positions `gen.pt` de vignettes.js, projetées lors de la génération des `su-<n>.webp` puis ramenées au recadrage : à régénérer avec elles), numérotés sur la planche (cachés sur ordinateur, la planche
  restant visible) ; coupes de principe des biseaux en SVG (`blocBiseaux`, `coupe` : entrées de `H.biseaux`, languette et rainure, boule d'attelage, ptérion F/P/S/T).
  Réglages dans `cranien/vignettes.js` (`window.CRANIEN_VG` : `ax`, `occRE`, `bis`, `su` par technique ; ligne `gen` = tailles et légendes générées) ; images générées hors
  du site par un script Playwright (mode gravure, options `coul` = sutures en couleur et `axeEp` = épaisseur des axes de `preset`) : toute retouche d'une entrée demande de
  les régénérer. Sur téléphone, fiche resserrée (interrupteurs « Rappel » et « Lexique » sur la ligne du bouton « Crâne 3D »).
  Barre du bas sur téléphone (18/12/2026 : « barre du bas trop moche ») : six colonnes égales, fond translucide flouté (opaque en mode économie), pastille `--accent-soft` derrière l'icône active ; depuis le 25/12/2026, la même barre partout (style.css, « Barre du bas »).
  Mode lexique (`cranien-lexique`) : termes de `H.lexique` soulignés une fois par point clé,
  bulle `#cr-def` (feuille en bas sur téléphone).
