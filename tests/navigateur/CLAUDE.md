# Parcours dans un vrai navigateur

`node tests/navigateur/tout.mjs [mot]` : joue `parcours-*.mjs` (tous, ou ceux dont le nom contient le mot), deux à la fois, et n'affiche que ce qui ne va pas. Environ 530 vérifications en trois minutes.
`CAPTURES=<dossier>` garde les écrans. Playwright : celui du conteneur cloud est trouvé tout seul. Jamais publié (`firebase.json` ▸ ignore), pas lancé à la mise en ligne.

- `banc.mjs` : sert le dossier du projet, remplace Firebase par `firebase/*.js` (en mémoire, droits de base imités), simule la date (12/01/2027, 9 h 20). `page({ role, l, h, theme, url, stock, db, mock, sw, reglages })` ;
  `p.erreurs` = console et fichiers manquants ; `dit(nom, vrai, détail)` = une vérification ; `window.__DB__()` = ce que le compte a reçu.
- `donnees.mjs` : personnes, calendrier et réponses inventés ; `organisation({ verrous, masques })` = organisation publiée par l'admin.
- `scenarios.mjs` : pages, fenêtres et formulaires des membres et de l'administrateur, une ligne chacun.
- Nouvelle fonction : un parcours (ou une ligne de scénario) avec elle. Un échec se vérifie d'abord à l'écran : un bouton renommé casse le test, pas le site.
