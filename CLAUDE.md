# EOPour les nuls — consignes pour Claude

Plateforme de révision ostéo (P1 à P5), partagée entre étudiants, au ton **professionnel** (voir « Ton et rédaction »).
HTML/CSS/JS pur (modules ES) : pas de build, pas de npm, pas de framework, pas de serveur.
Le propriétaire débute : réponds en français et résume en une phrase ce que tu as changé.
Après chaque mise à jour poussée sur la branche (bêta), finir en proposant directement de publier sur le site (« Publier sur le site ? ») ; ne pousser sur `main` qu'après son accord.

**Un sujet = son fichier de consignes : l'ouvrir avant toute question ou retouche qui le concerne** (contenu, demandes du propriétaire, écarts signalés, contrôles à refaire).

| Sujet | Pages | Consignes |
|---|---|---|
| Révision M.E. (P2, M. Boucherat) | `outils/me-revision.html` | `outils/me-revision/CLAUDE.md` |
| **Présentation commune des modules** ; duodénum, estomac (P2, Viscéral) | `outils/duodenum.html`, `outils/estomac.html`, moteur `outils/viscere/` | `outils/viscere/CLAUDE.md` |
| Hématologie (P1) | `outils/hematologie.html` | `outils/hematologie/CLAUDE.md` |
| Physiologie du SN (P2) | `outils/physio-sn.html` | `outils/physio-sn/CLAUDE.md` |
| Physiologie endocrinienne, urinaire et reproduction (P2) | `outils/physio-endoc.html` | `outils/physio-endoc/CLAUDE.md` |
| Anatomie du SNC (P1, M. Tibessart) | `outils/anat-snc.html` | `outils/anat-snc/CLAUDE.md` |
| Anatomie du SNC de P2 (M. Tibessart) | `outils/anat-snc-p2.html` | `outils/anat-snc-p2/CLAUDE.md` |
| Anatomie musculo-squelettique (P2, S1), sujets blancs au format de l'examen | `outils/anat-msq.html` | `outils/anat-msq/CLAUDE.md` |
| Biophysique (P1 et P2) | `outils/biophysique.html` | `outils/biophysique/CLAUDE.md` |
| T.O.G. (P1 et P2, M. Alcoulombre) | `outils/tog.html` | `outils/tog/CLAUDE.md` |
| Ostéopathie crânienne (P2, M. Fabre), crâne 3D | `outils/cranien.html` | `outils/cranien/CLAUDE.md` |
| Histoire et concept (P2, Ph. Lasserre) | `outils/histoire-concept.html` | `outils/histoire-concept/CLAUDE.md` |
| Notifications, annonces, Cloud Functions | `compte.js`, `sw.js`, `functions/`, `.github/notifications.js` | `functions/CLAUDE.md` |

## Avant chaque commit
1. `node .github/versions.js` : numéros `?v=` recalculés d'après le contenu des fichiers, partout (jamais à la main ; seules les icônes gardent le leur, une icône
   qui change d'adresse fait réinstaller l'appli). Oublié, les appareils gardent l'ancien fichier avec une page neuve ; un test et la mise en ligne le vérifient.
   Refait aussi les deux index tirés des données des modules (`.github/index.js`) : `outils/banque.json` (questions et passage du cours qui y répond) et `outils/recherche.json` (textes).
2. `node --test tests/*.test.mjs` : calendrier, progression, rappels, contenus des modules (identifiants, une réponse juste par question, lexiques), versions et liens, feuilles de style (accolades), icônes, aperçu des liens. Tout passe.
3. `node tests/navigateur/tout.mjs [mot du nom]` après toute retouche de code : environ 640 vérifications dans un vrai navigateur, avec un faux compte (trois minutes ; `tests/navigateur/CLAUDE.md`). Rien à regarder.
4. Chaque page modifiée regardée à 360 px et sur ordinateur, en clair et en sombre ; aucun lien cassé.

## Structure
- `index.html` (coque : barres de navigation, préchargements), `appli.js` (toutes les vues des membres) et `admin.js` (administration et formulaires du calendrier, chargés par
  `parAdmin` d'appli.js au premier besoin, seulement par l'administrateur : 25/12/2026, l'accueil des membres pèse moitié moins). `admin.js` importe tout sous le nom « appli » (carte
  d'import d'index.html), jamais `"./appli.js"` : l'appli serait chargée deux fois. Fonction d'appli.js utile à admin.js : l'ajouter aux deux listes (un test les compare). Même règle pour `reviser.js` (pages « Réviser ») et `recherche.js`, chargés au premier besoin ou une fois
  l'accueil calme (`parReviser`, `parRecherche`, 26/12/2026).
  Design « tableau de bord » (maquette validée : version ultime, base A) : barre latérale sur
  ordinateur (Ctrl K, Aujourd'hui, Réviser, Mes erreurs, Favoris, arbre « Mes cours », Admin, Profil), barre du bas sur
  téléphone (Aujourd'hui, Cours, Réviser avec le nombre du jour, Favoris, Profil ; barre identique à celle des
  modules : style.css « Barre du bas », hauteur `--nav-h`, à utiliser pour tout ce qui se colle au-dessus). Vues `#accueil` (Aujourd'hui = **calendrier du groupe P2B**, toute la page, voir « Calendrier » plus bas),
  `#cours` (Mes cours, 13/12/2026 « range mieux » : « Reprendre » le dernier outil ouvert (localStorage `dernier-outil`, maîtrise `maitrise:<id>`),
  une section par année ouverte avec toutes ses matières en lignes (pastille, nombre d'outils, enseignant), années verrouillées, protégées ou vides
  en tuiles compactes ; `cartesAnnees`, `repriseCours`), `#p1`…`#p5` (matières l'une sous l'autre, outils en cartes), `#<année>/<matière>` (page d'une matière : outils, catégories avec maîtrise), `#revoir` (Réviser), `#erreurs`, `#marquees`, `#notes`,
  `#entrainement[/outil,outil]`, `#recherche[/texte[/type[/outil]]]`, `#favoris`, `#profil`, `#reglages`, `#a-propos`, `#admin`, `#edit-<id>`. `rafraichir()` : page redessinée quand le compte ou les droits
  arrivent, sans jamais fermer une fenêtre ouverte ni une saisie.
  Pied de page commun (À propos, Réglages). Barre latérale dépliable année ▸ matière ▸ outil ▸ onglet (`majBarreLaterale`, état gardé sur l'appareil) ;
  sous chaque outil (barre latérale, lignes de l'année et page d'une matière) : ses onglets (Résumé, Fiches, Annales…), champ `onglets: [[hash, nom]]`
  de outils.js, `ongletsDe` (demande du 09/12/2026 : « affiche plutôt les onglets que les thèmes » ; plus de liste des catégories ni de carte « Catégories »). Pages d'outils : `data-fil` et `data-retour` suivent la place
  publiée (`situerPage`), ne jamais y écrire une année en dur, ni de texte explicatif en bas de page. Chaque vue pose `document.title` (`TITRES_VUE`) ; entrée en fondu seulement quand la page change.
- **Réviser** (26/12/2026, « améliore mon site et va aussi loin que tu peux » ; benchmark UWorld, AMBOSS, Anki) : `reviser.js` = questions du jour, reprise d'une séance, séance sur mesure (matières, chapitres,
  jamais vues / manquées / marquées, annales, nombre, correction immédiate ou mode examen avec chrono), erreurs, notes, questions marquées, points faibles, avancement par matière. Calculs purs : `outils/seance.js` (testé).
  `outils/revision.html` + `outils/revision.js` jouent tout : `?mode=revoir|erreurs|marquees[&outil=]`, `?mode=seance` (localStorage `seance`, reprise possible), `?s=<questions>&x=1` (séance partagée par un lien),
  `?q=<outil>:<question>`. Questions chargées par `outils/banque.js` (`SOURCES`), index par `outils/index-banque.js` (`indexBanque`, `lienCours`). Styles `outils/qcm.css` (`rv-`), communs avec `contenu.html`.
- **Recherche** (26/12/2026) : `recherche.js` = fenêtre rapide (loupe, Ctrl K, plein écran au téléphone) et page de résultats ; `outils/trouver.js` (calculs purs, testés) : accents, pluriels, fautes de frappe,
  équivalences de nomenclature (`EQUIVALENCES`, « cubitus » et « ulna » : à compléter au besoin), extrait. Ne montre que les contenus ouverts à la personne, et jamais la réponse d'une question. Passage ouvert avec
  les mots surlignés (`outils/surligner.js`). Le texte cherché n'est pas écrit au journal. Loupe et Ctrl K aussi dans chaque module (`installerRecherche`).
- **Sous chaque question corrigée** (compte.js, `outilsQuestion`, même barre partout) : « Revoir le cours » (bloc précis), Marquer, Note, Signaler (retour « erreur » avec la question jointe). **Sous chaque bloc de cours** : « Ajouter une
  note » (`outils/notes.js`, `PLACES` = blocs de chaque module). États de module `marques`, `seances`, `notes` : synchronisés, sans règle Firestore à republier ; notes fusionnées sans perte (`fusionNotes`), gardées à la remise à zéro,
  masquées en observation, jamais montrées dans l'administration (promesse d'À propos ▸ Données).
- `outils.js` — **liste des outils** (`OUTILS`, avec leur `annee`), années (`ANNEES`), icône et teinte des matières (`ICONES_DE_MATIERES`), emoji d'origine (`MATIERES`),
  nom complet et enseignant d'une matière (`INFOS_MATIERES`). Seul endroit à modifier pour qu'un outil apparaisse.
- `icones-matieres.js` — icônes des matières et des outils (25/12/2026, à la place des emojis, différents d'un appareil à l'autre) : une seule famille au trait, dessin par `dessinIcone(clé)`,
  même teinte partout (cours, recherche, révisions, calendrier) ; `icone` d'un outil dans outils.js. Le choix de l'admin (icône, emoji ou image) passe avant. Sources et licences : en tête du fichier.
- `style.css` — thème partagé (clair/sombre via `data-theme`, composants). À réutiliser partout. Dessin (25/12/2026) : une seule police, Inter ; dégradé de la marque dans le logo seulement ;
  séparations par filets et surfaces, jamais de bordure épaisse colorée sur un côté ni de carte dans une carte ; couleur d'accent pour l'action et la page ouverte.
  Styles réservés à l'administration : `admin.css`, chargée avec admin.js (`styleAdmin` d'appli.js). Impression : `@media print` (voir « Impression »).
- `reglages.js` — réglages de l'appareil (thème, taille du texte, animations, options des QCM, notifications, hors connexion).
  Script **classique** chargé dans le `<head>` de chaque page, juste après `<meta name="theme-color">` :
  il applique le thème avant l'affichage. Lecture : `window.Reglages.lire()`. **Mode économie** (réglage `economie` : auto | on | off, Réglages ▸
  Performances) : `html[data-leger]` si activé, ou en automatique si économie de données, réseau 2G, ≤ 2 Go de mémoire ou ≤ 2 cœurs (`appareilLeger`,
  suivi des changements de connexion) : polices de l'appareil (celles du site ne sont pas chargées, `--titre` système), pas de `backdrop-filter`,
  crâne 3D sans anticrénelage et à une image par pixel CSS ; aucune fonction retirée. Images `data-media` de Firestore chargées à l'approche de l'écran
  (`hydraterMedias` de compte.js, IntersectionObserver).
- `compte.js` — comptes, progression (scores, favoris, jours d'activité), avatar ; localStorage toujours,
  + synchro Firebase si configuré.
- `progression.js` — calculs purs, testés : répétition espacée (`repeter`, `INTERVALLES`) et **fusion à trois voies** entre l'appareil et le compte (22/12/2026 ; avant,
  l'appareil le plus récent effaçait la séance faite ailleurs). Base = dernier état commun (localStorage `base:<module>`) ; `fusionModule` réunit ce qui a changé de chaque
  côté, `correctif` n'envoie que les valeurs changées. État d'un module : objets et listes d'identifiants fusionnés élément par élément ; une fiche datée (`d` ou `v`) change d'un bloc.
- `firebase-config.js` — config publique du projet Firebase (`null` = comptes désactivés, le site marche quand même).
- `firestore.rules` — règles de sécurité Firestore, publiées par la commande de mise en ligne
  (`firestore:rules`, déclaré dans `firebase.json`).
- `manifest.webmanifest`, `icones/` — appli installable (écran d'accueil). Logo du 06/12/2026 (image fournie par le propriétaire, cadre cuivré,
  rachis et main ; « rends le texte un peu plus visible ») : plaque du texte assombrie et ombre autour des lettres, fond transparent,
  PNG en 256 couleurs : `icone-192.png` (aussi favicon de toutes les pages), `icone-512.png`, `icone-maskable-512.png` (logo à 80 % sur fond
  bleu nuit, pour Android), `apple-touch-icon.png` (180 px, fond bleu nuit). `partage.jpg` (1200 × 630) = image des liens envoyés sur WhatsApp, Discord… (balises `og:` de chaque page,
  adresse absolue obligatoire). Raccourcis de l'appli installée : `shortcuts` du manifeste. La marque « EO » de la barre latérale reste en texte (logo illisible à 32 px).
- `sw.js` — service worker, rien à modifier quand le site change (sauf notifications : `push`, `notificationclick`). Requêtes en `cache: "no-cache"`, comme les en-têtes de `firebase.json`.
  Page : réseau d'abord, copie servie au bout de 4 s (`DELAI_PAGE`), 1,5 s si le site entier est gardé (`DELAI_GARDE`) ; une seule copie par page, quelle que soit sa question
  (`clePage`). Fichier versionné (`?v=`), image, modèle 3D, police (`STATIQUE`) : copie d'abord, revérifiée en arrière-plan. Autre fichier (json, script sans `?v=`) : réseau
  d'abord. Bibliothèque Firebase (gstatic) : copie d'abord, cache `eo-bibliotheques`. Demande du 14/12/2026 : « optimise le site pour les appareils peu puissants et les connexions limitées ».
- **Site hors connexion** (demande du 22/12/2026 : « que les données du site soient accessibles même hors ligne pour les gens avec APK ») : `hors-ligne.js` (côté page) demande à
  `sw.js` de télécharger la liste `hors-ligne.json` (≈ 14 Mo ; écrite par `.github/hors-ligne.js` juste avant chaque mise en ligne, `predeploy` de `firebase.json`, jamais dans le dépôt),
  puis seulement les fichiers modifiés. Automatique dans l'appli Android et l'appli installée ; ailleurs sur demande (Réglages ▸ Hors connexion, réglage `horsLigne` : null | true |
  false) ; rien sans demande avec l'économie de données. compte.js : `horsConnexion()`, événement `reseau`, `garderDonnees()` (calendrier, catalogue, contenus créés dans l'admin,
  images), `reprendreSession()` au retour du réseau (droits vérifiés, progression envoyée), icône `.reseau-puce`, message `direReseau()` ; une action qui exige le réseau lève
  `app/hors-connexion` avec une phrase en français. **Toute nouvelle page doit s'ouvrir sans réseau** : fichiers du site seulement (`polices/`, `outils/3d/three.min.js` : ni Google Fonts
  ni CDN), données relues d'abord dans localStorage. Vidéos de l'école (Padlet) : connexion nécessaire.
- Appli restée ouverte : compte.js (`verifierVersion`, `nouvelleVersion`) relit l'ETag de la page au retour dans l'appli et toutes les 10 min ;
  s'il a changé, l'accueil se recharge seul (sauf fenêtre ouverte) ; une page d'outil se recharge seule au retour dans l'appli (08/12/2026, `verifierVersion(true)`), sauf saisie en cours ou fenêtre ouverte (`saisieEnCours`), sinon bandeau « Mettre à jour » (`.maj-version`).
- `calendrier-ics.js` — `lireIcs` (lecture d'un .ics d'HyperPlanning), module importé par admin.js ; testé par `tests/ics.test.mjs` (`tests/` n'est pas publié).
- **Impression** (25/12/2026) : bouton « Imprimer » sur ordinateur (en-tête des modules : `installerImpression` de compte.js ; calendrier) ou Ctrl P. `reglages.js` passe en thème clair et déplie
  les volets le temps d'imprimer ; `@media print` de style.css retire menus et boutons ; `viscere/style.css` sort tous les blocs du chapitre, réponses masquées = lignes à remplir ; semaine du
  calendrier sur une page A4 en paysage. Absent de l'appli Android. Sujets blancs de l'anatomie musculo-squelettique : impression propre au module.
- `404.html` — page d'erreur ; seule exception à la règle des chemins relatifs (chemins absolus depuis la racine `/…`).
- `outils/<id>.html` — un outil = une page (CSS/JS en ligne + `../reglages.js` + `../style.css` + `../compte.js`).
- `outils/contenu.html?id=…` — page commune des outils **créés depuis l'admin** (QCM, fiche / schéma) : contenu lu dans
  `contenus/{id}`, images dans `medias/{id}`. Le propriétaire ajoute le contenu lui-même : ne pas coder un QCM en dur
  s'il peut passer par Admin ▸ Organisation ▸ Créer un outil.
- `outils/qcm-hemato-exemple.html` — modèle de QCM à copier (mode examen, chrono, vibrations déjà gérés), visible seulement par l'administrateur (`prive`).
- `.claude/skills/` — skills de Claude Code (non publiées : dossier caché ignoré par firebase.json). Revue du 22/12/2026 à la demande du propriétaire (« garde les
  utiles pertinents ») : gardées `impeccable` (design d'une interface existante ; lit PRODUCT.md), `web-perf` (mesures avec le serveur MCP chrome-devtools),
  `diagnosing-bugs` (reproduire un bug avant de le corriger), `writing-for-agents` (retouches des consignes). Les 34 autres sont retirées (récupérables dans git) :
  contraires aux règles d'ici (`ponytail*` : demande vague = plus petite version ; `hallmark` : thème tiré au sort), hors sujet (`anatomy` : machines
  isométriques, `diagram-design` : schémas d'informatique) ou faites pour une équipe avec des tickets. Les règles de ce fichier priment sur les skills.
- `.mcp.json` — serveurs MCP du projet (demande du 17/12/2026 : « te brancher au plus de mcp possible »), lus au début de chaque session Claude Code,
  non publiés (fichier caché) : `context7` (documentation à jour de Three.js, Firebase, Capacitor, Playwright…), `pubmed` (articles PubMed, pour vérifier un
  contenu médical), `playwright` (navigateur piloté : parcours, formulaires, captures) et `chrome-devtools` (performance, audit Lighthouse, réseau, console ;
  statistiques d'usage et envoi des adresses à CrUX coupés). Versions épinglées ; chemins propres au conteneur cloud (`/opt/pw-browsers/chromium`).
  Pas de serveur Firebase : il exigerait la clé du compte de service dans le conteneur. Connecteurs claude.ai (Google Drive…) : branchés par le propriétaire
  sur claude.ai/customize/connectors, puis nouvelle session.
- `.nojekyll` — ne pas supprimer (GitHub Pages sert les fichiers tels quels).

## Règles communes aux modules de révision
- Identifiants (questions, cartes, blocs, techniques) = clés de progression : jamais changés ni réutilisés. État gardé dans localStorage et envoyé par `enregistrerModule(id, etat)`
  (`etat.t` = date en ms) ; maîtrise écrite dans localStorage `maitrise:<id>` avant cet appel : compte.js la fait suivre d'un appareil à l'autre (module `maitrises`, `releverMaitrises`, `reunirMaitrises`) ; réponses par `noterReponse(outil, id, juste, { ch, t })`.
  Sous la correction de chaque question : `outilsQuestion(outil, id, { ch, t, corrigee })` de compte.js (fonction `outilsQ` des modules). Un bloc de fiche garde son identifiant dans le HTML (`bl-<id>`, `b-<id>`…) : adresse, note et lien « Revoir le cours » en dépendent.
- **Écart entre le cours et une source fiable : note « À vérifier » ou « Corrigé » à côté, avec un lien vers la source (DOI, texte officiel) ; la réponse attendue à l'examen reste celle
  du cours.** Relecture complète le 22/12/2026 (1 248 questions, 71 techniques) : aucune réponse à changer.
- Textes au style nominal, sans tutoiement. Schémas : sous licence libre, ou du cours avec l'accord de l'enseignant ; toute cible d'une planche se vérifie sur l'image agrandie.

## Ajouter un outil
1. Créer `outils/<id>.html` (minuscules, tirets, sans accents ni espaces).
   Pour un QCM : copier le modèle, changer le titre et l'emoji de l'en-tête, remplacer seulement `QUESTIONS`.
   Garder dans le `<head>` : la description, les trois balises d'aperçu (`og:site_name`, `og:image`, `twitter:card`), `<meta name="theme-color">` puis `<script src="../reglages.js?v=…"></script>`.
2. Ajouter son entrée dans `OUTILS` (`outils.js`) : `id` (= nom du fichier sans .html), `titre`, `annee` ("P1"…"P5"),
   `matiere`, `type`, `description`, `fichier`, `emoji`, et `onglets` si la page a des onglets (`[[hash, nom]]`). Réutiliser exactement l'orthographe d'une `matiere` existante
   (nouvelle matière : son emoji dans `MATIERES`, et si besoin son nom complet et son enseignant dans `INFOS_MATIERES`). `agenda: { matiere, note }` = cours du calendrier liés
   (« Réviser » dans la fiche d'un cours), expressions sur le texte sans accents ni majuscules.
3. En fin de partie : `noterActivite()` (chaque partie) et `enregistrerScore(id, bonnes, total)` (partie complète),
   tous deux de `../compte.js` (déjà fait dans le modèle).
4. Module avec ses propres fichiers : consignes dans `outils/<id>/CLAUDE.md`, ligne ajoutée au tableau en tête de ce fichier, données ajoutées à `tests/contenus.test.mjs`,
   à `MODULES` de `.github/index.js` (recherche, séances, liens vers le cours) et à `SOURCES` de `outils/banque.js` (révisions) ; blocs de cours reconnus par `PLACES` d'`outils/notes.js`.

## Règles
- **Toujours beau, ergonomique et optimisé** (demande du 09/12/2026 : « faire un truc beau et ergonomique optimisé à chaque fois ») : toute
  nouveauté ou retouche doit être soignée d'emblée, sans attendre qu'on le demande : composants et variables de `style.css`, hiérarchie claire
  (pastille ou icône, sur-titre, titre, texte), espacements réguliers, états vides et messages d'erreur prévus, animations discrètes (coupées si
  mouvement réduit), lisible et utilisable au doigt à 360 px comme sur ordinateur, rien d'inutile à charger ni à lire dans Firestore.
- **Demande vague = version la plus aboutie** (demande du 13/12/2026 : « quand je te dis de faire un truc vague tu essaies toujours de faire le
  plus beau et le meilleur et tu suis les retours utilisateurs des sites et apps [...] dans le domaine [...] et si besoin tu me poses des questions ») :
  avant de concevoir, faire le **benchmark** des sites et applis de référence du domaine (apprendre une langue → Duolingo, Rosetta Stone, Babbel ;
  réviser → Anki, Quizlet ; emploi du temps → Pronote, HyperPlanning) : ce que leurs utilisateurs aiment, réclament et reprochent (avis des stores,
  forums, recherche web quand elle est disponible) ; appliquer les attentes les plus citées et dire dans la réponse lesquelles ont été retenues.
  Doute réel sur l'intention, ou choix qui change le résultat : poser la question (`AskUserQuestion`) avant de construire.
- Chemins **relatifs** uniquement (le site reste ainsi déplaçable), sauf `404.html` et l'image d'aperçu (`og:image`).
- Rangées de puces (chapitres, filtres) : retour à la ligne, jamais de défilement horizontal qui sort de l'écran (demande du 08/12/2026).
- Mobile d'abord : lisible à 360 px, zones tactiles ≥ 44 px, rien qui dépende du survol. Petits liens (fil d'Ariane, pied de page) : zone
  agrandie par `padding-block` + `margin-block` négatif (même place à l'écran) ; seuls les liens dans le texte font exception.
- Clavier : lien d'évitement `.skip` vers `<main id="vue" tabindex="-1">` (accueil), élément choisi jamais caché sous une barre (`scroll-padding`), tout champ a un `<label>` ou un `aria-label`,
  `outline: none` seulement avec un autre repère visible (`:focus-within`). Vérifié par `parcours-clavier.mjs`, avec le bouton « Mes erreurs » de chaque QCM.
- Couleurs : variables de `style.css` uniquement (contraste AA vérifié avec axe : `--accent` sombre `#585ced`, texte atténué par `--muted` ou `filter: saturate()`, jamais par `opacity` ; fond rouge avec texte blanc :
  `--ko-plein`, fond vert avec texte blanc : `--ok-plein`, tous deux plus foncés en sombre). Texte réservé aux lecteurs d'écran : classe `.sr-only` de style.css
  (audit d'accessibilité du 15/12/2026, axe : préférer un texte `.sr-only` à un `aria-label` différent du texte affiché). Jamais le logo, le nom, les icônes ni les couleurs d'Instagram.
- Données venant des membres (noms, avatars, photos…) : toujours échappées avec `esc()`, jamais injectées brutes en HTML.
- Progression et comptes : passer par `compte.js`, ne pas écrire dans Firestore depuis une page.
- `synchroniser()` (compte.js) connaît chaque champ du document du membre : tout nouveau champ doit y être ajouté,
  **et** dans `firestore.rules` (puis prévenir le propriétaire qu'il faut republier les règles).
- Nouveau réglage : l'ajouter à `DEFAUTS` dans `reglages.js` et à la page Réglages (`vueReglages`).
- Fenêtres de confirmation : utiliser la modale maison (`ouvrirModal` / `confirmer`), jamais alert/confirm/prompt.
- Composant React venant d'un artifact Claude (`.jsx`) : en faire une page autonome
  avec React 18 UMD + Babel standalone en CDN (+ Tailwind CDN s'il utilise des classes Tailwind).
- Contenu médical : vérifier l'exactitude. Pas de copie intégrale des supports de la fac (le site est public).
- **Crédits des images et schémas : seulement dans À propos ▸ Contenus** (demande du 16/12/2026 : « retire les crédits, garde-les juste dans À propos ») ; jamais sous une
  image, une planche ou un jeu. Toute nouvelle illustration sous licence (Servier, Wikimedia…) : son crédit et sa licence s'ajoutent à À propos ▸ Contenus.
- **À propos = l'obligatoire seulement** (demande du 16/12/2026 : « dans à propos ne garde que l'obligatoire ») : deux sections, « Crédits et licences » (auteur, licence et
  modifications de chaque illustration, accord des enseignants) et « Données et confidentialité » (mentions RGPD) ; pas de présentation du site ni de mode d'emploi.

## Ton et rédaction (demande du propriétaire : « pro, pas familier »)
- **Vouvoiement partout, jamais « tu »** : pages, outils, messages d'erreur (`compte.js`), toasts, corrections des QCM,
  fiches. Le site est présenté comme un vrai service de révision proposé à des camarades.
- Boutons et liens à l'infinitif ou en nom (« Commencer », « Se connecter », « Créer un compte ») ; « Mes cours »,
  « Mes erreurs », « Mes QCM » pour les espaces personnels. Consignes impersonnelles possibles (« cocher puis valider »).
- Pas de texte qui parle au lecteur ou l'encourage (« Levez-vous, buvez un verre d'eau », « Conseillé si vous avez du mal… »,
  « Un examen demain ? », « Pourquoi cette méthode ? ») : style nominal ou infinitif, comme un service de révision professionnel
  (« Avant un examen », « Méthode », « Pause sans écran. », « Appuyer pour dévoiler »). Contenus de cours : définitions, listes,
  tableaux, sans question rhétorique ni formule d'assistant.
- Ton sobre : pas de « Bien joué », « Pas mal », « Pas de panique », « Ça… » ; préférer « Série terminée », « Objectif atteint ».
  « Manquée » plutôt que « ratée ». Éviter les accords qui supposent le genre du membre (« Déconnexion effectuée », pas « Déconnecté »).
- Pas d'emoji dans l'interface (menus, réglages, titres, toasts, boutons) : icônes SVG au trait (`ICONE`, `ICONES` dans
  `appli.js`). Les emojis restent seulement pour le contenu choisi par l'admin (outils, matières) et les avatars.
- **Mode sobre pour tous** (demande du 14/12/2026 : « retire le mode ludique et impose le mode sobre à tous le monde ») : plus de série de jours,
  d'objectif quotidien ni de graphique de la semaine, ni de choix à la première connexion ; derniers restes retirés le 22/12/2026 (« retire mode ludique du site »), jeux et
  séances compris. Ne pas recréer de mode ludique.

## Accès réservé aux membres connectés
- Tout le site exige un compte connecté. `reglages.js` masque la page (`html[data-acces="attente"]`) tant que compte.js n'a pas
  confirmé la connexion, sauf si l'appareil a une session connue (localStorage `session`). compte.js : `acces()` (ok, attente,
  refuse), `surAuth()` après chaque réponse de Firebase Auth, `adresseRetour()` (page à rouvrir après la connexion,
  sessionStorage `retour`). L'accueil (`<html data-porte>`) affiche l'écran de connexion (`vuePorte` ; cadre `cadrePorte`, commun à la connexion, à un accès refusé et à la maintenance,
  crédit du crâne visible sur place car À propos est réservé aux membres), les autres pages y
  renvoient ; `404.html` est publique (`<html data-public>`). **Toute nouvelle page doit importer compte.js** (sinon elle reste masquée).
- Être connecté ne suffit pas : l'accès du compte doit être valide (Admin ▸ Comptes, voir plus bas). compte.js le vérifie
  à chaque connexion (`verifierCompte()`, puis `refusAcces()` = `{ raison: attente | suspendu | expire, expire }`) ; un compte
  refusé reste sur l'accueil avec une carte qui explique pourquoi (`carteRefus`) et un bouton « Se déconnecter ».
- Firestore : toutes les lectures exigent un membre valide, fonction `membre()` des règles (catalogue, médias, contenus,
  techniques, vidéos, profils, commentaires) = connecté ET (admin, ou fiche `comptes/{uid}` active et non expirée, ou pas
  de fiche tant que le mode est « libre »). Limite : les fichiers statiques du site restent lisibles par leur adresse.
- **Membres Premium** (demande du 14/12/2026 : vidéos réservées, « bonus que je définis comme une permission », « voir dans l'accueil qu'ils sont
  premium, comme YouTube ») : `comptes/{uid}.premium = true` (Admin ▸ Personnes ▸ fiche ▸ « Membre Premium », filtre « Premium » ; `definirPremium`).
  compte.js : `estPremium()` (admin compris), `estMembrePremium()` (Premium sans être admin), droits gardés sur l'appareil. Mode d'accès « Premium »
  (5e mode de `formVerrou`) = verrou `{ premium: true, cache: true }` : ouvert aux Premium et aux personnes « Ouvert », masqué aux autres ; badge
  `.badge-premium` (`badgeAcces`) vu par l'admin et les Premium. Accueil : mention « Premium » de la marque (`html[data-premium]`, `marquerPremium`),
  sous le nom dans la barre latérale ; profil : mention. Bonus d'un module : `premium/{outil}` = `{ videos: { <id>: { post, video, duree, titre } },
  majLe }`, lu par les Premium (`videosPremium`), écrit par l'admin (`enregistrerVideosPremium`). Règles : `premium()`, `match /premium/{id}`,
  champ `premium` de `comptes`, `contenuOuvert` (**à republier**). Couleurs : `--premium`, `--premium-soft` ; badge `.badge-premium` et marque `.marque-premium` en style « luxe » (14/12/2026 : « vraiment premium, classe, luxe, imposant ») : onyx, liseré et couronne dorés (masque SVG en CSS), capitales espacées, reflet toutes les 6 s (coupé si mouvement réduit, animations off ou mode économie), identiques en clair et en sombre. Les vidéos T.O.G. restent ouvertes à tous.
- **Maintenance** (Admin ▸ Comptes ▸ Accès au site ▸ Maintenance) : `site/maintenance` = `{ actif, message, image, sel, hash, majLe }` (image : data URL ≤ 120 000 caractères, sinon `DESSIN_MAINTENANCE`), lu par
  tous avant la connexion, écrit par l'admin. Active : `acces()` = « maintenance », l'accueil affiche `vueMaintenance()` (message, mot de
  passe, connexion administrateur) et les autres pages y renvoient ; l'admin et les appareils où le mot de passe a été saisi
  (`maintenance-ok` = hash) entrent. Écoutée en direct (`ecouterMaintenance`), dernier état gardé (localStorage `maintenance`).
  compte.js : `etatMaintenance()`, `ouvrirMaintenance(mdp)`, `definirMaintenance({ actif, message, mdp, image })`, `imagePourMaintenance`, `lireMaintenance()`.
  Par personne : cible `s:site` (`CIBLE_SITE`), « Ouvert » ou « En maintenance ».
- **Accès restreint à un contenu** (Admin ▸ Organisation ▸ « Accès » d'une année, d'une matière, d'un outil, ou cadenas d'une catégorie) :
  pour tout le monde Ouvert, Restreint, Maintenance ou Masqué (`formVerrou`, `modeVerrou`).
  `site/catalogue.verrous` = `{ <cible>: { mdp?: { sel, hash }, comptes?: true, cache?: true, maint?: true, msg?, img? } }`, cible = `a:<année>`, `m:<matière>`,
  `o:<outil>`, `c:<outil>:<catégorie>`. Par personne (Accès d'un contenu ou Admin ▸ Comptes ▸ un compte ▸ Contenus de ce compte) :
  `comptes/{uid}.etats` = `{ <cible>: "maint" | "cache" }`, prioritaire ; « Ouvert » = cible dans `contenus`. État : `etatCible` (ouvert, ferme,
  maint, cache), écran : `ecranCible`, écriture : `definirEtats`. Pris en compte au chargement suivant d'une page. Entrent : l'admin, les comptes choisis (`comptes/{uid}.contenus` contient la cible) et les
  appareils où le mot de passe a été saisi (`mdp-ok:<cible>`). Les verrous du chemin s'additionnent ; `cache` = masqué aux autres.
  compte.js : `verrouDe`, `cibleOuverte`, `deverrouiller`, `verrousFermes(c, outil)`, `hacherMdp`,
  **Entrés avec le mot de passe** (demande du 09/12/2026 : « supprimer les gens qui ont accédé [à l'année pmv] suite au mdp ») : à chaque mot de passe bon (`deverrouiller`), `acces-mdp/{uid}` = `{ nom, email, cibles: { <cible>: date } }`
  (écrit par le membre, lu et effacé par l'admin : règle `match /acces-mdp/{uid}`, **à republier**) ; Admin ▸ Accès d'une cible ▸ « Entrés avec le mot de passe » (`entreesMdp`) : « Retirer l'accès » = état personnel « Masqué »
  (`definirEtats`, prioritaire sur le mot de passe), « Rétablir » le lève. Seules les entrées faites après cette version sont notées ; les autres se règlent dans « Pour certaines personnes ». Changer le mot de passe referme pour tous.
  `empreinteMdp`. Les pages d'outils affichent « Accès restreint » (`verifierContenu`, `html[data-verrou]`), une catégorie verrouillée
  est ajoutée aux catégories masquées (`avecVerrous`), `revision.html` écarte ces questions, T.O.G. retire les années fermées.
  **Rien ne s'affiche avant de connaître les accès** (22/12/2026 : un contenu masqué restait visible 3 à 5 s à la première connexion d'un appareil) : `organisationPubliee()` lit le catalogue
  dès que le compte est vérifié, sans attendre la synchronisation ; appareil qui ne l'a jamais reçu : la page attend cette lecture (5 s au plus). Nouvelle connexion : `acces()` = « attente » jusqu'à la fin
  de la vérification. Chaque lecture émet `catalogue-lu` (suivi par l'accueil) ; `catalogueOuverture()` = lecture déjà faite par la page, à préférer à un second `chargerCatalogue()`.
  Année « verrouillée » (bientôt) : ses outils ne s'ouvrent plus non plus par leur adresse. Les contenus écrits dans l'admin
  réservés à des comptes (sans mot de passe) sont aussi bloqués par firestore.rules (`contenuOuvert`). Ancien `annees[].mdp` encore lu.

## Comptes (Firebase, offre Blaze depuis le 09/12/2026 : paiement à l'usage, rester dans les quotas gratuits)
- **Notifications (fin de cours, annonces, une personne)** : `functions/CLAUDE.md`.
- **Appli Android** (demande du 09/12/2026 : « je veux bien apk », car les notifications du navigateur expirent) : dossier `android-app/` (exception à « pas de npm » comme `functions/`,
  ignoré par firebase.json) = coque **Capacitor 6** qui affiche le site en ligne (`server.url` = `https://eopourlesnuls.web.app`, le site se met à jour sans republier l'APK) ;
  `.github/workflows/android.yml` (« Appli Android » : Run workflow, ou push sur main touchant `android-app/`) génère le projet (`cap add android`), y copie `android-app/google-services.json`
  (**à fournir une fois** : Firebase ▸ Paramètres du projet ▸ Android, package `app.eopourlesnuls`), icônes tirées de `icones/`, signe avec une clé stable (`android-app/signing.enc`, créée au premier passage et chiffrée avec un mot de passe tiré du secret `FIREBASE_SERVICE_ACCOUNT`, validée par le workflow lui-même) et publie
  `https://github.com/Hephh/EOPourLesNuls/releases/download/apk/EOPourLesNuls.apk` (installation hors Play Store). Notifications par **FCM** (`@capacitor/push-notifications`) :
  compte.js `appliAndroid()`, `jetonNatif`, `enregistrerNatif` → `appareils/{id}` = `{ uid, cal, token, fin, ann, le }` (id aléatoire `appareil-id`, règle `match /appareils/{id}`, **à republier**) ;
  `notifFinPossible`, `activerNotifFin`, `desactiverNotif(Fin)`, `majNotifFin` ont une branche native (jeton relu à chaque ouverture) ; `permissionNotif` / `demanderNotif` remplacent
  `Notification.*` dans appli.js (l'API n'existe pas dans la WebView) ; pas de « Voir un aperçu » dans l'appli. functions/index.js : `envoyer` envoie un message FCM
  (priorité haute, TTL = durée de garde, canal « rappels », icône `ic_stat`) quand le document porte un `token`, sinon Web Push ; jeton refusé = document effacé.
  **Connexion Google dans l'appli** (demande du 09/12/2026) : la fenêtre Google web est refusée dans une WebView ; `connexionGoogle` utilise donc le plugin `@capacitor-firebase/authentication`
  (`skipNativeAuth`, `rgcfaIncludeGoogle` et minSdk 23 réglés par le workflow) : fenêtre Google native → `idToken` → `signInWithCredential`. **Exige l'empreinte SHA-1 de la clé de signature déclarée dans
  Firebase** (application Android ▸ Ajouter une empreinte) **puis `google-services.json` retéléchargé** (il doit contenir un `oauth_client` de type 1) ; le workflow affiche le SHA-1 (annotation du passage, résumé, notes de la version « apk »).
  Clé de signature : le cache GitHub ne la gardait pas (SHA-1 différent à chaque construction, constaté le 09/12/2026) ; elle est donc créée une fois par le workflow et gardée chiffrée dans `android-app/signing.enc` (jamais la remplacer à la main : le SHA-1 changerait). Si le secret `FIREBASE_SERVICE_ACCOUNT` change, une nouvelle clé est créée : redéclarer son SHA-1 dans Firebase. Connexion e-mail et mot de passe toujours possible.
  Navigateur et appli peuvent coexister : un appareil peut avoir les deux abonnements.
- **Retours des membres** (demande du 16/12/2026 : « un moyen sympa rapide pour les utilisateurs de me faire un feedback pour améliorer x ou y et fix bug et add content », « et beau ») :
  bouton « Faire un retour » (icône bulle +) partout : en-tête de chaque page d'outil (ajouté par compte.js, `installerBoutonRetour`, classe `.fb-ouvrir`), barre du haut de
  l'accueil sur téléphone (`#ouvrir-retour`), barre latérale sur ordinateur (`#tab-retour`), recherche Ctrl K (`#retour`, ouvert par `route()` par-dessus la page précédente), Profil.
  Fenêtre commune `ouvrirRetour()` de compte.js (`dialog.fb-dlg` : feuille en bas sur téléphone, remontée au-dessus du clavier par visualViewport, fenêtre centrée dès 640 px) :
  4 types (`TYPES_RETOUR` : bug, idee « amélioration », contenu « à ajouter », erreur « de contenu »), message (≤ 2000, consigne adaptée au type), « Joindre la page » (titre et
  onglet en cours, coché), capture facultative (`imagePourRetour`, ≤ 160 000 caractères), brouillon gardé dans l'onglet (sessionStorage `retour-brouillon`), écran « Retour envoyé ».
  `retours/{id}` = `{ uid, nom, type, texte, page, url, app, nav, os, ecran, image?, statut: nouveau | encours | fait | non, le, reponse?, repLe?, vu? }` (règle `match /retours/{id}` :
  créé par le membre, lu par l'auteur et l'admin, l'auteur ne change que `vu` et retire un retour « nouveau » ; **à republier**) ; alerte e-mail à l'admin par Web3Forms si l'alerte
  est active. Admin ▸ **Retours** (5e section, pastille = nouveaux, `sectionRetours` : À traiter, Traités, Tous, filtres par type ; carte `carteRetour` avec appareil, Ouvrir, Supprimer,
  Répondre = statut + réponse ≤ 500, « Prévenir par notification » → `envoyerNotifMembre`) ; Aperçu ▸ À traiter. Profil ▸ **Mes retours** (`remplirMesRetours` : statut, réponse,
  « Nouvelle réponse » puis `vu`). compte.js : `envoyerRetour`, `mesRetours`, `marquerRetoursVus`, `retoursAdmin`, `nbRetoursNouveaux`, `majRetour`, `supprimerRetour`, `iconeRetour`.
  Mention dans À propos ▸ Données.
- **Personnes connectées** (demande du 09/12/2026, dans l'admin seulement ; la pastille de l'accueil a été retirée le 08/12) : `users/{uid}.vuLe`
  réécrit toutes les 3 min tant qu'une page est visible (`signalPresence`, rien en observation) ; Admin ▸ Aperçu ▸ « En ligne maintenant »
  (nombre, et liste `remplirEnLigne` : `C.personnesEnLigne()` = vuLe de moins de 5 min, relu chaque minute) ; sous chaque nom, la page ou l'outil en cours : champ `users/{uid}.ou` (titre de la page, 80 car., renvoyé dans les 20 s après un changement de page ; règle `profilValide`, **à republier**).
- Connexion Google (popup) + e-mail/mot de passe. Domaines autorisés dans Firebase Auth : `eopourlesnuls.web.app` (et `hephh.github.io`, ancienne adresse).
- Données : `users/{uid}` = `{ nom, email, photo, avatar, favoris[], scores{ <id>: {best, total} },
  activite{ "AAAA-MM-JJ": n }, creeLe, vuLe, remise? }`. Favoris : la liste du compte fait foi (un favori retiré ne revient plus
  depuis un autre appareil). `remise` = date de « Réinitialiser ma progression » : un appareil qui a une remise plus ancienne efface
  sa progression locale à la synchro suivante (`synchroniser()`, règle `profilValide`). La règle `match /users/{uid}` est indispensable (synchro, scores,
  détection de l'admin) : elle avait disparu par erreur avec la messagerie, ne jamais la retirer.
  Firestore indexe chaque champ (40 000 entrées par document au plus, soit environ 2 200 questions répondues) : `firestore.indexes.json` en exempte la progression et les calendriers ; aucune recherche (`where`, `orderBy`) sur
  ces champs. Enregistrement refusé par le compte (`echecEnvoi`) : dit à la personne, rappelé dans son profil (`envoiRefuse`), signalable en un appui ; la progression reste sur l'appareil.
- Admin = UID listé dans `estAdmin()` de `firestore.rules`. L'onglet Admin s'affiche quand les règles
  autorisent la lecture de tous les profils. Il a cinq sections (refonte du 06/12/2026, Retours ajoutés le 16/12) : Aperçu, Contenus, Personnes, Retours et Site (détail plus bas).
- Admin ▸ Comptes (accès au site et mots de passe) :
  - `comptes/{uid}` = `{ email, nom, statut: actif | suspendu, type: permanent | temporaire, expire (date ou null), note (≤ 120),
    contenus? (accès directs aux contenus restreints), creePar, creeLe, majLe }` : écrit par l'admin seul, lu par le membre concerné. Un compte temporaire perd l'accès à la fin
    du jour choisi (`expire`), sans rien effacer ; le prolonger lui rend l'accès.
  - `site/acces` = `{ mode: libre | invitation, majLe }`. « Inscription libre » : tout compte créé entre, sauf suspendu ou
    expiré. « Sur invitation » : seuls les comptes créés ou validés par l'admin (fiche `comptes/{uid}` active) ; les autres
    voient « Accès en attente de validation ». Avant de passer en invitation, le bouton « Valider N comptes sans accès
    défini » donne une fiche active aux membres déjà inscrits.
  - **Alerte e-mail** (demande du 04/12/2026 : « recevoir un mail quand un nouvel inscrit est en attente ») : Admin ▸ Comptes ▸ Alerte e-mail
    (`formAlerte`) : clé d'accès Web3Forms (gratuite, créée sur web3forms.com à l'adresse de l'admin, jamais dans le dépôt) dans
    `site/notifications` = `{ cle, actif, majLe }` (lu par tout compte connecté, écrit par l'admin ; règle `match /site/notifications`).
    `verifierCompte()` → `alerterAttente(u, attente)` (09/12/2026 : « pas reçu de mail malgré le nouvel inscrit » : aussi en inscription libre, pour un compte sans fiche créé il y a moins de 2 jours, `creeAuth` = date de création Firebase Auth ; sujet « Nouvel inscrit » ou « Nouvel inscrit en attente ») : le navigateur de la personne POST sur `api.web3forms.com/submit` (nom, e-mail, date,
    lien vers l'admin), une fois par compte et par appareil (localStorage `alerte-attente:<uid>`), rien en observation. compte.js :
    `lireNotifications`, `definirNotifications`, `testerNotifications` (bouton « Envoyer un essai »). Mention obligatoire dans À propos ▸ Données.
  - Créer un compte (nom, e-mail, mot de passe proposé au hasard, permanent ou temporaire) : `creerCompte()` passe par une
    seconde application Firebase en mémoire (`initializeAuth` + `inMemoryPersistence`), pour ne pas déconnecter l'admin.
    Les identifiants s'affichent une fois, à transmettre à la personne ; le mot de passe n'est enregistré nulle part.
  - Fiche d'un compte : durée (permanent, temporaire jusqu'au…, raccourcis +1 jour/semaine/mois/an), suspendre, note, e-mail
    de réinitialisation du mot de passe (`motDePasseOublie`), supprimer (données + fiche ; `supprimerDonneesMembre`, qui pose `comptes/{uid}.supprimeLe`).
    Comptes supprimés listés à part, section « Corbeille » d'Admin ▸ Comptes (`aLaCorbeille` : `supprimeLe`, ou ancien cas suspendu sans profil) ;
    « Rendre l'accès » = `majAcces(…, { restaurer: true })` (retire `supprimeLe`, la personne repart de zéro).
    « Changer mon mot de passe » pour l'admin (`changerMotDePasse` : ancien mot de passe redemandé).
  - compte.js : `comptesAdmin()`, `majAcces(uid, { statut, expire, note, email, nom })`, `definirModeAcces(mode)`,
    `creerCompte({ nom, email, mdp, expire, note })`, `supprimerDonneesMembre(uid, info)`, `changerMotDePasse(ancien, nouveau)`.
  - Limites de Firebase (sans serveur) : personne ne peut lire ni imposer le mot de passe d'un autre compte (seulement
    l'e-mail de réinitialisation) ; la connexion elle-même (Authentication) ne s'efface que dans la console Firebase, le site
    bloque l'accès et efface les données. La création par e-mail exige le fournisseur « Adresse e-mail/Mot de passe » activé.
- **Mode observation** (demande du 03/12/2026 : « voir le site comme si c'était le compte sélectionné [...] les changements ne sont pas
  sauvegardés ») : Admin ▸ Comptes ▸ un compte, ou Membres ▸ fiche ▸ « Observer ce compte » → `C.ouvrirObservation({ uid, nom })` ouvre
  `index.html?observer=<uid>&nom=…` dans un nouvel onglet. `reglages.js` (en tête) garde l'observation dans sessionStorage (propre à
  l'onglet) et remplace `window.localStorage` par une copie en mémoire (sessionStorage `observation-donnees`, seuls réglages, session,
  catalogue et noms des calendriers repris de l'appareil), `window.OBSERVATION`, `html[data-observation]`, bandeau `.obs-bandeau` (Quitter).
  compte.js : `OBS`, `observation()`, `fb.F` sans écriture (`sansEcriture` : setDoc, updateDoc, deleteDoc, addDoc, writeBatch sans effet),
  `fb.A` sans connexion ni déconnexion (`sansConnexion`) ; à la connexion, l'admin est vérifié (`testerAdmin`) puis `courant` = compte
  observé, `adminCache = false` : progression lue par `synchroniser()`, droits par `verifierCompte()`. Une page qui écrit dans localStorage
  sans passer par `localStorage` global (autre onglet, IndexedDB) n'est pas couverte.
- **Historique d'un membre** (demande du 03/12/2026, avec mention obligatoire dans « À propos » ▸ Données et confidentialité, RGPD) : bouton
  « Historique » de Membres ▸ fiche et de Comptes ▸ un compte (`historiqueMembre`). `journal/{uid}/entrees/{id}` = `{ type: connexion | visite |
  page | score | deconnexion, quoi, detail, page, le, ip, ville, pays, app, nav, os }`, écrit par le membre, lu et effacé par l'admin seul (règle
  `match /journal/{uid}/entrees/{id}`). compte.js : `journaliser` (connexion Google ou e-mail, ouverture du site une fois par onglet, chaque page
  et vue de l'accueil, chaque score, déconnexion ; rien en mode observation), `lieu()` (IP et ville via ipapi.co, sinon ipwho.is, une fois par
  onglet, sessionStorage `journal-lieu`), `journalMembre(uid)` (50 dernières entrées ; efface celles de plus de 90 jours). Ne jamais retirer la mention.
  **Historique refait le 14/12/2026** : entrées regroupées en visites (30 min d'écart), résumé, filtres, recherche, pages de 100 (`journalMembre(uid, { avant })` → `{ entrees, suite }`), export CSV, `effacerJournalMembre`.
  **Questions** (demande : « savoir sur quelles questions ils sont ») : `noterReponse(outil, id, juste, { ch, t })`, `t` = énoncé (champ `q` de la question ; tout nouvel appel doit le passer) ; compte.js `suivreQuestion` met « <page> › <énoncé> » dans `users/{uid}.ou`
  (affiché dans « En ligne maintenant » : dernière question corrigée) et écrit 45 s après la dernière réponse (ou à la fermeture de la page) une entrée `questions` = `{ quoi: page, nb, ok, qs: énoncés manqués (≤ 10) }` (règles : champs `nb`, `ok`, `qs`, **à republier**).
- Organisation (Admin ▸ Organisation) : années (ajouter, renommer, monter, verrouiller, supprimer), matières d'une
  année (nom, emoji, nom complet, enseignant), place et visibilité de chaque outil, catégories internes masquées
  (champ `categories` d'un outil dans `outils.js`). Tout est publié dans le document public `site/catalogue`
  (`{ annees, matieres, outils, masques, verrous, majLe }`, lu par les membres, écrit par l'admin seul) via `chargerCatalogue()` /
  `enregistrerCatalogue()` de `compte.js`. Tant que rien n'est publié, l'accueil suit `ANNEES` et `OUTILS` de `outils.js`.
  Un nouvel outil (nouvelle page) s'ajoute toujours dans `outils.js` ; l'admin choisit ensuite où il s'affiche.
  Si sa matière n'existe pas encore dans l'organisation publiée, `appliquerCatalogue()` la crée à l'affichage (tant que
  l'admin n'a pas placé l'outil) ; elle est enregistrée à la publication suivante de l'admin.
  Outil qui change de `matiere` dans `outils.js` : ajouter l'ancienne à `MATIERES_QUITTEES` (compte.js), car chaque publication de l'admin recopie la place de tous les outils et
  le retiendrait dans l'ancienne (24/12/2026, anatomie musculo-squelettique sortie de l'anatomie du SNC).
- **Calendrier P2B** (accueil ; emploi du temps du groupe P2B seulement, `GROUPE_CAL` dans appli.js, pas de choix d'année ; demande du propriétaire du 03/12/2026 : « un joli calendrier que l'administrateur peut modifier [...] il doit faire
  toute la page d'accueil ») : cours, TD / pratique, CC, partiels, autre. `site/calendrier` = `{ evenements: { <id>: { date, debut, fin,
  type: cours | td | cc | partiel | autre, matiere, prof, salle, titre, note, annee, serie } }, majLe }` (lu par les membres, écrit par
  l'admin ; règle `match /site/calendrier`). compte.js : `calendrierLocal()` (localStorage `calendrier`), `chargerCalendrier()`,
  `enregistrerEvenements({ <id>: événement | null })`, `nouvelIdEvenement()`. appli.js : `vueAccueil` / `dessinerCalendrier`
  (en-tête `heroCalendrier` : date du jour, cours en cours ou prochain ; vue Semaine = grille horaire sur ordinateur (`placerJour` range
  les cours qui se chevauchent côte à côte, ligne rouge de l'heure actuelle) et bande des jours + agenda du jour sur téléphone ; vue Mois ;
  choix gardé dans `calendrier-vue` ; couleur d'une matière : `--h` → `--ev-fond`,
  `--ev-trait`, `--ev-encre` dans style.css) (pas de bandeau « Prochains contrôles » : retiré à la demande du propriétaire, les CC et partiels sont en rouge dans le calendrier), fiche d'un événement
  (`ouvrirEvenement`, « Ajouter à l'agenda » = fichier .ics), admin : `formEvenement` (ajouter, modifier, dupliquer ; « Répéter chaque
  semaine / deux semaines jusqu'au » = série ; modifier « les suivants de la série »), `supprimerEvenement` (celui-ci ou la suite).
  Import (admin, « Importer un emploi du temps ») : fichier .ics d'HyperPlanning (`lireIcs`, `formImportCal`), période Du/Au, vacances en option,
  « Remplacer » efface les autres événements de la période ; id stable `hp<numéro du cours>` (réimporter met à jour) ; « CC » dans le mémo = cc, « Partiel » dans le mémo ou matière « EXAMEN » = partiel, champ TD = td.
  Recherche et filtres (demande du 06/12/2026 : « le meilleur de chacun des concurrents comme pronote hyperplaning », surtout sur téléphone) :
  champ de recherche instantanée (`CAL.q`, `filtrerCal`, `texteEv` : matière, titre, enseignant, salle, note, type, état, date en toutes lettres ;
  sans accents ; mots surlignés par `surligne`) → vue Résultats (`vueResultatsCal` : nombre, heures hors annulés, à venir, prochain, export .ics
  groupé `enregistrerIcs`, passés repliés) ; puces de filtre (`puceFiltres` : Examens, Cours, TD, Annulés/modifiés, puis les matières ; choix
  gardé dans localStorage `calendrier-filtres`) ; vues Semaine, Mois, Liste (`vueListeCal`, deux semaines) dans `calendrier-vue` ; titre de la
  période = sauter à une date (`#cal-date`) ; le week-end sans cours d'ici dimanche, ouverture et « Aujourd'hui » sur la semaine suivante (`departCal`, vues Semaine et Liste) ; balayage gauche/droite (jour en vue Semaine sur téléphone, sinon période) ; raccourcis clavier
  `/` (recherche), ← → (période), `t` (aujourd'hui). État d'un cours (comme Pronote) : champ `etat` = "" | modifie | annule (`evenementSur`
  de compte.js, select « Statut » de `formEvenement`, import d'un cours STATUS:CANCELLED = annulé, export .ics STATUS:CANCELLED) ; badge
  `ETATS_EV`, classe `classeEv` (annulé barré) ; un cours annulé ne compte ni dans « En cours / Prochain » ni dans les heures.
  Vacances et jours fériés (22/12/2026 ; HyperPlanning les exporte comme des cours de 8 h à 20 h) : `C.sansCours(e)`, journées entières sans heures (à l'import, à l'affichage, et une
  fois dans les données publiées, à l'ouverture du site par l'admin), réunies en une période (`congesCal`, `carteConge` avec la date de reprise) ; ni cours, ni rappel, ni heures comptées.
  Fiche d'un cours ▸ « Réviser » : outils liés (`outilsEvenement`, champ `agenda` de outils.js). CC ou partiel à venir ▸ « Préparation » : avancement dans ces outils, rythme jusqu'à la date, séance
  déjà réglée (`reviserEvenement`, `dessinerPreparation` de reviser.js) ; seulement dans la fiche, jamais en bandeau.
  Plusieurs calendriers (demande du 03/12/2026 : « un calendrier différent pour certains utilisateurs ») : celui par défaut (`GROUPE_CAL`,
  `site/calendrier`) et des calendriers supplémentaires `calendriers/{id}` = `{ nom, evenements, majLe }` ; un compte suit
  `comptes/{uid}.calendrier` (absent = par défaut ; gardé dans `droits.calendrier`, `C.monCalendrier()`). Admin : bouton « Calendriers »
  (`gererCalendriers` : afficher, créer, renommer, supprimer, `comptesCalendrier` = cases à cocher) ; ajout et import vont au calendrier
  affiché (`calId()`, choix gardé dans le compte de l'admin, `users/{uid}.cal` via `C.calendrierAdmin()` / `choisirMonCalendrier`, donc le même sur tous ses appareils ; ancien `calendrier-admin` en repli). compte.js : `listeCalendriers`, `nommerCalendrier`, `supprimerCalendrier`,
  `definirCalendrierCompte`, `choisirMonCalendrier`, `calendrierAChoisir`, `calendrierDuMembre`, et le paramètre `cal` de `calendrierLocal`, `chargerCalendrier`, `enregistrerEvenements` (localStorage `calendrier:<id>`).
  Choix par le membre (demande du 03/12/2026) : à la connexion s'il n'a ni choix ni attribution et qu'il existe au moins un calendrier
  supplémentaire (`proposerCalendrier` → `choisirCalendrier`), puis Réglages ▸ Calendrier ; `users/{uid}.cal = { id, t }` (synchronisé,
  localStorage `calendrier-choix`). L'admin corrige par « Comptes » (`comptes/{uid}.calendrier` + `calendrierLe`) : le plus récent l'emporte.
  Groupe à la création du compte (28/12/2026) : `GROUPES_INSCRIPTION` d'appli.js (P1B = `calendriers/p1b`, P2B = par défaut ; un groupe de plus s'y ajoute à la main, la liste n'étant pas lisible
  avant la connexion), facultatif ; sans choix, ou avec Google, la fenêtre ci-dessus le demande juste après. `inscriptionEmail` / `connexionGoogle(cal)` → `calEnAttente`. P1B créé une seule fois à la mise en
  ligne par `.github/calendriers.js` (fichier chiffré : dépôt public ; ne jamais y mettre un .ics, il porte le nom et la date de naissance d'un étudiant), puis géré dans l'admin.
  L'ancienne annonce de l'accueil n'est plus affichée (Admin ▸ Organisation renvoie au calendrier).
- Social (membres connectés seulement, tout passe par `compte.js`) :
  - `profils/{uid}` = `{ nom, photo, avatar, majLe }` : profil public (pas d'e-mail ni de progression), tenu à jour
    par `synchroniser()`, `changerNom()`, `majAvatar()`, effacé avec le compte.
  - Commentaires d'un outil : `commentaires/{outil}/liste/{id}` = `{ de, nom, photo, avatar, texte (≤ 500), le }` ;
    bouton bulle sur chaque ligne d'outil ; l'auteur ou l'admin supprime. Nombre de commentaires gardé 10 min par onglet
    (`nbCommentaires`, sessionStorage `nb-com`, `oublierNbCom` après un ajout ou une suppression) : quota de lectures du plan gratuit.
  - J'aime sur un commentaire (demande du 09/12/2026) : champ `aimes` = `{ <uid>: true }` du commentaire (`aimerCommentaire`, règle `update` limitée à son propre uid, **à republier**), cœur et compteur sous la fiche ;
    photo importée (champ `image`) et pseudo toujours lus dans le profil public (`C.profils`, mis en cache), le commentaire ne garde que nom, photo Google et avatar du moment.
  - Pas de messagerie privée (retirée à la demande du propriétaire).
- Admin (refonte du 06/12/2026 : « réorganise le panel admin entièrement pour optimiser à fond fonctionnellement et esthétiquement ») :
  barre de cinq sections `.adm-nav` (`SECTIONS_ADMIN`, section gardée dans localStorage `admin-onglet`, pastille = inscriptions en attente, retours nouveaux) :
  **Aperçu** (`sectionApercu` : « À traiter » = inscriptions en attente, accès temporaires qui finissent dans la semaine, accès expirés,
  maintenance active, retours, chacun mène au bon filtre ; chiffres d'activité en une bande ; graphique, outils les plus joués ; présence (fondu quand
  la liste déborde) ; « Inscriptions récentes » (5 dernières, à la place des séries : mode sobre ; « Toutes » = Personnes triées par inscription) ; « Questions les plus manquées » par le groupe et chapitres les
  moins réussis (`remplirManquees`, `formManquees`, `bilanGroupe`), à partir des profils déjà lus),
  **Contenus** (`sectionContenus` : calendrier, années, matières ; outils en lignes dépliables `ligneOutilAdm` / `brancherOutil`, une seule
  ouverte (`outilDeplie`), recherche et filtres par année, hors accueil, cachés ; corbeille des outils ; « Titre et emoji » = `formOutil`),
  **Personnes** (`sectionPersonnes` : comptes et membres réunis par `personnesDe`, recherche (nom, e-mail, note), filtres par accès : en attente,
  temporaires, expirés, suspendus, corbeille (listes déroulantes sur téléphone) ; tri en liste déroulante (`TRIS_PERSONNES` : dernière visite,
  inscription, nom, réussite, parties sur 7 jours ; colonne « 7 jours » à la place de « Série ») ; badges d'accès sur une ligne (`dateBadge` : année
  omise à moins de 300 jours) ; « Exporter » = CSV de la liste affichée (`exporterPersonnes` : « ; », BOM, cellules commençant par = + - @ neutralisées) ;
  **sélection et actions groupées** (20/12/2026, « améliore le panel admin ») : case par ligne (`.adm-pers-l` = `label.adm-sel` + ligne ; pas de case pour
  l'admin ni la corbeille), Maj + clic = plage, « Tout sélectionner » (état intermédiaire), Échap ; sélection `selPersonnes` gardée d'un filtre à l'autre,
  vidée au changement de section et après une action ; barre `.adm-lot` collée en bas (au-dessus de la barre du bas sur téléphone, où « Actions » ouvre une
  feuille) : accès permanent, temporaire (date), suspendre ou réactiver (date de fin gardée), Premium ou le retirer, Notifier (`formAnnonce` avec les uids :
  « Personnes » ouvert, cases cochées), Exporter ; `confirmerLot` = noms, avancement, écritures une à une (`C.majAcces`, `C.definirPremium`) puis
  `rafraichirAdmin()` ; filtre « En attente » : bandeau « Tout valider ». `fichePersonne` (`.fiche-perso`) = en-tête, raccourcis Notifier, Historique,
  Observer, Mot de passe, puis Accès, Activité (jours actifs sur 30 jours, parties sur 14 jours, meilleurs scores), Supprimer ; Enregistrer collé en bas ;
  focus sur le titre ; panneau à droite dès 941 px (`dialog.modal:has(> .modal-corps > .fiche-perso)` dans admin.css)),
  **Recherche** (`paletteAdmin`, « / » ou Ctrl K dans l'administration, champ en tête du rail, loupe de l'en-tête sur téléphone) : actions, réglages du site,
  sections, filtres, personnes (fiche), outils (dépliés dans Contenus), à partir des données déjà chargées ; touches 1 à 5 = sections (aide « ? »),
  **Site** (`sectionSite` : inscription libre ou sur invitation, maintenance, alerte e-mail, version bêta, historique des mises en ligne,
  sauvegarde JSON, mon mot de passe). Comptes et membres : `donneesAdmin()` (C.comptesAdmin, relu au plus une fois par minute) ;
  après toute écriture sur un compte : `rafraichirAdmin()` (le cache est vidé, la position de la page est gardée). Éditeur `#edit-<id>` pour les outils créés ici (import de QCM collés
  en texte : `Q:` / `+` juste / `-` faux / `E:` explication, ou `A)…` + `Réponse : A, C`).
- Images (pas de Firebase Storage sur Spark) : réduites dans le navigateur, gardées en data URL. `medias/{id}` = `{ data, nom, le }`
  (admin) ; `<img data-media="id">` est rempli tout seul (`hydraterMedias`). Photo de profil importée : champ `image`
  (≤ 90 000 caractères) dans `users` et `profils`. Catalogue : `annonce`, `images: { <outil>: { <catégorie>: mediaId } }`,
  et par outil `titre`, `emoji`, `nouveau`, `perso` (outil créé depuis l'admin).
- Thème (par défaut `clair`) : `clair | papier | menthe | auto | sombre | oled | nuit` → `data-theme` (light/dark) + `data-nuance` (papier, menthe, oled, nuit).
- Répétition espacée (`compte.js`) : `noterReponse(outil, question, juste, { ch })` à chaque question corrigée (M.E. via
  `record()` de `app.js`, `contenu.html`, `revision.html`), `planifierRevision(…, "bientot"|"jours"|"sue")`, `aRevoir()` (20/jour max),
  `erreurs()`, `maitrise(outil)`. Données : localStorage `revisions` + `users/{uid}.revisions` (fusion dans `synchroniser()`).
  Règle (`repeter`, 22/12/2026) : une question ne s'éloigne (2, 4, 7, 15, 30 jours) que si elle est réussie à l'échéance ; réussie en avance, sa date ne bouge pas ; manquée, elle revient le lendemain.
- **Valider ou réinitialiser un module** (demande du 09/12/2026 : « pouvoir clear ou valider certains modules ou matières ») : Profil ▸ Mes QCM (bouton engrenage de chaque ligne, `gererProgression`) et page d'une matière (« Valider ou réinitialiser la matière »).
  Valider = `definirValides(ids, bool)` : état de module `valides` = `{ t, l: [id d'outil] }`, l'outil n'alimente plus `aRevoir()` ni `erreurs()` (progression gardée), badge « Validé ».
  Réinitialiser = `reinitialiserOutils(ids)` : état de module `reinit` = `{ t, o: { <id>: ms } }` ; `synchroniser()` l'applique une fois par appareil (`appliquerReinit`, localStorage `reinit-vu:<id>`),
  écarte les scores du compte, les révisions et états de module plus anciens que la date. T.O.G. P1 et P2 partagent l'état `tog` (remis à zéro ensemble). Pas de règle Firestore à republier (champ `modules`).
- Taille du texte : réglage `texte` (85 à 140 %) → variable CSS `--texte` posée par `reglages.js` sur `<html>`.

## Mise en ligne
Site : https://eopourlesnuls.web.app (Firebase Hosting, config `firebase.json`).
Repo `Hephh/EOPourLesNuls`, branche `main`. Mise en ligne automatique : `.github/workflows/mise-en-ligne.yml` publie site + règles
à chaque push sur `main`, si le secret GitHub `FIREBASE_SERVICE_ACCOUNT` (clé JSON du compte de service `github-mise-en-ligne`) existe ;
sinon (ou si l'action échoue, onglet Actions du dépôt), demander au propriétaire de lancer dans Cloud Shell (https://shell.cloud.google.com/?show=terminal) :
`cd ~/eo-deploy && git pull && firebase deploy --only hosting,firestore:rules,firestore:indexes --project eopourlesnuls`
(cette commande publie aussi `firestore.rules` : plus besoin de les coller dans la console)
(si Firebase refuse : `firebase login --no-localhost`, c'est lui qui saisit le code).
Index Firestore : étape à part du workflow, sur `main` seulement, qui ne bloque jamais la mise en ligne ; si elle avertit d'un droit manquant, le compte de service doit recevoir le rôle « Administrateur d'index Cloud Datastore ».
En-têtes de sécurité (`firebase.json`) : posés sur `/` et `**/*.html` seulement (page impossible à intégrer dans un autre site, caméra, micro et position refusés), jamais sur `/__/auth/`, que la
connexion Google ouvre dans un cadre.
Versions (demande du 03/12/2026 : « reverse les versions depuis l'espace admin ») : Admin ▸ Site ▸ Historique des mises en ligne
(`historiqueVersions`) liste les mises en ligne de Firebase Hosting et remet en ligne une version (compte.js : `versionsSite`, `restaurerVersion`,
API `firebasehosting.googleapis.com/v1beta1`, jeton OAuth Google, portée `auth/firebase`, demandé par une fenêtre Google sur une seconde
instance de Firebase en mémoire, gardé 50 min en mémoire). Ne touche ni les données ni les règles. Le workflow publie avec `-m "<commit> · <titre>"`.
**Version bêta** (demande du 06/12/2026 : « prévisualiser la branche en beta sur l'espace admin un peu comme l'observation de compte ») :
tout push sur une autre branche que `main` est publié par le même workflow sur le canal de prévisualisation `beta` de Firebase Hosting
(`hosting:channel:deploy beta --expires 30d`, règles Firestore non publiées), avec `beta.json` = `{ branche, commit, titre, le }` (généré
par le workflow, jamais dans le dépôt ; en-tête CORS pour l'adresse publique dans firebase.json). Admin ▸ Site ▸ « Ouvrir la version bêta » (lien direct vers `ADRESSE_BETA`, adresse fixe du canal, sans compte Google : demande du 06/12/2026,
« ne pas avoir à me connecter à chaque fois ») ; « Publier la version bêta » (`ouvrirBeta`, compte.js `versionBeta` : API Hosting `channels/beta`, même jeton Google que les versions) ouvre l'adresse
`eopourlesnuls--beta-….web.app` dans un nouvel onglet. Sur cette adresse : `html[data-beta]` et bandeau `.beta-bandeau` (reglages.js, au-dessus
de celui de l'observation), mêmes comptes et **mêmes données** (écritures réelles), accès réservé à l'admin (`BETA` de compte.js →
`refus = { raison: "beta" }`, carte de `carteRefus`) ; l'observation d'un compte y fonctionne aussi. Domaine à ajouter une fois dans
Firebase ▸ Authentication ▸ Domaines autorisés si le compte de service n'a pas le rôle « Administrateur Firebase Authentication ».
Suivi des modifications (demande du 06/12/2026 : « affiche les modifications en live sur la beta [...] pas encombrant ») : `.github/beta-info.js`
écrit dans `beta.json` aussi `changements` (commits `origin/main..HEAD`, sans les lignes Co-Authored-By et Claude-Session) et `regles` (texte de
firestore.rules). reglages.js : le bandeau bêta affiche la dernière modification ; un appui ouvre le panneau `.beta-panneau` (historique, détails
dépliables) ; `beta.json` relu toutes les 30 s tant que la page est visible, bouton « Actualiser » quand un nouveau commit est publié.
**Journal des modifications** (demande du 08/12/2026 : « des logs avec les nouveautés ajoutées ou corrigées dans l'admin ») : Admin ▸ Site ▸
« Journal des modifications » (`journalModifs` d'admin.js) : `journal.json` = `{ le, entrees: [{ commit, titre, le, details, type }] }`, écrit à chaque
mise en ligne (main et bêta) par `.github/journal.js` à partir des 300 derniers commits (sans les fusions), jamais dans le dépôt ; groupé par jour,
filtres Tout, Nouveautés, Corrections ; sur la bêta, en tête, ce qui n'est pas encore publié (`beta.json`). Type « correction » si le titre contient
correction, corrigé, bug, ne… plus (`TYPE_CORRECTION` / `CORRECTION`) : **titre de commit = phrase claire pour le propriétaire** (« Matière : ce qui
change »), et le mot « correction » dans le titre de tout commit qui répare un défaut.
**Publier sur le site** (demande du 06/12/2026 : « le bouton publier directement sur la page admin pour pousser de la beta vers le main ») :
bouton de la fenêtre Version bêta → `publierBeta(b)` de compte.js : publie d'abord les règles de la bêta si elles diffèrent (API Firebase Rules :
nouveau ruleset puis `releases/cloud.firestore`), puis met la version de la bêta en ligne (`restaurerVersion`). **Cela ne fusionne pas la branche
dans `main`** : fusionner la branche dans `main` avant ou avec le push suivant sur `main`, sinon ce push remet en ligne l'ancien site.
**Outil en validation** (demande du 06/12/2026 : « les nouveautés sur le module physio restent dans beta le temps que je valide ») : `beta: true` sur
une entrée de `OUTILS` = visible seulement sur l'adresse bêta (badge « Bêta ») ; sur le site principal il est caché partout (`place()` d'appli.js)
et sa page affiche « Pas encore ouvert » (`verrousFermes` de compte.js → cible `b:<id>`, aussi écartée par `revision.html`). Ainsi `main` peut
recevoir toute la branche sans mettre l'outil en ligne ; pour l'ouvrir : retirer `beta: true` (puis `node .github/versions.js`). Actuellement : aucun (`physio-sn` ouvert le 06/12/2026).
**Outil privé** (13/12/2026, réponse à « Publier sur le site ? » : « Oui mais mets le en privé ») : `prive: true` sur une entrée de `OUTILS` = publié mais visible
seulement par l'administrateur, sur le site comme sur la bêta (badge « Privé », mention dans Admin ▸ Contenus) ; pour les autres comptes il est absent de
l'accueil, de la barre latérale, de la recherche et des révisions (`place()` d'appli.js : `enBeta` si `!jeSuisAdmin`), et sa page affiche « Pas encore
ouvert » (`verrousFermes` de compte.js, cible `b:<id>`, d'après `droitsActuels().admin` ; en observation d'un compte, vu comme ce compte). Pour l'ouvrir à
tous : retirer `prive: true` (puis `node .github/versions.js`). Actuellement : `qcm-hemato-exemple` (modèle de QCM, caché aux membres à la demande du propriétaire le 25/12/2026).
Ancienne adresse https://hephh.github.io/EOPourLesNuls/ (GitHub Pages) : à désactiver sur sa demande.
