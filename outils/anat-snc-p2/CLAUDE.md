# Anatomie du SNC de P2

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
  rocher, hexagone de Willis, corne latérale du schéma, pallidum interne attribué à l'artère cérébrale antérieure). Textes au style nominal, sans tutoiement.
