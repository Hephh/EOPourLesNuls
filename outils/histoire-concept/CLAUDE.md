# Histoire et concept

- **Histoire et concept de l'ostéopathie** (P2, Ph. Lasserre ; créé le 23/12/2026 à partir du polycopié de l'enseignant, de deux fiches d'élèves et de deux
  documents d'annales) : `outils/histoire-concept.html` + dossier `outils/histoire-concept/`. Écrire « Ph. Lasserre », comme signé : ni « M. » ni « Mme ».
- **Ce que veut le propriétaire** : « les annales ont de très fortes chances de tomber » ; « les jeux sont pas hyper importants c'est vraiment une matière où on
  apprend bêtement les principaux trucs et les annales » ; « les choses qui tombent en 2e année d'école d'ostéopathie comme l'annale ». Donc : pas d'onglet Jeux,
  annales au centre, chapitres d'annales en premier, le reste du polycopié en complément court.
- Onglets : Résumé (`#resume` essentiel, mots-clés à masquer ; `#resume/annales` une phrase par question), Annales, Fiches, Frise (`#frise`, `#frise/personnes`,
  `#frise/citations`), Cartes (`#cartes/<paquet>`), QCM, Lexique (`#lexique/<terme>`, chargé aussi par Ctrl K).

## Données (scripts classiques, sans accès à la page ; `window.HISTOIRE`)
- `donnees.js` : 9 chapitres, 99 QCM de cours (4 propositions = choix unique, 5 = une ou plusieurs exactes).
- `annales.js` : `H.cas`, 37 questions. `f` = 2 tombée deux fois (12, présentes dans les deux documents), 1 une fois (11), 0 question possible d'après le cours (14).
  `r` = réponse à savoir par cœur, une idée par ligne ; **les mots entre accolades** sont ceux à retenir (gras, trous, initiales) ; au chargement `tr` garde les accolades,
  `r` les perd. `k` = mots-clés : la première variante est le libellé affiché (mot entier), les suivantes peuvent être des radicaux ; une variante au moins doit figurer dans `r`.
  `q` = énoncé de l'annale, orthographe corrigée seulement. `a20` se pose avec la photo du crâne de cheval (`photo` d'app.js).
- `fiches.js` : `H.images` (légende et texte de remplacement), `H.essentiel`, `H.fiches` (37 blocs, chacun lié à ses annales par `an`). Tableau à comparer (Still / Littlejohn,
  Nord / Sud) : `duo`, jamais empilé sur téléphone.
- `frise.js` : `H.frise` (44 dates triées, `k: 1` = dates d'annales), `H.personnes`, `H.citations`, `H.filiation`. `lexique.js` : 85 termes.
- Note = `[type, texte, clé]` : la clé réunit un même écart signalé dans une fiche et dans une annale (une seule fois dans « Erreurs corrigées » et « À vérifier »).
- `tests/contenus.test.mjs` contrôle tout cela (nombre de questions, mots-clés, accolades, liens, images, ordre des dates).

## Moteur (`app.js`, styles `hc-` de `style.css`, à la suite de ceux de `anat-snc-p2/`)
- **Par cœur** : étape 1 lire puis replacer les mots ligne par ligne (deux intrus ; les mots d'une même énumération se placent dans n'importe quel ordre, `ENUM`), étape 2
  écrire huit mots au plus d'après leur initiale (`pareil` : accents, pluriel, une ou deux fautes acceptés, aucun chiffre faux), étape 3 réciter (mots-clés repérés, À revoir /
  Difficile / Su). Une séance fait l'étape 1 de toutes les questions, puis la 2, puis la 3. État `a` = étape atteinte, `f["c:<annale>-0"]` = répétition espacée.
- **Sujet blanc** : questions tirées au sort (celles tombées deux fois sortent plus souvent), rédigées, note estimée par mots-clés, « Compter juste ».
- Maîtrise d'un chapitre : annales sues 40 %, QCM justes 40 %, blocs acquis 20 %.

## Images
Gravures et photographies du domaine public (Wellcome Collection, Library of Congress, autobiographie de Still) recadrées en webp, portraits `p-*.webp` ; Lincoln est en CC BY 4.0.
Crédits dans À propos ▸ Crédits et licences seulement. Aucune image du polycopié ; pas de portrait libre trouvé pour Sutherland, Wernham, Magoun, Becker, Frymann ni Geny : initiales.

## Écarts signalés (la réponse attendue reste celle du cours)
Macon (cours) / Baldwin, Kansas (autobiographie) ; Kirksville dans le Missouri ; Martha Poage Moore ; 63 ans et non 64 en mai 1892 ; choléra / méningite cérébro-spinale (1864) ;
« 1960 » / XVIIe siècle ; Indian Removal Act 28 mai 1830, piste des larmes 1838-1839 ; loi Jackson de 1829 non retrouvée ; Rush et Sertürner mal orthographiés ; un corrigé donne la
définition du holisme pour l'homéostasie ; Littlejohn né en 1865 (« 1845 »), diplôme de Still discuté ; Magoun et l'AAO (1937) ; ESO et école de Geny ; arrêté de 1962 (« décret ») ;
articles 1 à 3 = décret de 2007, pas loi Kouchner ; livre de Lavezzari 1930 / 1949 ; Dolto « à 9 ans » ; eau du corps 70 % / 50 à 60 % ; bruit du crac (IRM, 2015).
Viola Frymann : sanctions citées dans une fiche, non retrouvées dans une source fiable, donc absentes des questions.

## Après une retouche
Tests et versions, puis à 360 px : une question par cœur jusqu'au bout (trois étapes), un sujet blanc, une fiche avec image, la frise dates cachées ; clair et sombre.
