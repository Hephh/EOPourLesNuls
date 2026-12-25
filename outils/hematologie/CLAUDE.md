# Hématologie

- **Hématologie** (P1, programme du contrôle continu : QCM et choix unique sur toutes les synthèses ; cas cliniques à partir de la
  plasmaphérèse incluse, ceux du plasma sont hors contrôle) : `outils/hematologie.html` + dossier `outils/hematologie/` :
  `donnees.js` (`window.HEMATO` : chapitres, 101 QCM), `cas.js` (39 cas : situation `sc`, questions `qs` avec déclencheur `d`,
  réponse attendue `r`, mots-clés `k` (variantes séparées par « | »), propositions `o`, mnémo `m` ; `mq` = question à plusieurs
  réponses ; `H.questions()` donne les 203 questions sous une même forme), `lexique.js` (217 termes), `schemas.js` (38 schémas SVG
  originaux, dont 3 en étapes : plasmaphérèse, Rhésus, hémostase ; cellules en relief par les dégradés g-gr, g-gb, g-pq, g-csh, g-noy de hematologie.html ; sites de l'hématopoïèse sur silhouettes, myéline et antiplaquettaires/anticoagulants redessinés le 03/12/2026) ; petites animations (04/12/2026, « des petites animations en plus des schémas », `animerSchemas` d'app.js + fin de style.css : à l'arrivée à l'écran flèches `.fl` tracées, cellules `.s-gr/.s-pq/.s-gb/.s-ac` enveloppées dans `g.an-b` qui apparaissent puis flottent, pointillés en mouvement ; coupées si `data-anim="off"` ou mouvement réduit), `fiches.js` (blocs par chapitre, `H.chiffres`), `app.js`, `style.css`
  (en plus de `viscere/style.css` : présentation commune, voir `outils/viscere/CLAUDE.md`). Onglets : Résumé (08/12/2026, comme l'anatomie du SNC : `H.essentiel` de fiches.js, puis questions des cas avec réponse courte), Fiches (sommaire, puis un bloc à la fois : `viscere/lecture.js` ; pages Mnémos, Pièges, À vérifier, Chiffres), Cas (tableau de volets à
  réponses masquées, réflexes, rappel actif par écrit avec mots-clés repérés, QCM), QCM (entraînement filtrable, examen blanc
  chronométré corrigé à la fin), Cartes (définitions, chiffres, cas), Lexique. « Séance du jour » : cas, QCM et définitions mélangés,
  le moins su d'abord. Les mots du lexique sont soulignés une fois par bloc (`data-lex`, fonction `lier`) et ouvrent une définition
  (bulle sur ordinateur, feuille en bas sur téléphone) ; un sigle n'est reconnu qu'en majuscules. Bulle : Définition, Plus simple, Autrement, Schéma, Tout (`aides.js`, une entrée par terme,
  choix gardé dans `hematologie-aide`) ; même bulle depuis le lexique et les cartes (« Expliquer autrement »). Notes de fiche : memo, piege, verif, hors.
  Progression : localStorage `hematologie` (b = blocs, f = cartes en répétition espacée, ex = examens blancs), synchronisée par
  `enregistrerModule`. Écarts du cours signalés « À vérifier » (AVK et PPSB, ferritine en µg/L, plaquettes en G/L, urobiline,
  pulpes de la rate 80 + 25 %, t-PA et urokinase, albumine en plasmaphérèse, sites de la moelle, paludisme et Chagas ; 22/12/2026 : tatouage, piercing, endoscopie 4 mois dans le cours, 2 mois depuis
  septembre 2025 ; contrôle ultime en présence du patient, cross-match au laboratoire).
  Textes au style nominal, sans tutoiement ni adresse au lecteur. Nouveau terme : l'ajouter à `lexique.js` et à `aides.js` (une forme ne peut
  appartenir qu'à un terme) ; nouvelle question : id jamais réutilisé.
