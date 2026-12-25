# Anatomie du SNC (P1)

- **Anatomie du SNC** (P1, matière Anatomie, M. Tibessart ; créé le 07/12/2026 à partir des cours 1 à 3, des schémas d'entraînement et de deux
  sujets corrigés du CC ; demandes : « un beau et efficace module pour réviser et m'entraîner en CC blanc », mini-jeux sur les schémas « attention à
  l'esthétique et les bugs [...] sur tel », « + de schémas », nerfs crâniens « + num et leurs fonctions ») : `outils/anat-snc.html` + dossier
  `outils/anat-snc/`, même moteur que la physiologie du SN (`app.js` adapté, `window.ANATSNC`, `nomCas: "annale"`). `donnees.js` (9 chapitres : bases,
  embryo, enveloppes, cerveau, lobes, diencephale, noyaux, tronc, nerfs ; 173 QCM de cours), `annales.js` (`H.sujets` : sujets 1 et 2, barème, notation
  des QCM `regle` « demi » ou « tout » ; `H.cas` : 23 questions des sujets et QCM posés en cours, `pl` planche liée, `plc` et `cc` parties du CC blanc,
  `mq` QCM du sujet ; `H.questions()` = 218 questions), `fiches.js` (49 blocs, `H.chiffres`, `H.marques` : passages tombés en annale marqués dans les
  fiches), `lexique.js` (184 termes, `H.aides` ; pas de forme « V3 » ni « PA » : nerf mandibulaire, protubérance annulaire), `jeux.js`, `style.css`
  (planches, jeux, CC blanc ; jetons `--pl-*`, planche sur fond clair même en thème sombre ; présentation commune : `outils/viscere/CLAUDE.md`). Fiches lues un bloc à la fois (`viscere/lecture.js`).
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
  Progression : localStorage `anat-snc` (synchronisée par `enregistrerModule`), maîtrise `maitrise:anat-snc`, réglage `anat-snc-aide` ; `revision.html` (`MODULES_CAS`) ; lexique dans la recherche Ctrl K (`LEXIQUE_SNC` d'appli.js). Écarts entre cours, notes et
  manuels : « À vérifier » ou « Corrigé », jamais corrigés en silence (22/12/2026 : modèle des trois cerveaux). Textes au style nominal, sans tutoiement.
