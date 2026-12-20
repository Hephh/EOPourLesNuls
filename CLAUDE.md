# EOPour les nuls — consignes pour Claude

Plateforme de révision ostéo (P1 à P5), partagée entre étudiants, au ton **professionnel** (voir « Ton et rédaction »).
HTML/CSS/JS pur (modules ES) : pas de build, pas de npm, pas de framework, pas de serveur.
Le propriétaire débute : réponds en français et résume en une phrase ce que tu as changé.
Après chaque mise à jour poussée sur la branche (bêta), finir en proposant directement de publier sur le site (« Publier sur le site ? ») ; ne pousser sur `main` qu'après son accord.

## Structure
- `index.html` — l'appli, design « tableau de bord » (maquette validée : version ultime, base A) : barre latérale sur
  ordinateur (Ctrl K, Aujourd'hui, À revoir, Mes erreurs, OsteoMatic (admin), Favoris, arbre « Mes cours », Admin, Profil), barre du bas sur
  téléphone (OsteoMatic à la place de Recherche pour l'admin). Vues `#accueil` (Aujourd'hui = **calendrier du groupe P2B**, toute la page, voir « Calendrier » plus bas),
  `#cours` (Mes cours, 13/12/2026 « range mieux » : « Reprendre » le dernier outil ouvert (localStorage `dernier-outil`, maîtrise `maitrise:<id>`),
  une section par année ouverte avec toutes ses matières en lignes (pastille, nombre d'outils, enseignant), années verrouillées, protégées ou vides
  en tuiles compactes ; `cartesAnnees`, `repriseCours`), `#p1`…`#p5` (matières l'une sous l'autre, outils en cartes), `#<année>/<matière>` (page d'une matière : outils, catégories avec maîtrise), `#revoir`, `#erreurs`, `#recherche`, `#favoris`,
  `#osteomatic` (voir « OsteoMatic » plus bas), `#profil`, `#reglages`, `#a-propos`, `#admin`, `#edit-<id>`. Recherche rapide Ctrl K (outils, matières, catégories, lexiques M.E., duodénum, hématologie, physiologie du SN et anatomie du SNC de P1 et de P2).
  Pied de page commun (À propos, Réglages). Barre latérale dépliable année ▸ matière ▸ outil ▸ onglet (`majBarreLaterale`, état gardé sur l'appareil) ;
  sous chaque outil (barre latérale, lignes de l'année et page d'une matière) : ses onglets (Résumé, Fiches, Annales…), champ `onglets: [[hash, nom]]`
  de outils.js, `ongletsDe` (demande du 09/12/2026 : « affiche plutôt les onglets que les thèmes » ; plus de liste des catégories ni de carte « Catégories »). Pages d'outils : `data-fil` et `data-retour` suivent la place
  publiée (`situerPage`), ne jamais y écrire une année en dur, ni de texte explicatif en bas de page. Chaque vue pose `document.title` (`TITRES_VUE`) ; entrée en fondu seulement quand la page change.
- **OsteoMatic** (créé le 20/12/2026 ; demandes : « section avec toutes les techniques et anamnèse qui permet de diriger vers une technique sous forme de
  question qu'on swipe gauche ou droite », « en bas voire remplacer recherche, disponible que à moi pour l'instant », « question simple comme douleur dans
  parties du corps : tête, membres sup, inf, torse, puis d'autres qui suivent ») : vue `#osteomatic` de l'accueil chargée à la demande (`vueOsteomatic`
  d'index.html → `osteomatic/app.js?v=1`, qui pose `osteomatic/style.css?v=1`). **Réservée à l'administrateur** (`jeSuisAdmin`, dernier état connu gardé sur
  l'appareil : localStorage `osteomatic`, `majOsteomatic`) : onglet à la place de « Recherche » dans la barre du bas (la recherche reste dans la barre du haut),
  entrée de la barre latérale et de Ctrl K, badge « Privé » ; un autre compte qui ouvre l'adresse revient à l'accueil. Pour l'ouvrir à tous : retirer ces
  conditions et le badge, et écarter alors les techniques des années ou chapitres fermés (verrous, `cache` des chapitres T.O.G.).
  Onglet Anamnèse : une question à la fois ; Oui / Non = carte à balayer (droite oui, gauche non, tampon et teinte pendant le geste) ou boutons, flèches du
  clavier ; « Je ne sais pas » (suit le non ; les techniques du oui sont rappelées au résultat, « Réponse incertaine »), absent des contre-indications ;
  « Question précédente » toujours visible (Retour arrière) ; questions à choix en tuiles (zones illustrées par une silhouette pictogramme, chiffres 1 à 9) ;
  plus de 3 techniques d'installations différentes : question « Position possible pour le patient ? » (`aAffiner`, positions lues dans `pos` et dans
  l'installation du patient) ; compteur et liste des techniques encore possibles ; réponses neutres (indigo et gris, jamais vert ou rouge). Résultat :
  raisonnement, alertes (fracture à écarter, arrêt du viscéral), notes, « À vérifier », techniques avec lien direct vers la fiche (T.O.G.
  `tog.html?annee=&ch=#t-<id>`, crânien `cranien.html#techniques/<n>`, estomac `estomac.html#t-<id>`), autres installations, réponses modifiables
  (retour à cette question), fiches du cours citées. Onglet Techniques : les 94 techniques par zone (Tête, Membre supérieur, Tronc, Membre inférieur),
  recherche sans accents. Benchmark retenu : retour arrière toujours visible et gratuit (Rewind de Tinder, la fonction la plus demandée à son lancement),
  zone du corps au départ (reproche fait à WebMD quand elle avait disparu), « Je ne sais pas » (Ada, Akinator), contre-indications avant l'orientation.
  Arbre : `osteomatic/arbre.js` (`NOEUDS` : questions Oui / Non `{ q, s, l, src, oui, non, nsp }` ou à choix `{ c, o, nsp }`, résultats `{ titre, x, t, al, n, v,
  aussi, vide, src }` ; techniques `tog:<id>`, `cr:<numéro>`, `es:<id>` ; `COURS` = fiches citées ; `ESTOMAC` = les 7 techniques, texte repris
  d'outils/estomac.html, à tenir à jour avec lui ; `ZONES`, `GROUPES`), rédigé d'après les fiches T.O.G. (action, pièges, installation), M.E. (motifs de
  consultation, dysfonctions), crânien (théorie, remarques) et estomac (indications, contre-indications, tests, mobilité, moyens d'union) ; un lien qui
  n'est pas écrit dans le cours est signalé « À vérifier » (épicondylite et épitrochléite, supériorité de la tête humérale), jamais présenté comme acquis ;
  identifiants des nœuds jamais réutilisés (historique). Données : fichiers des modules chargés avec les mêmes `?v=` que leurs pages (`SOURCES` d'app.js :
  à monter avec ceux de tog.html et cranien.html) et corrections T.O.G. gardées sur l'appareil (`techniquesLocales`, aucune lecture Firestore) ; une
  technique ajoutée depuis la page T.O.G. apparaît dans la liste, pas dans l'arbre. État de l'onglet (réponses, onglet, recherche) : sessionStorage
  `osteomatic`. Contrôle : `node --test tests/*.test.mjs` (`tests/osteomatic.test.mjs` : chaque nœud atteint et bien formé, chaque technique et fiche
  connue, les 94 techniques atteignables) ; toute retouche d'un fichier de `osteomatic/` : monter son `?v=` (import d'index.html, `arbre.js` et la
  feuille dans app.js).
- `outils/revision.html?mode=revoir|erreurs[&outil=id]` — joue « À revoir » / « Mes erreurs » toutes sources mélangées
  (M.E. : `me-revision/content.js` + `qcm.js` ; modules viscéraux : table `VISCERE` ; hématologie : `H.questions()` de `cas.js` ; outils créés dans l'admin :
  `contenus/{id}`, clé = `cleQ(énoncé)`). Un nouvel outil codé avec un quiz doit y être ajouté de la même façon.
- `outils.js` — **liste des outils** (`OUTILS`, avec leur `annee`), années (`ANNEES`), emoji des matières (`MATIERES`),
  nom complet et enseignant d'une matière (`INFOS_MATIERES`). Seul endroit à modifier pour qu'un outil apparaisse.
- `style.css` — thème partagé (clair/sombre via `data-theme`, dégradé de la marque, composants). À réutiliser partout.
- `reglages.js` — réglages de l'appareil (thème, taille du texte, animations, options des QCM, objectif).
  Script **classique** chargé dans le `<head>` de chaque page, juste après `<meta name="theme-color">` :
  il applique le thème avant l'affichage. Lecture : `window.Reglages.lire()`. **Mode économie** (réglage `economie` : auto | on | off, Réglages ▸
  Performances) : `html[data-leger]` si activé, ou en automatique si économie de données, réseau 2G, ≤ 2 Go de mémoire ou ≤ 2 cœurs (`appareilLeger`,
  suivi des changements de connexion) : polices de l'appareil (feuille Google Fonts retirée avant chargement, `--titre` système), pas de `backdrop-filter`,
  crâne 3D sans anticrénelage et à une image par pixel CSS ; aucune fonction retirée. Images `data-media` de Firestore chargées à l'approche de l'écran
  (`hydraterMedias` de compte.js, IntersectionObserver).
- `compte.js` — comptes, progression (scores, favoris, jours d'activité), avatar ; localStorage toujours,
  + synchro Firebase si configuré.
- `firebase-config.js` — config publique du projet Firebase (`null` = comptes désactivés, le site marche quand même).
- `firestore.rules` — règles de sécurité Firestore, publiées par la commande de mise en ligne
  (`firestore:rules`, déclaré dans `firebase.json`).
- `manifest.webmanifest`, `icones/` — appli installable (écran d'accueil). Logo du 06/12/2026 (image fournie par le propriétaire, cadre cuivré,
  rachis et main ; « rends le texte un peu plus visible ») : plaque du texte assombrie et ombre autour des lettres, fond transparent,
  PNG en 256 couleurs : `icone-192.png` (aussi favicon de toutes les pages), `icone-512.png`, `icone-maskable-512.png` (logo à 80 % sur fond
  bleu nuit, pour Android), `apple-touch-icon.png` (180 px, fond bleu nuit). La marque « EO » de la barre latérale reste en texte (logo illisible à 32 px).
- `sw.js` — service worker « réseau d'abord » (hors-ligne), requêtes en `cache: "no-cache"` (toujours revérifiées auprès du serveur).
  Rien à modifier quand le site change (sauf notifications : `push`, `notificationclick`). **Connexions limitées** (14/12/2026 : « optimise le site pour les appareils
  peu puissants et les connexions limitées ») : fichier versionné (`?v=`) ou image, modèle 3D, police du site (`STATIQUE`) servis depuis le cache puis revérifiés en
  arrière-plan (copie remplacée seulement si l'ETag change ; avec l'économie de données du téléphone, un fichier versionné n'est pas revérifié) ; page : réseau
  d'abord, copie servie si le réseau dépasse 4 s (`DELAI_PAGE`) ; autres fichiers (scripts sans `?v=`, json) : réseau d'abord. D'où l'importance de monter `?v=`. Ancien cache audio `eopourlesnuls-audio` effacé à l'activation (Écoute retirée) ;
  pour les autres, une seule copie par chemin (les anciens `?v=` sont effacés à l'enregistrement et à l'activation). `firebase.json` envoie aussi `Cache-Control: no-cache` pour `/`, html, js, css, json.
  Appli installée restée ouverte : compte.js (`verifierVersion`) relit l'ETag de la page au retour dans l'appli et toutes les 10 min ;
  s'il a changé, l'accueil se recharge seul (sauf fenêtre ouverte) ; une page d'outil se recharge seule au retour dans l'appli (08/12/2026, `verifierVersion(true)`), sauf saisie en cours ou fenêtre ouverte (`saisieEnCours`), sinon bandeau « Mettre à jour » (`.maj-version`).
- `calendrier-ics.js` — `lireIcs` (lecture d'un .ics d'HyperPlanning), module importé par index.html ; testé par `tests/ics.test.mjs`
  (`node --test tests/*.test.mjs` ; `tests/` n'est pas publié). Toute retouche de `lireIcs` : relancer les tests.
- `404.html` — page d'erreur ; seule exception à la règle des chemins relatifs (chemins absolus depuis la racine `/…`).
- `outils/<id>.html` — un outil = une page (CSS/JS en ligne + `../reglages.js` + `../style.css` + `../compte.js`).
- `outils/contenu.html?id=…` — page commune des outils **créés depuis l'admin** (QCM, fiche / schéma) : contenu lu dans
  `contenus/{id}`, images dans `medias/{id}`. Le propriétaire ajoute le contenu lui-même : ne pas coder un QCM en dur
  s'il peut passer par Admin ▸ Organisation ▸ Créer un outil.
- `outils/qcm-hemato-exemple.html` — modèle de QCM à copier (mode examen, chrono, vibrations déjà gérés).
- `outils/me-revision.html` + dossier `outils/me-revision/` — révision M.E. (P2, M. Boucherat) : parcours, fiche en blocs,
  cartes, QCM (annales, variantes d'annales, entraînement), lexique ; catégories à cocher (coude, épaule…). Exception à « CSS/JS en ligne » :
  le contenu est trop gros, il vit dans le dossier (`content.js` lexique, `fiches.js`, `qcm.js`, `schemas.js` schémas SVG,
  `anim.js` schémas animés, `notions.js` mots-clés → lexique pour les notions cliquables, `essentiel.js`, `app.js`, `style.css`).
  Progression détaillée sur l'appareil (localStorage `me-revision`) ; score des séries et activité via `compte.js`.
  Pas d'image tirée des PDF de la fac (site public) : seulement des schémas redessinés.
- Modules viscéraux (P2, Viscéral) — **disposition préférée du propriétaire pour réviser** (ne pas la remplacer par le
  moteur de M.E.) : Parcours (tracé de l'organe avec 4 stations, 4 étapes, l'essentiel en 2 minutes), Fiche en blocs
  (schéma à côté du texte, « J'ai compris »), vues propres à l'organe, Cartes, Quiz. Moteur commun
  `outils/viscere/moteur.js` + `outils/viscere/style.css` ; chaque organe = `outils/<organe>.html` (texte des blocs,
  schémas SVG redessinés) + `outils/<organe>/donnees.js` (`window.<ORGANE>` : chapitres, cartes, quiz, et en option
  lexique et pathologies), puis `window.MODULE = window.<ORGANE>` avant le moteur. Le moteur lit tout dans la page :
  vues `.dview#v-…`, blocs `button.compris[data-b]`, stations `.stn` posées sur `#rt-prog`, catégorie `data-ch`.
  Ajouter un organe : copier `estomac.html`, écrire ses données, l'ajouter à `OUTILS` et à `VISCERE` de `revision.html`.
  Les `id` des cartes et des questions ne changent jamais (clés de progression ; `noterReponse(<organe>, id, juste, { ch })`).
  **Mode apprentissage** (onglet Apprendre, `#v-apprendre` > `#ap`, demandé en plus du mode fiche) : séance guidée
  d'environ 10 min, méthodes validées pour qui retient difficilement : question avant de lire, un bloc à la fois (contenu
  repris de la fiche), rappel actif avec niveau de certitude, « Pourquoi ? » avec réponse modèle, erreurs reprises en fin
  de séance, questions d'autres thèmes mélangées, cartes À revoir / Difficile / Facile en révisions espacées (1, 2, 4, 8,
  16, 32 jours). Données : chaque question porte `b` (bloc de la fiche) ; `pourquoi: { <bloc>: [question, réponse] }`.
  Durée au choix (2, 10, 30 min, 1 h, `FORMATS` dans moteur.js), toujours en rythme pomodoro : travail chronométré
  puis pause (2 min + 30 s, 10 + 2, 25 + 5, 2 × (25 + 5)) ; la pause arrive à la fin de l'étape en cours ; contenu dosé selon la durée.
  Formats variés (pour qui révise peu souvent, contre la monotonie) : QCM, vrai ou faux, remise dans l'ordre, associations,
  schéma à légender (on touche la structure, légendes masquées) ; données `exercices: { ordres, paires, legendes }` par bloc
  (cibles : [nom, x, y, rayon] dans le viewBox du premier schéma du bloc). Retour après 3 jours ou plus : remise à niveau de
  5 min (une erreur fait repasser le bloc « à réapprendre »), cartes les plus en retard d'abord et plafonnées. Bilan : maîtrise
  avant/après (ou blocs retenus après une remise), rappel .ics pour l'agenda ; pas de série de bonnes réponses (mode sobre).
  Séances d'examen (profil : révise la veille ou le matin même) : « Veille » 45 min (diagnostic express d'une question par bloc,
  puis seulement les blocs manqués, mini examen blanc, conseil de dormir), « Matin » 15 min (échauffement sur les points faibles,
  antisèche à lire), « Examen blanc » (5 propositions énoncé → réponse, plusieurs justes, comme au
  CC), « Points faibles » (catégories < 70 % dans `Compte.maitrise`). Lien direct `?seance=veille|matin|examen#apprendre`
  (modules marqués `apprendre: true` dans outils.js ; l'accueil n'affiche plus d'encadré, c'est le calendrier).
  Progression : `S.ap = { appris, c, duree, derniere, faibles }` ; tout l'état du module (clé = id, champ t) est synchronisé avec
  le compte : `enregistrerModule()` de compte.js → `users/{uid}.modules.<id>`, fusion « le plus récent gagne » dans synchroniser()
  (règles : champ `modules`). La maîtrise est publiée dans localStorage `maitrise:<id>` pour l'accueil et les lignes d'outils. Ton sobre, pas de « Bravo ».
  - `duodenum` : Parcours, Fiche (10 blocs), Digestion et Clinique (compléments hors cours, lexique, carte de l'abdomen ; Digestion ouvre sur le **trajet animé** `#trajet`, `duodenum/trajet.js` (10/12/2026) : schéma simplifié du tube digestif vu de face, choix Glucides / Lipides / Protéines / Fibres, bille qui avance et se fragmente, organes allumés, explication de chaque étape reprise des frises de la page, lecture automatique, stations touchables ; sections de Digestion aussi dans le menu de gauche : 3e élément de `onglets` = sous-onglets ; sous le trajet, **Planches** `#planches` (11/12/2026, « ajouter des schémas de livre d'anatomie ») : illustrations Servier Medical Art (CC BY 4.0, smart.servier.com) dans `duodenum/img/` (appareil digestif, villosités), numéros vérifiés sur l'image agrandie, légendes en liste ; **visibles par l'admin seulement** (`hidden data-admin`, montrées si `Compte.estAdmin()`) jusqu'à validation : retirer `hidden data-admin` pour les ouvrir à tous),
    Cartes, Quiz ; catégories mobilite, physiologie, alimentation, fructose, digestion, clinique.
  - `estomac` (TD pratique) : Parcours, Fiche (7 blocs), Techniques (7 fiches techniques), Cartes, Quiz ; catégories
    mobilite, indications, reperage, tests, ligaments, techniques.
  Écarts entre les notes de cours et les manuels (activation des protéases, stéatose, ananas, néoglucogenèse) : signalés
  en « À vérifier », jamais corrigés en silence ; la version du cours reste celle qu'on fait apprendre pour l'examen.
- **Hématologie** (P1, programme du contrôle continu : QCM et choix unique sur toutes les synthèses ; cas cliniques à partir de la
  plasmaphérèse incluse, ceux du plasma sont hors contrôle) : `outils/hematologie.html` + dossier `outils/hematologie/` :
  `donnees.js` (`window.HEMATO` : chapitres, 101 QCM), `cas.js` (39 cas : situation `sc`, questions `qs` avec déclencheur `d`,
  réponse attendue `r`, mots-clés `k` (variantes séparées par « | »), propositions `o`, mnémo `m` ; `mq` = question à plusieurs
  réponses ; `H.questions()` donne les 203 questions sous une même forme), `lexique.js` (217 termes), `schemas.js` (38 schémas SVG
  originaux, dont 3 en étapes : plasmaphérèse, Rhésus, hémostase ; cellules en relief par les dégradés g-gr, g-gb, g-pq, g-csh, g-noy de hematologie.html ; sites de l'hématopoïèse sur silhouettes, myéline et antiplaquettaires/anticoagulants redessinés le 03/12/2026) ; petites animations (04/12/2026, « des petites animations en plus des schémas », `animerSchemas` d'app.js + fin de style.css : à l'arrivée à l'écran flèches `.fl` tracées, cellules `.s-gr/.s-pq/.s-gb/.s-ac` enveloppées dans `g.an-b` qui apparaissent puis flottent, pointillés en mouvement ; coupées si `data-anim="off"` ou mouvement réduit), `fiches.js` (blocs par chapitre, `H.chiffres`), `app.js`, `style.css`
  (en plus de `viscere/style.css`). Onglets : Résumé (08/12/2026, comme l'anatomie du SNC : `H.essentiel` de fiches.js, puis questions des cas avec réponse courte), Fiches (chapitres + Mnémos, Pièges, À vérifier, Chiffres), Cas (tableau à
  réponses masquées, réflexes, rappel actif par écrit avec mots-clés repérés, QCM), QCM (entraînement filtrable, examen blanc
  chronométré corrigé à la fin), Cartes (définitions, chiffres, cas), Lexique. « Séance du jour » : cas, QCM et définitions mélangés,
  le moins su d'abord. Les mots du lexique sont soulignés une fois par bloc (`data-lex`, fonction `lier`) et ouvrent une définition
  (bulle sur ordinateur, feuille en bas sur téléphone) ; un sigle n'est reconnu qu'en majuscules. Bulle : Définition, Plus simple, Autrement, Schéma, Tout (`aides.js`, une entrée par terme,
  choix gardé dans `hematologie-aide`) ; même bulle depuis le lexique et les cartes (« Expliquer autrement »). Notes de fiche : memo, piege, verif, hors.
  Progression : localStorage `hematologie` (b = blocs, f = cartes en répétition espacée, ex = examens blancs), synchronisée par
  `enregistrerModule`. Écarts du cours signalés « À vérifier » (AVK et PPSB, ferritine en µg/L, plaquettes en G/L, urobiline,
  pulpes de la rate 80 + 25 %, t-PA et urokinase, albumine en plasmaphérèse, sites de la moelle, paludisme et Chagas).
  Textes au style nominal, sans tutoiement ni adresse au lecteur. Nouveau terme : l'ajouter à `lexique.js` et à `aides.js` (une forme ne peut
  appartenir qu'à un terme) ; nouvelle question : id jamais réutilisé.
- **Physiologie du SN** (P2, matière Physiologie ; créé le 06/12/2026 à partir des notes du propriétaire, de notes d'élèves et de deux
  annales ; l'enseignant dicte un manuel d'anatomie-physiologie : jamais recopié) : `outils/physio-sn.html` + dossier `outils/physio-sn/`, même moteur
  que l'hématologie (`app.js` adapté, `window.PHYSIOSN`). `donnees.js` (7 chapitres : organisation, cellules, signaux, synapse, moelle, reflexes,
  encephale (notes d'élèves) ; 105 QCM de cours), `annales.js` (15 questions d'annales a1…a15 : `t` « Question N », `pts` barème, `sc`, `qs`
  [{ q, d, r réponse modèle corrigée, k mots-clés, o propositions, e, m }] ; `H.questions()` = 164 questions, src « cours » ou « cas »),
  `fiches.js` (blocs `{ id, t, h, s schémas, w widget "pa" | "cond", n notes, p: 1 = annoncé au partiel, an: annales liées }`, `H.chiffres`),
  `lexique.js` (≈ 135 termes, `H.aides` construit à partir de s, a, f, p), `schemas.js` (24 schémas SVG originaux, style atlas : trait bleu nuit, aplats
  pâles, couleur réservée au sens : influx orange, sensitif bleu, moteur rouge, ions ; jetons `--at-*` en tête de `style.css`, clair et sombre),
  `style.css` (copie de celui de l'hématologie + section 9 propre au module). Les annales sont au centre (« 99 % de chance de tomber ») : onglet
  Annales (Tableau, Cartes, Rappel, QCM, Sujet = les 15 questions à la suite, rédigées puis comparées aux réponses modèles, note /20 estimée
  d'après les mots-clés et le barème), moitié d'annales dans l'examen blanc, lien « Annales : Question N » sous chaque bloc lié, pages
  transverses Annoncé au partiel, Erreurs corrigées (notes `corr` : erreurs des notes et des corrigés qui circulent), Mnémos, Pièges, À vérifier, Chiffres.
  **Illustrations Servier en priorité** (demande du 06/12/2026 : « privilégie les illustrations servier [...] plutôt que de toi les faire au risque de te tromper » ; « les erreurs anatomiques sont inexcusables ») : images Servier Medical Art (CC BY-SA 3.0, Wikimedia Commons, jamais Tortora ni Netter) en webp dans `physio-sn/img/`, légendées en français par `ILL(fichier, largeur, hauteur, marques [n, x, y, xPoint?, yPoint?], légendes, titre, colonnes?, largeurImage?)` (numéros sur l'image + liste), crédit dans À propos ▸ Contenus seulement. Chaque numéro est vérifié sur l'image agrandie. Les dessins SVG restent pour ce que Servier ne montre pas (courbes, canaux, réflexes) ; toute retouche anatomique : vérifier le côté (même côté pour un réflexe), l'entrée de la racine dorsale par la corne dorsale, le corps cellulaire sensitif dans le ganglion spinal, la fin de la moelle en L1-L2.
  Schémas : `H.schemas[id] = { o: zones du corps, l, svg, pas? }` ; en étapes : `data-on` (mis en valeur) et `data-seul` (visible à cette étape) ;
  **repère « rayons X »** (demande du 06/12/2026 : « à chaque fois le mettre en xray ») : `H.situer(o)` dessine une silhouette translucide
  (squelette ivoire, système nerveux) avec la zone entourée, affichée à gauche de la légende (`figcaption.cap-ou`) ; zones : encephale, moelle,
  lombaire, nerf, genou, jambes, tube, tete, partout. Influx animé (WAAPI, seulement à l'écran, jamais si mouvement réduit ou `data-anim="off"`) :
  `.a-inf[data-mv]` = `saut:x0:pas:n`, `ligne:x0:x1`, `chemin` (CSS offset-path), `flash:i:n` ; `data-cyc`, `data-t`, `data-del`. Programme :
  la progression est un axone myélinisé (étapes = nœuds de Ranvier, l'influx saute jusqu'à la dernière étape atteinte). Widgets des fiches :
  stimulus et réponse (`widgetPA` : fréquence des PA selon l'intensité), course des fibres A, B, C (`widgetCond`). Contrôle des schémas :
  aucune étiquette hors du cadre ni superposée, à 360 px, à chaque étape (mesuré le 06/12/2026 ; refaire la mesure après toute retouche).
  Progression : localStorage `physio-sn` (synchronisée par `enregistrerModule`), maîtrise `maitrise:physio-sn` ; `revision.html` (`MODULES_CAS`).
  Onglet Résumé à la place du Programme (08/12/2026 : `H.essentiel`, annales avec `rc` réponse courte, vidéo YouTube en bas). **Écoute retirée du site le 09/12/2026** (demande : « retire toutes les écoutes du site » : onglets Écoute de l'hématologie et de la physiologie du SN, moteur `ecoute/`, fichiers MP3, `generer-audio.py`, bouton « Écouter l'antisèche » des modules viscéraux ; ne pas les recréer). Écarts entre notes, corrigés et manuel :
  « À vérifier » ou « Corrigé », jamais corrigés en silence. Textes au style nominal, sans tutoiement.
- **Anatomie du SNC** (P1, matière Anatomie, M. Tibessart ; créé le 07/12/2026 à partir des cours 1 à 3, des schémas d'entraînement et de deux
  sujets corrigés du CC ; demandes : « un beau et efficace module pour réviser et m'entraîner en CC blanc », mini-jeux sur les schémas « attention à
  l'esthétique et les bugs [...] sur tel », « + de schémas », nerfs crâniens « + num et leurs fonctions ») : `outils/anat-snc.html` + dossier
  `outils/anat-snc/`, même moteur que la physiologie du SN (`app.js` adapté, `window.ANATSNC`, `nomCas: "annale"`). `donnees.js` (9 chapitres : bases,
  embryo, enveloppes, cerveau, lobes, diencephale, noyaux, tronc, nerfs ; 173 QCM de cours), `annales.js` (`H.sujets` : sujets 1 et 2, barème, notation
  des QCM `regle` « demi » ou « tout » ; `H.cas` : 23 questions des sujets et QCM posés en cours, `pl` planche liée, `plc` et `cc` parties du CC blanc,
  `mq` QCM du sujet ; `H.questions()` = 218 questions), `fiches.js` (49 blocs, `H.chiffres`, `H.marques` : passages tombés en annale marqués dans les
  fiches), `lexique.js` (184 termes, `H.aides` ; pas de forme « V3 » ni « PA » : nerf mandibulaire, protubérance annulaire), `jeux.js`, `style.css`
  (celle de la physiologie + sections 10 planches, 11 jeux, 12 CC blanc ; jetons `--pl-*`, planche sur fond clair même en thème sombre).
  Onglet Résumé (07/12/2026, à la place du Programme : « un petit résumé + des questions réponses d'annales avec réponses courtes ») : `H.essentiel`
  (fiches.js) puis questions des annales avec `rc` (réponse courte, sinon `r`) et propositions exactes des QCM, « Masquer les réponses ». Pas d'Écoute. Schémas du cours et des sujets (`cours-*` dans schemas.js, crédit `COURS`) publiés avec l'accord de l'enseignant (07/12/2026).
  **Aucun dessin anatomique fait pour le site** (demande du 07/12/2026 : « utilise uniquement des schémas que tu trouves ou de mon cours [...] le moins
  de dessins possibles car la précision anatomique est primordiale ») : 12 planches à légender (`schemas.js` : `H.planches`, `H.svgPlanche`,
  `H.ordrePlanche` ; aussi schémas des fiches) sur des illustrations sous licence libre, légendes d'origine retirées, traits et numéros ajoutés (`img/`,
  plus neurone et glie de `physio-sn/img/`) : Servier Medical Art (CC BY-SA 3.0), Patrick J. Lynch (CC BY 2.5 : base de l'encéphale, nerfs crâniens),
  Blausen Medical (CC BY 3.0 : ventricules) ; crédit dans À propos ▸ Contenus seulement. Les autres images des polycopiés ne sont pas
  publiées (site public). Chaque point visé est vérifié sur l'image agrandie ; toute retouche d'une cible : refaire ce contrôle et la mesure (cases
  dans le cadre, sans chevauchement, aucun trait sur une autre case).
  Onglet Jeux (`jeux.js`, `window.creerJeux`) : légender une planche en trois niveaux (Facile : étiquettes à placer ; Moyen : toucher une case affiche
  son nom, puis Su ou Pas su ; Difficile : écrire le nom, accents et petites fautes de frappe tolérés ; niveau gardé dans `anat-snc-niveau`), Repérer,
  nerfs crâniens (numéro, nom, fonction, origine apparente, ordre de I à XII, tableau à compléter), Classer, Associer, Remettre dans l'ordre, Vrai ou
  faux, Intrus ; données `H.jeux` reprises des fiches (toute retouche se vérifie contre les fiches) ; meilleur résultat de chaque jeu dans `S.j`. Sur
  téléphone, la planche reste en haut de l'écran pendant la partie, la case touchée est la plus proche du doigt, rien ne dépend du survol.
  **CC blanc** (Annales ▸ CC blanc, carte du Programme) : 30 min chronométrées, copie sur une page (planches à légender, questions rédigées, QCM),
  correction et note sur 20 à la fin (`noteCC` : légendes reconnues par `J.correspond`, questions rédigées estimées d'après les mots-clés, « Compter
  juste » pour corriger l'estimation) ; sujets 1 et 2, ou sujet inédit tiré au hasard (`sujetInedit` : deux planches, deux questions rédigées, six QCM,
  barème du sujet 1) ; 20 dernières copies dans `S.cc`, note par `enregistrerScore(id, note, 20)`.
  Progression : localStorage `anat-snc` (synchronisée par `enregistrerModule`), maîtrise `maitrise:anat-snc`, réglage `anat-snc-aide` ; `revision.html` (`MODULES_CAS`) ; lexique dans la recherche Ctrl K (`LEXIQUE_SNC` d'index.html). Écarts entre cours, notes et
  manuels : « À vérifier » ou « Corrigé », jamais corrigés en silence. Textes au style nominal, sans tutoiement.
- **Anatomie du SNC de P2** (P2, matière Anatomie, M. Tibessart ; créé le 13/12/2026 à partir des cours de motricité, de sensibilité et de
  vascularisation cérébrale, des schémas à légender et de leur corrigé, et du sujet d'entraînement de 15 min ; demande : « un truc ultra propre avec
  plusieurs jeux différents pour réviser les annales. Attention aux erreurs et l'esthétique », puis « 10 mini jeux au total efficace pour l'apprentissage
  et simple à comprendre ») : `outils/anat-snc-p2.html` + dossier `outils/anat-snc-p2/`, même disposition et même moteur que l'anatomie du SNC de P1
  (`app.js` adapté, `window.ANATSNC2`, `nomCas: "annale"`). `donnees.js` (8 chapitres : moelle, motricite, extrapyr, sensibilite, arteres, territoires,
  veines, rappels ; 158 QCM : 4 propositions et une seule exacte = choix unique, 5 propositions = format CC, une ou plusieurs exactes, tout ou rien),
  `annales.js` (`H.sujets` : sujet d'entraînement s1, 15 min, `regle: "tout"` ; `H.cas` : s1q1 à s1q7 (schéma du métamère `plc`, quatre QCM du sujet
  corrigés, deux questions courtes ; `qs[].tout` = question notée entièrement bonne ou fausse au CC blanc) et 15 questions types qt1 à qt15 rédigées
  d'après le cours ; `H.questions()` = 213 questions, champ `cc` = format CC), `fiches.js` (41 blocs, `H.essentiel`, `H.chiffres`, `H.marques` :
  passages demandés au sujet d'entraînement), `lexique.js` (168 termes, `H.aides`), `schemas.js` (10 planches à légender tirées des schémas du cours,
  publiés avec l'accord de l'enseignant (13/12/2026), légendes remplacées par des cases ; crédit `COURS` ; notes `v` de planche : corrigé du polygone de
  Willis, corne latérale à vérifier), `jeux.js`, `style.css` (celle du P1 + section 13). Aucun dessin anatomique fait pour le site ; toute retouche d'une
  cible : vérifier le point visé sur l'image agrandie et refaire la mesure (cases dans le cadre, sans chevauchement).
  **Dix jeux** (`jeux.js` ; refonte du 13/12/2026 : « dans les jeux les schémas c'est top mais le reste ça ne fait pas vraiment jeux » ; données `H.jeux`
  reprises des fiches : toute retouche se vérifie contre elles). Schémas d'examen : 1. Légender (Facile, Moyen, Difficile, niveau gardé dans
  `anat-snc-p2-niveau`), 2. Repérer. Parcours : 3. Trajet de l'influx (`VOIES` : choisir la station suivante parmi trois, pièges écrits station par
  station ; l'influx avance sur la **carte des étages** `carte()` : bandes Cortex → Périphérie, ligne médiane, couloirs gauche et droit, le croisement se
  voit ; schéma de principe, pas un dessin anatomique), 4. Trajet du sang (`SANG`, même principe, goutte rouge ou bleue). Raisonnement : 5. Diagnostic
  express (`DIAG` : la lésion sur la carte, 15 s, puis la voie se trace et montre le côté atteint ; `v` = voies tracées, miroir), 6. Qui suis-je ?
  (faisceaux, `ARTERES`, `SINUS` : indices du plus vague au plus révélateur, 5 points en jeu, −1 par indice, −2 par erreur). Défis rapides : 7. Tri
  express (`CLASSES` : la carte descend, de plus en plus vite), 8. Memory (`PAIRES`, colonnes `cols`), 9. Vrai ou faux chrono (60 s, carte à glisser
  ou boutons, flèches du clavier ; propositions des QCM et phrases `CHASSE`), 10. Mot mystère (termes du lexique, définition masquée, clavier de lettres
  et clavier physique, six erreurs permises). Couche commune : vies en cœurs, points, pas de série (mode sobre), chrono en barre (`lancerChrono`,
  arrêté à chaque réponse et quand on quitte l'onglet), écran de règle avant un jeu minuté, étoiles, « Nouveau record », erreurs « À reprendre » et
  « Reprendre les erreurs » (diagnostic, qui suis-je, tri ; une reprise ne compte pas). Résultats : `S.j[clé] = { b: %, p: record de points, n, d }`
  (`p` gardé par `lireEtat` d'app.js). Classes du conteneur : `jeu-<type>` (les classes `.jx-vf`, `.jx-bac`, `.jx-sec` du P1 restent réservées).
  **Fiches** (13/12/2026 : « plus agréables à lire sur pc et mobile [...] des schémas [...] des couleurs ») : couleur par chapitre (`h.dataset.ch` posé
  par `vueFiches` d'app.js → `--ch` dans la section 14 de style.css : pastille du titre, blocs numérotés, gras, tableaux teintés, notes en encadrés) ;
  schémas des voies et du sang tirés des données des jeux (IIFE de jeux.js : `voie-pyr|gen|lemn|st`, `sang-ci|va|vp|sls|cc|orb`, `voies-croisements` ;
  carte des étages, stations numérotées, légende `ol.fc-leg`) : toute retouche de `VOIES` ou `SANG` change aussi les fiches.
  **Ergonomie** (13/12/2026 : « le scroll infini sur tel je trouve pas ça top […] propre aligné comme sur une appli pro ») : Fiches = sommaire (`#fiches` :
  reprise de la lecture, localStorage `anat-snc-p2-lu` ; chapitres avec avancement ; pages de révision), puis lecture d'**un bloc à la fois**
  (`#fiches/<ch>/<bloc>`, `/fin` = bilan du chapitre ; `lecture`, `montrer`, `majLecture` d'app.js : plan déroulant, barre de progression par bloc,
  barre Précédent / Acquis / Suivant collée en bas, flèches du clavier, balayage sur téléphone, adresse remplacée par replaceState) ; sur ordinateur,
  plan des chapitres et des blocs dans la barre latérale (`majPlanLateral`, `.mt-plan`) et maîtrise du module (`.mt-prog`). Résumé en deux parties
  (`#resume`, `#resume/annales`) ; résumé, tableau des annales et lexique en accordéons (`accordeon`, état `ouverts`, « Tout déplier ») ; filtres en
  liste déroulante (`.choix-l`, attribut `data-chg` traité par l'écouteur `change`) et interrupteurs (`.inter`) ; réglages du QCM, des cartes et du
  CC blanc en panneaux (`.panneau`, `.reglage`) ; en-tête de vue `.fhead` = titre puis une ligne d'état ; schémas des jeux en cartes avec Repérer
  intégré, variantes en grille. Classes `.sel`, `.pn`, `.pt`, `.ct`, `.bascule` déjà prises ailleurs : ne pas les réutiliser. « Mes erreurs » du QCM
  (`data-act="erreurs"`) lance les questions manquées.
  **CC blanc** de 15 min : sujet d'entraînement (barème du sujet, sur 20) ou sujet inédit (`sujetInedit` : une planche, huit cases au hasard, 4 points ;
  quatre QCM au format CC, 2 points ; deux questions à réponse courte, 4 points). QCM : filtre « Format CC » ou « Choix unique » ; en format CC, cases à
  cocher et bouton Valider même avec une seule réponse exacte. Cartes : définitions, chiffres, annales (pas de paquet nerfs crâniens).
  Progression : localStorage `anat-snc-p2` (synchronisée par `enregistrerModule`), maîtrise `maitrise:anat-snc-p2`, réglage `anat-snc-p2-aide` ;
  `revision.html` (`MODULES_CAS`) ; lexique dans la recherche Ctrl K (`LEXIQUE_SNC2` d'index.html) ; crédit dans À propos ▸ Contenus.
  Privé à sa publication, ouvert à tous le 13/12/2026 (« retire le privé »).
  Écarts du cours signalés, jamais corrigés en silence : « Corrigé » (homocinétique pour holocinétique, première liste de la voie géniculée sans le V ni le VII,
  thermo-allergique, bras antérieur de la capsule pour les axones du VPL, deux communicantes antérieures, artère « cervicale » postérieure, sinus droit
  confondu avec la veine de Galien, corrigé du schéma de Willis) ; « À vérifier » (lésions « préfrontales » de l'aire 6, vestibulo-spinal croisé, limite T6
  du cordon postérieur, répartition des voies spino-thalamiques, spino-cérébelleux tronc / membres, ophtalmique née dans le sinus caverneux, TDA avant le
  rocher, hexagone de Willis, corne latérale du schéma). Textes au style nominal, sans tutoiement.
- **Biophysique** (P2, matière Biophysique ; créé le 09/12/2026 : « les questions qui vont tomber au partiel de 2e année mais le sujet de P1 tombe aussi,
  réviser les 2 d'un coup ») : `outils/biophysique.html` + dossier `outils/biophysique/` : `donnees.js` (`window.BIOPHY` : 7 chapitres, `H.annee` P1 ou P2 par
  chapitre ; 163 QCM `p2-1`…`p2-125` (document P2 de novembre, cours 5 à 7, sans corrigé : réponses établies d'après ses tableaux et le calcul) et
  `p1-1`…`p1-38` (document P1 d'avril, réponses surlignées) ; propositions avec « * » devant = exacte ; note `{ v: à vérifier, c: corrigé }` ;
  `H.redigees` questions à rédiger, `H.tableaux` tableaux à connaître, `H.essentiel`, `H.questions()` pour revision.html (`MODULES_CAS`)), `app.js`
  (moteur réduit, mise en page de la physiologie du SN : CSS `viscere/style.css` + `physio-sn/style.css` + `biophysique/style.css`), onglets Résumé,
  Annales (09/12/2026 : « uniquement la réponse de l'annale sans rajouter de mot [...] mais corrige si c'est faux ») : `H.annales` = les 12 questions à rédiger
  qui ont une réponse dans les documents, réponse du document mot pour mot (tableau `tab` possible), corrigée seulement si fausse avec la note « Corrigé » (`c`) ;
  modes Questions à rédiger, QCM (réponses exactes seules, plus « Corrigé »), Rappel, Sujet (note sur 20 d'après Su / Difficile / À revoir) ; aucun mot-clé ni explication ajoutés),
  QCM (entraînement, Mes erreurs, examen blanc), Cartes (questions à rédiger, lignes des tableaux), Lexique (09/12/2026, « les définitions comme en SN » :
  `lexique.js`, `H.lexique` de 85 termes { id, ch, t, v formes, d, m, s plus simple, a autrement } ; mots soulignés une fois par bloc `[data-lex]` (résumé,
  annales : questions et réponses, corrections, cartes) qui ouvrent la bulle `#defpop` Définition / Plus simple / Autrement / Tout, choix gardé dans `biophysique-aide` ; une forme
  n'appartient qu'à un terme). Puces de chapitre avec le nombre de questions (`puces`). Choix « P1 et P2 », « P2 » ou « P1 » commun aux
  onglets (localStorage `biophysique-annee`). Progression : localStorage `biophysique` (synchronisée par `enregistrerModule`), maîtrise
  `maitrise:biophysique`. Écarts : « À vérifier » ou « Corrigé » (Gödel, nombres décimaux, mole, poids de la tête, Q68, Q116), jamais en silence.
- **T.O.G.** (P1 et P2, M. Alcoulombre) : page unique `outils/tog.html` + dossier `outils/tog/` :
  `techniques.js` (P2 : épaule 2e partie, coude, poignet et main, thorax) et `techniques-p1.js` (P1 : bassin, genou, cheville et
  pied, rachis lombaire, épaule 1re partie) = contenu de départ (`window.TOG_BASE` : chapitres avec `annee` et `partie` du corps,
  techniques { id, ch, titre, art, groupe, type, pos (dd, pv, dl, assis, chaise), patient, praticien, mains[], temps[], action,
  pieges[], variante, repere, resume, vf, pq }), `videos-padlet.js` (vidéo de l'école de chaque technique, voir plus bas), `app.js`
  (moteur), `anim.js` (schémas 2D) et `anim3d.js` (animations 3D, Three.js chargé depuis jsDelivr ; repli sur le 2D sans WebGL
  ni réseau) : seulement pour les techniques qui n'ont pas encore de vidéo, `style.css`. `anim3d.js` (02/12/2026, « réalistes et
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
- **Ostéopathie crânienne** (P2, matière Crânien, M. Fabre ; créé le 14/12/2026 à partir de l'Excel des techniques, de la présentation Prezi et des
  polycopiés (bases, MTR, occiput, temporal, sphénoïde, nerfs II, III-IV-VI, VIII), publiés avec l'accord de l'enseignant ; demande : techniques 18 à 34
  sauf 22, « animations 3D », théorie « comme anat snc P2 et T.O.G. mais en mieux », tirage à balayer « simple mais efficace ») : `outils/cranien.html` +
  dossier `outils/cranien/`. `donnees.js` (`window.CRANIEN` : groupes occiput, temporal, sphenoide (TD 14 à 17) ; 16 techniques `n` 18-21 et 23-34,
  id = numéro, jamais changé ; chacune a les **7 points clés** `H.cles` (axes, biseau, sutures, points craniométriques, technique, rotation, inspir/expir),
  `rem`, `v` (À vérifier), `manque` (prises de 27 et 33 non décrites : « démonstration du TD », jamais inventées), `video: true` (vidéo Premium), `d3`
  (préréglage 3D : vue, sutures en rouge, points, axes, animation) ; `H.biseaux`, `H.points` (20), `H.foramens`, `H.theorie` (6 chapitres), `H.qcm` (82),
  `H.lexique` (40 [terme, définition]), `H.phases` (inspir/expir) ; `H.questions()` = 136 questions, ids q*, b*, f*, n<numéro>, ie* jamais réutilisés).
  `crane3d.js` (module ES : Three.js 0.170 depuis jsDelivr, message sans WebGL ; `crane.bin` = 22 os de BodyParts3D simplifiés, CC BY-SA 2.1 Japon ;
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
  Jeux (6, dont deux sur le crâne 3D), QCM. Progression : localStorage `cranien` (`enregistrerModule`), maîtrise `maitrise:cranien` ; `revision.html`
  (`MODULES_CAS`) ; lexique dans Ctrl K (`LEXIQUE_CRANIEN`) ; crédit dans À propos ▸ Contenus. Pas d'image des polycopiés ni du Prezi. Écarts :
  « À vérifier » (lambdoïde de la 19, variante de la 34, ossification du sphénoïde, IV « strabisme convergent », Rinne), jamais corrigés en silence.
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
  (aucun nom hors du cadre ni superposé, à 360 et 1280 px). Mouvements du point 6 (même demande : « quand je passe la souris sur occiput en flexion, montre une animation ») : lignes reconnues par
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
  Barre du bas sur téléphone (18/12/2026 : « barre du bas trop moche ») : six colonnes égales, fond translucide flouté (opaque en mode économie), pastille `--accent-soft` derrière l'icône active.
  Mode lexique (`cranien-lexique`) : termes de `H.lexique` soulignés une fois par point clé,
  bulle `#cr-def` (feuille en bas sur téléphone).
- `.claude/skills/` — skills de Claude Code installées le 05/12/2026 à la demande du propriétaire (non publiées : dossier caché ignoré par
  firebase.json) : `hallmark` et `impeccable` (design), `ponytail*` (moins de code), skills de Matt Pocock (`diagnosing-bugs`, `tdd`,
  `grill-me`, `handoff`…), `web-perf` (Cloudflare) ; ajoutées le 06/12/2026 : `anatomy` (figures isométriques SVG interactives, exemples sans leurs HTML et PDF générés)
  et `diagram-design` (schémas HTML/SVG ; style à caler sur les variables de style.css). Licence d'origine dans chaque dossier. Les règles de ce fichier priment sur elles
  (ton, vouvoiement, pas d'emoji, couleurs de style.css, pas de framework ni de build).
- `.mcp.json` — serveurs MCP du projet (demande du 17/12/2026 : « te brancher au plus de mcp possible »), lus au début de chaque session Claude Code,
  non publiés (fichier caché) : `context7` (documentation à jour de Three.js, Firebase, Capacitor, Playwright…), `pubmed` (articles PubMed, pour vérifier un
  contenu médical), `playwright` (navigateur piloté : parcours, formulaires, captures) et `chrome-devtools` (performance, audit Lighthouse, réseau, console ;
  statistiques d'usage et envoi des adresses à CrUX coupés). Versions épinglées ; chemins propres au conteneur cloud (`/opt/pw-browsers/chromium`).
  Pas de serveur Firebase : il exigerait la clé du compte de service dans le conteneur. Connecteurs claude.ai (Google Drive…) : branchés par le propriétaire
  sur claude.ai/customize/connectors, puis nouvelle session.
- `.nojekyll` — ne pas supprimer (GitHub Pages sert les fichiers tels quels).

## Ajouter un outil
1. Créer `outils/<id>.html` (minuscules, tirets, sans accents ni espaces).
   Pour un QCM : copier le modèle, changer le titre et l'emoji de l'en-tête, remplacer seulement `QUESTIONS`.
   Garder dans le `<head>` : `<meta name="theme-color">` puis `<script src="../reglages.js?v=N"></script>`.
2. Ajouter son entrée dans `OUTILS` (`outils.js`) : `id` (= nom du fichier sans .html), `titre`, `annee` ("P1"…"P5"),
   `matiere`, `type`, `description`, `fichier`, `emoji`, et `onglets` si la page a des onglets (`[[hash, nom]]`). Réutiliser exactement l'orthographe d'une `matiere` existante
   (nouvelle matière : son emoji dans `MATIERES`, et si besoin son nom complet et son enseignant dans `INFOS_MATIERES`).
3. En fin de partie : `noterActivite()` (chaque partie) et `enregistrerScore(id, bonnes, total)` (partie complète),
   tous deux de `../compte.js` (déjà fait dans le modèle).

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
- Chemins **relatifs** uniquement (le site reste ainsi déplaçable), sauf `404.html`.
- Rangées de puces (chapitres, filtres) : retour à la ligne, jamais de défilement horizontal qui sort de l'écran (demande du 08/12/2026).
- Mobile d'abord : lisible à 360 px, zones tactiles ≥ 44 px, rien qui dépende du survol. Petits liens (fil d'Ariane, pied de page) : zone
  agrandie par `padding-block` + `margin-block` négatif (même place à l'écran) ; seuls les liens dans le texte font exception.
- Couleurs : variables de `style.css` uniquement (contraste AA vérifié avec axe : `--accent` sombre `#585ced` ; fond rouge avec texte blanc :
  `--ko-plein`, fond vert avec texte blanc : `--ok-plein`, tous deux plus foncés en sombre). Texte réservé aux lecteurs d'écran : classe `.sr-only` de style.css
  (audit d'accessibilité du 15/12/2026, axe : préférer un texte `.sr-only` à un `aria-label` différent du texte affiché). Jamais le logo, le nom, les icônes ni les couleurs d'Instagram.
- Données venant des membres (noms, avatars, photos…) : toujours échappées avec `esc()`, jamais injectées brutes en HTML.
- Progression et comptes : passer par `compte.js`, ne pas écrire dans Firestore depuis une page.
- `synchroniser()` (compte.js) réécrit tout le document du membre : tout nouveau champ doit y être ajouté,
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
- Avant de finir : relire chaque page modifiée et vérifier qu'aucun lien n'est cassé.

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
  `index.html`). Les emojis restent seulement pour le contenu choisi par l'admin (outils, matières) et les avatars.
- **Mode sobre pour tous** (demande du 14/12/2026 : « retire le mode ludique et impose le mode sobre à tous le monde ») : plus de série de jours,
  d'objectif quotidien ni de graphique de la semaine, ni de choix à la première connexion ; `reglages.js` pose toujours `data-fun="off"` (les modules
  qui testent `dataset.fun !== "off"` n'affichent donc plus de série). Ne pas recréer de mode ludique.

## Accès réservé aux membres connectés
- Tout le site exige un compte connecté. `reglages.js` masque la page (`html[data-acces="attente"]`) tant que compte.js n'a pas
  confirmé la connexion, sauf si l'appareil a une session connue (localStorage `session`). compte.js : `acces()` (ok, attente,
  refuse), `surAuth()` après chaque réponse de Firebase Auth, `adresseRetour()` (page à rouvrir après la connexion,
  sessionStorage `retour`). L'accueil (`<html data-porte>`) affiche l'écran de connexion (`vuePorte`), les autres pages y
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
  Année « verrouillée » (bientôt) : ses outils ne s'ouvrent plus non plus par leur adresse. Les contenus écrits dans l'admin
  réservés à des comptes (sans mot de passe) sont aussi bloqués par firestore.rules (`contenuOuvert`). Ancien `annees[].mdp` encore lu.

## Comptes (Firebase, offre Blaze depuis le 09/12/2026 : paiement à l'usage, rester dans les quotas gratuits)
- **Notification de fin de cours** (demande du 08/12/2026 : « une option [...] dans les réglages [...] recevoir une notif 10 mins avant la fin du cours
  [...] sur pc portable iphone android », texte « Il reste 10 min » ; puis « toutes les 10 mins 30 mins avant » : 30, 20 et 10 min avant la fin,
  `RAPPELS` de notifications.js, même `tag` par cours donc chaque notification remplace la précédente) : Réglages ▸ Notifications ▸ « Fin de cours » (réglage de l'appareil `notifFin`,
  interrupteur `#notif-fin`, « Voir un aperçu » = `essaiNotif` ; avancement et message d'échec en français gardés sous l'interrupteur, `#notif-etat`,
  chaque étape limitée dans le temps par `avecDelai`, messages de `messageNotif`). Web Push : compte.js `notifFinPossible` (ok, ios = à installer d'abord sur
  l'écran d'accueil, iOS 16.4+, refuse, non), `activerNotifFin(permission demandée au clic)`, `desactiverNotifFin`, `majNotifFin` (une fois par
  onglet et après un changement de calendrier) ; `notifs/{empreinte de l'adresse}` = `{ uid, cal, abo: { endpoint, p256dh, auth }, le }`, effacé à
  la déconnexion et avec le compte ; clé publique `site/vapid`. sw.js : `push` (notification, icône `icones/icone-192.png`, badge Android
  `icones/badge-96.png`) et `notificationclick`. **Envoi depuis l'offre Blaze** (09/12/2026, « je peux passer à blaze ») : fonction planifiée
  `finDeCours` de `functions/index.js` (Cloud Functions 2e génération, europe-west1, chaque minute : file `envois` de l'admin et annonces en attente (`annonces()`), puis de 5 h à 21 h
  du lundi au samedi, heure de Paris) : envoie les rappels dus (fin − 30, 20, 10 min ; `instantParis` pour l'heure d'été), un message par appareil et par minute ; abonnements
  et calendriers gardés 5 min en mémoire puis relus avant un envoi (quota gratuit de lectures) ; `prive/envois` = `{ dernier, vu }` ; clés
  VAPID créées si besoin. Publiée par `.github/workflows/fonctions.yml` (push sur main qui touche `functions/`, ou « Run workflow » ; rôle
  « Éditeur » **et « Utilisateur du compte de service » (`iam.serviceAccounts.ActAs` sur `eopourlesnuls@appspot.gserviceaccount.com`)** nécessaires au compte de service `github-mise-en-ligne` pour créer une nouvelle fonction (échec constaté le 14/12/2026 : `envoyerAnnonce` et `imageNotif` non déployées) ; `--force` = nettoyage automatique des images) ou depuis Cloud Shell :
  `cd ~/eo-deploy && git pull && npm install --prefix functions && firebase deploy --only functions --force --project eopourlesnuls`.
  `functions/` = seule exception à « pas de npm, pas de serveur » (dépendances : firebase-admin, firebase-functions, web-push), jamais publiée
  avec le site (ignorée par firebase.json). Secours : `.github/workflows/notifications.yml` (GitHub Actions, toutes les 10 min de 5 h à 21 h,
  lundi au samedi, **seulement depuis main**) lance `.github/notifications.js` (ne fait rien si `prive/envois.vu` a moins de 15 min, donc tant que la fonction tourne) avec le secret `FIREBASE_SERVICE_ACCOUNT` (rôle Firestore
  nécessaire : « Utilisateur Cloud Datastore ») : chaque passage attend l'heure exacte (fin − 30, 20, 10 min) des cours, TD et « autre » non annulés des
  40 minutes suivantes, un message par appareil, abonnements expirés retirés ; `prive/envois.dernier` évite les doublons ; clés VAPID dans
  `prive/vapid` (illisible par le site), créées par `--cles` (aussi à chaque mise en ligne). Essai : onglet Actions ▸ « Run workflow » avec un
  identifiant de compte. Mention dans À propos ▸ Données. Sur ordinateur, le navigateur doit être ouvert (même sans onglet du site).
- **Appli Android** (demande du 09/12/2026 : « je veux bien apk », car les notifications du navigateur expirent) : dossier `android-app/` (exception à « pas de npm » comme `functions/`,
  ignoré par firebase.json) = coque **Capacitor 6** qui affiche le site en ligne (`server.url` = `https://eopourlesnuls.web.app`, le site se met à jour sans republier l'APK) ;
  `.github/workflows/android.yml` (« Appli Android » : Run workflow, ou push sur main touchant `android-app/`) génère le projet (`cap add android`), y copie `android-app/google-services.json`
  (**à fournir une fois** : Firebase ▸ Paramètres du projet ▸ Android, package `app.eopourlesnuls`), icônes tirées de `icones/`, signe avec une clé stable (`android-app/signing.enc`, créée au premier passage et chiffrée avec un mot de passe tiré du secret `FIREBASE_SERVICE_ACCOUNT`, validée par le workflow lui-même) et publie
  `https://github.com/Hephh/EOPourLesNuls/releases/download/apk/EOPourLesNuls.apk` (installation hors Play Store). Notifications par **FCM** (`@capacitor/push-notifications`) :
  compte.js `appliAndroid()`, `jetonNatif`, `enregistrerNatif` → `appareils/{id}` = `{ uid, cal, token, fin, ann, le }` (id aléatoire `appareil-id`, règle `match /appareils/{id}`, **à republier**) ;
  `notifFinPossible`, `activerNotifFin`, `desactiverNotif(Fin)`, `majNotifFin` ont une branche native (jeton relu à chaque ouverture) ; `permissionNotif` / `demanderNotif` remplacent
  `Notification.*` dans index.html (l'API n'existe pas dans la WebView) ; pas de « Voir un aperçu » dans l'appli. functions/index.js : `envoyer` envoie un message FCM
  (priorité haute, TTL = durée de garde, canal « rappels », icône `ic_stat`) quand le document porte un `token`, sinon Web Push ; jeton refusé = document effacé.
  **Connexion Google dans l'appli** (demande du 09/12/2026) : la fenêtre Google web est refusée dans une WebView ; `connexionGoogle` utilise donc le plugin `@capacitor-firebase/authentication`
  (`skipNativeAuth`, `rgcfaIncludeGoogle` et minSdk 23 réglés par le workflow) : fenêtre Google native → `idToken` → `signInWithCredential`. **Exige l'empreinte SHA-1 de la clé de signature déclarée dans
  Firebase** (application Android ▸ Ajouter une empreinte) **puis `google-services.json` retéléchargé** (il doit contenir un `oauth_client` de type 1) ; le workflow affiche le SHA-1 (annotation du passage, résumé, notes de la version « apk »).
  Clé de signature : le cache GitHub ne la gardait pas (SHA-1 différent à chaque construction, constaté le 09/12/2026) ; elle est donc créée une fois par le workflow et gardée chiffrée dans `android-app/signing.enc` (jamais la remplacer à la main : le SHA-1 changerait). Si le secret `FIREBASE_SERVICE_ACCOUNT` change, une nouvelle clé est créée : redéclarer son SHA-1 dans Firebase. Connexion e-mail et mot de passe toujours possible.
  Navigateur et appli peuvent coexister : un appareil peut avoir les deux abonnements.
- **Envoi d'annonces et de notifications refondu le 14/12/2026** (demande : « envoyer des images etc », puis aperçu, destinataires, programmation, modèles, « juste pop-up ou aussi l'accueil ») :
  Admin ▸ Site ▸ Annonces (`formAnnonce`, aussi appelé par la fiche d'une personne ▸ Notifier : `formNotif` = même formulaire, destinataire fixé, sans bandeau) :
  titre, message, **image** (réduite à 1024 px, `medias/{id}` ; la fonction publique `imageNotif` la sert en https pour les notifications), **lien** (page du site, outil ou https externe + texte du bouton),
  **affichage** au choix (notification / pop-up / bandeau de l'accueil), **destinataires** (tout le monde, un calendrier, des personnes cochées), **programmation** (date future), **modèles** (`site/modelesNotif`, admin seul, **règle à republier**), **aperçu** en direct, suivi de la remise après l'envoi (`resultatAnnonce`).
  `site/annonces.liste.<id>` gagne `popup`, `accueil` (false = pas de fenêtre / pas de bandeau), `image`, `url`, `bouton`, `pour` (`{ uids }` ou `{ cal }`), `le` future = programmée (compte.js : `annonceVisible(a, zone)`, `publierAnnonce`, `imagePourAnnonce`, `envoyerAnnonceMaintenant`, modèles ;
  `ecouterAnnonces` programme un rendez-vous à l'heure de la prochaine annonce). Style (14/12/2026 : « un truc moderne ») : carte sans liseré latéral, icône carrée en dégradé, fenêtre en verre dépoli (`backdrop-filter`, opaque si `prefers-reduced-transparency`). Envoi : fonction `traiterAnnonce` de `functions/index.js` (minuterie chaque minute, ou `envoyerAnnonce` appelée par le bouton ; transaction, pas de doublon ; image FCM `imageUrl`, Web Push `image` + action `bouton`, clic vers `url` : sw.js) ;
  image recadrée au centre en 2:1 (1024 × 512, `imagePourAnnonce`) et affichée en bandeau pleine largeur au-dessus du texte (`.annonce-hero`, classe `avec-img`) dans le pop-up, le bandeau et l'aperçu ; le workflow GitHub de secours n'envoie plus que les annonces simples. L'ancien jeton GitHub n'est plus demandé dans le formulaire. **Fonctions et règles à republier** (push sur main touchant `functions/`).
- **Annonces** (demande du 09/12/2026 : « des broadcast qui envoient une petite notif et publient ») : Admin ▸ Site ▸ Annonces (`formAnnonce`) : titre
  (≤ 60), message (≤ 300), « Envoyer une notification ». Admin ▸ Site ▸ Historique des annonces (`historiqueAnnonces`, demande du 09/12/2026 : « voir
  l'historique et supprimer les notif ») : date, « Sur l'accueil », état de l'envoi, Supprimer, Tout supprimer (`retirerAnnonce(id | null)`) ; une
  notification déjà reçue est fermée sur l'appareil à sa prochaine ouverture du site (`retirerNotifsSupprimees`, tag `annonce-<id>`).
  `site/annonces` = `{ liste: { <id>: { titre, texte, le (ms), notif, envoi?: { le, nb } } }, majLe }` (50 dernières ; lu par les membres, écrit par l'admin ; `envoi` écrit par le compte
  de service). Accueil : la plus récente des 30 derniers jours en bandeau au-dessus du calendrier (`bandeauAnnonce`, `.annonce-site`), fermée = localStorage
  `annonces-vues`. En direct (09/12/2026 : « sans refresh [...] même sur un module, disparaît en 10 s mais reste sur l'accueil ») : `ecouterAnnonces`
  (onSnapshot de `site/annonces` sur toute page, après la connexion) → fenêtre `.annonce-pop` en haut de l'écran (`fenetreAnnonce`, 10 s, barre de temps,
  pause sous le doigt), une fois par appareil (localStorage `annonces-pop`), annonces des dernières 24 h seulement ; événement `annonces` → bandeau de
  l'accueil remplacé sans recharger ; `momentAnnonce` (« Il y a 5 min »). compte.js : `annoncesLocales`, `chargerAnnonces`, `publierAnnonce`, `retirerAnnonce`, `jetonGithub`, `definirJetonGithub`,
  `envoyerAnnoncesMaintenant` (API GitHub `workflow_dispatch` de `.github/workflows/annonces.yml` sur main, jeton GitHub à grain fin « Actions :
  lecture et écriture » gardé sur l'appareil de l'admin, localStorage `jeton-github`, jamais dans Firestore). Sans jeton : envoi par la fonction `finDeCours`
  (`annonces()`, chaque minute, appareils avec `ann !== false`), à défaut par le workflow des notifications (`envoyerAnnonces` de `.github/notifications.js`, `--annonces`).
  Réglages ▸ Notifications ▸ « Annonces » (réglage `notifAnn`, null = comme la fin de cours) ; `notifs/{id}` porte `fin` et `ann` (absents = les deux) ;
  `desactiverNotif({ fin|ann: false })` garde l'abonnement si l'autre option reste active.
  Abonnement refusé (404 ou 410) : la fonction efface `notifs/{id}` ; `majNotifFin` (à chaque ouverture du site) voit le document absent, supprime l'abonnement mort du navigateur et en crée un neuf. Raison du refus lue par l'admin : `envois/{id}.erreurs`. Durée de garde chez le service de notifications (TTL) : 4 semaines pour les messages de l'admin, 7 jours pour les annonces, 10 min pour les rappels de cours (inutiles en retard) : un appareil éteint ou hors ligne les reçoit à son retour, sans ouvrir le site.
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
- **Notification à une personne** (demande du 09/12/2026) : fiche d'une personne ▸ « Envoyer une notification » (`formNotif` : titre ≤ 60, message
  ≤ 180, nombre d'appareils abonnés `C.appareilsNotif`) → `C.envoyerNotifMembre` écrit `envois/{id}` = `{ uid, titre, corps, fait: false, le }`
  (règle : admin seul), remis en moins d'une minute par `fileAdmin` de la fonction `finDeCours` (tous les appareils abonnés de la personne,
  quelle que soit l'option choisie) qui complète `{ fait, envoyes, appareils, envoyeLe }` ; suivi en direct par `C.suivreEnvoi`.
- Connexion Google (popup) + e-mail/mot de passe. Domaines autorisés dans Firebase Auth : `eopourlesnuls.web.app` (et `hephh.github.io`, ancienne adresse).
- Données : `users/{uid}` = `{ nom, email, photo, avatar, favoris[], scores{ <id>: {best, total} },
  activite{ "AAAA-MM-JJ": n }, creeLe, vuLe, remise? }`. Favoris : la liste du compte fait foi (un favori retiré ne revient plus
  depuis un autre appareil). `remise` = date de « Réinitialiser ma progression » : un appareil qui a une remise plus ancienne efface
  sa progression locale à la synchro suivante (`synchroniser()`, règle `profilValide`). La règle `match /users/{uid}` est indispensable (synchro, scores,
  détection de l'admin) : elle avait disparu par erreur avec la messagerie, ne jamais la retirer.
- Admin = UID listé dans `estAdmin()` de `firestore.rules`. L'onglet Admin s'affiche quand les règles
  autorisent la lecture de tous les profils. Il a quatre sections (refonte du 06/12/2026) : Aperçu, Contenus, Personnes et Site (détail plus bas).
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
- **Calendrier P2B** (accueil ; emploi du temps du groupe P2B seulement, `GROUPE_CAL` dans index.html, pas de choix d'année ; demande du propriétaire du 03/12/2026 : « un joli calendrier que l'administrateur peut modifier [...] il doit faire
  toute la page d'accueil ») : cours, TD / pratique, CC, partiels, autre. `site/calendrier` = `{ evenements: { <id>: { date, debut, fin,
  type: cours | td | cc | partiel | autre, matiere, prof, salle, titre, note, annee, serie } }, majLe }` (lu par les membres, écrit par
  l'admin ; règle `match /site/calendrier`). compte.js : `calendrierLocal()` (localStorage `calendrier`), `chargerCalendrier()`,
  `enregistrerEvenements({ <id>: événement | null })`, `nouvelIdEvenement()`. index.html : `vueAccueil` / `dessinerCalendrier`
  (en-tête `heroCalendrier` : date du jour, cours en cours ou prochain ; vue Semaine = grille horaire sur ordinateur (`placerJour` range
  les cours qui se chevauchent côte à côte, ligne rouge de l'heure actuelle) et bande des jours + agenda du jour sur téléphone ; vue Mois ;
  choix gardé dans `calendrier-vue` ; couleur d'une matière : `--h` → `--ev-fond`,
  `--ev-trait`, `--ev-encre` dans style.css) (pas de bandeau « Prochains contrôles » : retiré à la demande du propriétaire, les CC et partiels sont en rouge dans le calendrier), fiche d'un événement
  (`ouvrirEvenement`, « Ajouter à l'agenda » = fichier .ics), admin : `formEvenement` (ajouter, modifier, dupliquer ; « Répéter chaque
  semaine / deux semaines jusqu'au » = série ; modifier « les suivants de la série »), `supprimerEvenement` (celui-ci ou la suite).
  Import (admin, « Importer un emploi du temps ») : fichier .ics d'HyperPlanning (`lireIcs`, `formImportCal`), période Du/Au, vacances en option,
  « Remplacer » efface les autres événements de la période ; id stable `hp<numéro du cours>` (réimporter met à jour) ; « CC » dans le mémo = cc, matière « EXAMEN » = partiel, champ TD = td.
  Recherche et filtres (demande du 06/12/2026 : « le meilleur de chacun des concurrents comme pronote hyperplaning », surtout sur téléphone) :
  champ de recherche instantanée (`CAL.q`, `filtrerCal`, `texteEv` : matière, titre, enseignant, salle, note, type, état, date en toutes lettres ;
  sans accents ; mots surlignés par `surligne`) → vue Résultats (`vueResultatsCal` : nombre, heures hors annulés, à venir, prochain, export .ics
  groupé `enregistrerIcs`, passés repliés) ; puces de filtre (`puceFiltres` : Examens, Cours, TD, Annulés/modifiés, puis les matières ; choix
  gardé dans localStorage `calendrier-filtres`) ; vues Semaine, Mois, Liste (`vueListeCal`, deux semaines) dans `calendrier-vue` ; titre de la
  période = sauter à une date (`#cal-date`) ; le week-end sans cours d'ici dimanche, ouverture et « Aujourd'hui » sur la semaine suivante (`departCal`, vues Semaine et Liste) ; balayage gauche/droite (jour en vue Semaine sur téléphone, sinon période) ; raccourcis clavier
  `/` (recherche), ← → (période), `t` (aujourd'hui). État d'un cours (comme Pronote) : champ `etat` = "" | modifie | annule (`evenementSur`
  de compte.js, select « Statut » de `formEvenement`, import d'un cours STATUS:CANCELLED = annulé, export .ics STATUS:CANCELLED) ; badge
  `ETATS_EV`, classe `classeEv` (annulé barré) ; un cours annulé ne compte ni dans « En cours / Prochain » ni dans les heures.
  Plusieurs calendriers (demande du 03/12/2026 : « un calendrier différent pour certains utilisateurs ») : celui par défaut (`GROUPE_CAL`,
  `site/calendrier`) et des calendriers supplémentaires `calendriers/{id}` = `{ nom, evenements, majLe }` ; un compte suit
  `comptes/{uid}.calendrier` (absent = par défaut ; gardé dans `droits.calendrier`, `C.monCalendrier()`). Admin : bouton « Calendriers »
  (`gererCalendriers` : afficher, créer, renommer, supprimer, `comptesCalendrier` = cases à cocher) ; ajout et import vont au calendrier
  affiché (`calId()`, choix gardé dans le compte de l'admin, `users/{uid}.cal` via `C.calendrierAdmin()` / `choisirMonCalendrier`, donc le même sur tous ses appareils ; ancien `calendrier-admin` en repli). compte.js : `listeCalendriers`, `nommerCalendrier`, `supprimerCalendrier`,
  `definirCalendrierCompte`, `choisirMonCalendrier`, `calendrierAChoisir`, `calendrierDuMembre`, et le paramètre `cal` de `calendrierLocal`, `chargerCalendrier`, `enregistrerEvenements` (localStorage `calendrier:<id>`).
  Choix par le membre (demande du 03/12/2026) : à la connexion s'il n'a ni choix ni attribution et qu'il existe au moins un calendrier
  supplémentaire (`proposerCalendrier` → `choisirCalendrier`), puis Réglages ▸ Calendrier ; `users/{uid}.cal = { id, t }` (synchronisé,
  localStorage `calendrier-choix`). L'admin corrige par « Comptes » (`comptes/{uid}.calendrier` + `calendrierLe`) : le plus récent l'emporte.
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
  barre de quatre sections `.adm-nav` (`SECTIONS_ADMIN`, section gardée dans localStorage `admin-onglet`, pastille rouge = inscriptions en attente) :
  **Aperçu** (`sectionApercu` : « À traiter » = inscriptions en attente, accès temporaires qui finissent dans la semaine, accès expirés,
  maintenance active, chacun mène au bon filtre ; raccourcis ; chiffres d'activité en une bande ; graphiques, outils les plus joués, séries),
  **Contenus** (`sectionContenus` : calendrier, années, matières ; outils en lignes dépliables `ligneOutilAdm` / `brancherOutil`, une seule
  ouverte (`outilDeplie`), recherche et filtres par année, hors accueil, cachés ; corbeille des outils ; « Titre et emoji » = `formOutil`),
  **Personnes** (`sectionPersonnes` : comptes et membres réunis par `personnesDe`, recherche, filtres par accès : en attente, temporaires,
  expirés, suspendus, corbeille ; tri ; `fichePersonne` = statistiques + accès + Historique, Observer, réinitialisation, suppression),
  **Site** (`sectionSite` : inscription libre ou sur invitation, maintenance, alerte e-mail, version bêta, historique des mises en ligne,
  sauvegarde JSON, mon mot de passe). Comptes et membres : `donneesAdmin()` (C.comptesAdmin, relu au plus une fois par minute) ;
  après toute écriture sur un compte : `rafraichirAdmin()` (le cache est vidé, la position de la page est gardée). Éditeur `#edit-<id>` pour les outils créés ici (import de QCM collés
  en texte : `Q:` / `+` juste / `-` faux / `E:` explication, ou `A)…` + `Réponse : A, C`).
- Images (pas de Firebase Storage sur Spark) : réduites dans le navigateur, gardées en data URL. `medias/{id}` = `{ data, nom, le }`
  (admin) ; `<img data-media="id">` est rempli tout seul (`hydraterMedias`). Photo de profil importée : champ `image`
  (≤ 90 000 caractères) dans `users` et `profils`. Catalogue : `annonce`, `images: { <outil>: { <catégorie>: mediaId } }`,
  et par outil `titre`, `emoji`, `nouveau`, `perso` (outil créé depuis l'admin).
- Thème (par défaut `clair`) : `clair | papier | menthe | auto | sombre | oled | nuit` → `data-theme` (light/dark) + `data-nuance` (papier, menthe, oled, nuit).
  encore demandé à la 1re connexion) : désactivé → `data-fun="off"`, plus de série, d'objectif ni de graphique de la semaine.
- Répétition espacée (`compte.js`) : `noterReponse(outil, question, juste, { ch })` à chaque question corrigée (M.E. via
  `record()` de `app.js`, `contenu.html`, `revision.html`), `planifierRevision(…, "bientot"|"jours"|"sue")`, `aRevoir()` (20/jour max),
  `erreurs()`, `maitrise(outil)`. Données : localStorage `revisions` + `users/{uid}.revisions` (fusion dans `synchroniser()`).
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
`cd ~/eo-deploy && git pull && firebase deploy --only hosting,firestore:rules --project eopourlesnuls`
(cette commande publie aussi `firestore.rules` : plus besoin de les coller dans la console)
(si Firebase refuse : `firebase login --no-localhost`, c'est lui qui saisit le code).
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
« Journal des modifications » (`journalModifs` d'index.html) : `journal.json` = `{ le, entrees: [{ commit, titre, le, details, type }] }`, écrit à chaque
mise en ligne (main et bêta) par `.github/journal.js` à partir des 300 derniers commits (sans les fusions), jamais dans le dépôt ; groupé par jour,
filtres Tout, Nouveautés, Corrections ; sur la bêta, en tête, ce qui n'est pas encore publié (`beta.json`). Type « correction » si le titre contient
correction, corrigé, bug, ne… plus (`TYPE_CORRECTION` / `CORRECTION`) : **titre de commit = phrase claire pour le propriétaire** (« Matière : ce qui
change »), et le mot « correction » dans le titre de tout commit qui répare un défaut.
**Publier sur le site** (demande du 06/12/2026 : « le bouton publier directement sur la page admin pour pousser de la beta vers le main ») :
bouton de la fenêtre Version bêta → `publierBeta(b)` de compte.js : publie d'abord les règles de la bêta si elles diffèrent (API Firebase Rules :
nouveau ruleset puis `releases/cloud.firestore`), puis met la version de la bêta en ligne (`restaurerVersion`). **Cela ne fusionne pas la branche
dans `main`** : fusionner la branche dans `main` avant ou avec le push suivant sur `main`, sinon ce push remet en ligne l'ancien site.
**Outil en validation** (demande du 06/12/2026 : « les nouveautés sur le module physio restent dans beta le temps que je valide ») : `beta: true` sur
une entrée de `OUTILS` = visible seulement sur l'adresse bêta (badge « Bêta ») ; sur le site principal il est caché partout (`place()` d'index.html)
et sa page affiche « Pas encore ouvert » (`verrousFermes` de compte.js → cible `b:<id>`, aussi écartée par `revision.html`). Ainsi `main` peut
recevoir toute la branche sans mettre l'outil en ligne ; pour l'ouvrir : retirer `beta: true` (et monter `outils.js?v=`, donc aussi `compte.js?v=` qui l'importe). Actuellement : aucun (`physio-sn` ouvert le 06/12/2026).
**Outil privé** (13/12/2026, réponse à « Publier sur le site ? » : « Oui mais mets le en privé ») : `prive: true` sur une entrée de `OUTILS` = publié mais visible
seulement par l'administrateur, sur le site comme sur la bêta (badge « Privé », mention dans Admin ▸ Contenus) ; pour les autres comptes il est absent de
l'accueil, de la barre latérale, de la recherche et des révisions (`place()` d'index.html : `enBeta` si `!jeSuisAdmin`), et sa page affiche « Pas encore
ouvert » (`verrousFermes` de compte.js, cible `b:<id>`, d'après `droitsActuels().admin` ; en observation d'un compte, vu comme ce compte). Pour l'ouvrir à
tous : retirer `prive: true` (et monter `outils.js?v=` et `compte.js?v=`). Actuellement : aucun (`anat-snc-p2` ouvert le 13/12/2026).
Ancienne adresse https://hephh.github.io/EOPourLesNuls/ (GitHub Pages) : à désactiver sur sa demande.
Cache : `reglages.js`, `style.css`, `outils.js`, `compte.js` et `firebase-config.js` sont chargés avec `?v=N`.
Dès qu'un commit modifie l'un d'eux, remplacer `?v=N` par `?v=N+1` **dans tous les fichiers** (y compris `404.html` ;
chercher `?v=`), sinon les visiteurs gardent l'ancienne version jusqu'à 10 min, avec des pages cassées.
