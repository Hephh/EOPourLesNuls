# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Étudiants en ostéopathie de l'EOP, de la 1re à la 5e année (P1 à P5), qui révisent entre eux. Ils ouvrent le site surtout sur téléphone, souvent peu de temps avant un contrôle continu (CC) ou un partiel (la veille ou le matin même), parfois sur ordinateur pour une séance plus longue. Le propriétaire du site, lui-même étudiant, l'administre et y ajoute les contenus.

## Product Purpose
Réviser vite et juste les matières du cursus : résumés, fiches, schémas à légender, annales corrigées, QCM, cartes et séances guidées, avec une progression suivie par compte. Réussite : arriver au CC en ayant retravaillé les annales et les schémas qui tombent, sans erreur de contenu.

## Positioning
Contenus construits à partir des cours, des annales et des schémas de la promotion, corrigés et vérifiés (écarts signalés « À vérifier » ou « Corrigé », jamais en silence), présentés comme un service de révision professionnel proposé à des camarades.

## Operating Context
Révisions courtes et fréquentes, au doigt sur téléphone (360 px), parfois hors ligne ; accès réservé aux membres connectés ; préparation des CC à partir des sujets et des listes de schémas fournis par les enseignants ; calendrier du groupe P2B sur l'accueil.

## Capabilities and Constraints
- Site statique HTML/CSS/JS pur (modules ES), sans build ni framework ; Firebase (comptes, synchronisation, règles Firestore) ; appli installable.
- Règles détaillées dans `CLAUDE.md` (structure, ton, accès, mise en ligne) : elles priment.
- Contenu médical exact ; pas de copie intégrale des supports de la fac (site public par adresse).
- Schémas du cours d'anatomie du SNC (P1 et P2, M. Tibessart) publiés avec l'accord de l'enseignant (confirmé le 13/12/2026 pour la P2) ; autres illustrations sous licence libre (Servier Medical Art, Wikimedia Commons), jamais Tortora ni Netter.

## Brand Commitments
Nom « EOPour les nuls ». Ton professionnel, vouvoiement, style nominal, pas de formule d'assistant ni d'encouragement ; pas d'emoji dans l'interface (icônes SVG au trait). Logo de l'appli fourni par le propriétaire (`icones/`).

## Evidence on Hand
Cours, notes d'élèves, annales et schémas fournis par le propriétaire pour chaque module (non publiés tels quels). Aucun témoignage ni chiffre d'usage à inventer.

## Product Principles
- Exactitude d'abord : une erreur anatomique est inexcusable ; tout écart est signalé.
- Les annales au centre : ce qui tombe au CC se travaille en priorité, sous plusieurs formes.
- Rapide au doigt : chaque séance doit tenir en quelques minutes sur téléphone.
- Sobre et professionnel : rien qui parle au lecteur ni ne l'encourage.

## Accessibility & Inclusion
Lisible à 360 px, zones tactiles d'au moins 44 px, rien qui dépende du survol, contraste AA (vérifié avec axe), animations coupées si mouvement réduit, taille du texte réglable (85 à 140 %).
