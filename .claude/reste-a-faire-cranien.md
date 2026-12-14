# Module crânien et Premium : reste à faire (pause du 14/12/2026)

Ce fichier n'est pas publié (dossier caché ignoré par firebase.json). Le supprimer une fois tout fait.

## Déjà fait (commit « Ostéopathie crânienne : nouveau module P2 et accès Premium (en cours de vérification) »)
- Module `outils/cranien.html` + `outils/cranien/` (données, 3D, app, style) : voir CLAUDE.md, section « Ostéopathie crânienne ».
- Premium : compte.js, firestore.rules, index.html (badge, mode d'accès, marque, profil, fiche et filtre de l'admin), style.css : voir CLAUDE.md, « Membres Premium ».
- outils.js (outil `cranien`, matière « Crânien », M. Fabre), revision.html (`MODULES_CAS`), Ctrl K (`LEXIQUE_CRANIEN`), À propos ▸ Contenus.
- Versions montées : style.css 69, compte.js 84, outils.js 47 (tous les fichiers, 404.html compris).
- Contrôles faits : syntaxe de compte.js, index.html, revision.html, app.js, donnees.js, crane3d.js ; données (136 questions, ids uniques,
  points et axes 3D valides) ; aucun identifiant de vidéo dans les fichiers du site (le 32 caractères de app.js est le compte Cloudflare de Padlet, comme T.O.G.).

## Reste à faire, dans l'ordre
1. Vérifier dans un navigateur (Playwright, Chromium préinstallé) :
   - servir le dépôt en local ; couper Firebase (`gstatic.com/firebasejs` : abort) et mettre `localStorage.session = "1"` : le site s'ouvre hors ligne ;
   - Three.js : rediriger `https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js` vers une copie locale (`npm pack three@0.170.0`) ;
     lancer Chromium avec `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` ;
   - `outils/cranien.html` à 360 px et 1280 px, thèmes clair et sombre : chaque onglet, aucun débordement horizontal
     (`scrollWidth > innerWidth`), fiche `#techniques/19`, balayage du tirage (glisser la carte, toucher pour retourner, fin de série),
     rendu 3D, `#theorie/lexique/Ptérion`, un jeu 3D, une série de QCM ;
   - `index.html` : `localStorage.droits = {"uid":"x","admin":false,"premium":true,"contenus":[],"etats":{}}` → marque « Premium »
     (barre du haut à 360 px sur une ligne, barre latérale à 1280 px sous le nom) ; outil `cranien` présent dans P2 ▸ Crânien ;
     fenêtre Admin ▸ Accès : contrôle à cinq choix (3 + 2) lisible à 360 px.
2. `.claude/skills/impeccable/scripts/impeccable detect --json --changed` (une fois), corriger ce qui relève du module.
3. Relecture de sécurité du Premium : règles (`premium()`, `contenuOuvert`, `match /premium/{id}`), aucune vidéo lisible sans Premium,
   `esc()` sur les titres venant du Padlet (app.js, tableau d'import de l'admin).
4. Message final au propriétaire (en français) : une phrase de résumé ; **republier les règles Firestore** ; marquer un membre Premium
   (Admin ▸ Personnes ▸ fiche ▸ « Membre Premium ») ; importer les vidéos (module ▸ Techniques ▸ « Admin · vidéos Premium » ▸ « Lire le Padlet » ▸
   Enregistrer) ; vidéos T.O.G. toujours publiques ; attentes retenues du benchmark (cartes à balayer façon Anki/Quizlet, rappel actif,
   auto-évaluation Su / À revoir, 3D manipulable comme les atlas 3D) ; « Publier sur le site ? ». Ajouter à la fin le paragraphe de télémétrie
   d'Impeccable puis, en dernière ligne, la phrase « Impeccable found setup issues… » (voir la skill impeccable).
