# Anatomie musculo-squelettique

P2, S1, enseignants non communiqués. Créé le 24/12/2026, demandes du propriétaire :
- « Anatomie musculo-squelettique a sa propre catégorie et ne doit pas être dans anat SNC » : matière à part dans `outils.js` (`MATIERES_QUITTEES` de `compte.js` : ancienne place oubliée).
- « L'examen se fera comme le sujet blanc de janvier, je veux m'entraîner sur des dispositions similaires » : les sujets blancs sont donc le cœur du module.
- « Si tu trouves pas de planche libre, modéliser en 3D ou dessiner toi-même fidèlement est envisageable si tu vérifies la véracité anatomique à 100 % ».

## Disposition de l'examen (sujet blanc de janvier 2027, `s1`)
I. Trois questions rédactionnelles sur 20 : un os ou une articulation, un muscle, un mécanisme ou une question d'ensemble. II. QCM : 15 propositions A à O, de 1 à 15 exactes,
+1 par exacte cochée, −0,5 par inexacte cochée, 0 pour une exacte oubliée. III. Schéma : 10 légendes à 2 points, 1 point de bonus pour le titre et la vue. Durée : 1 heure, total ramené
sur 20 (propriétaire, 24/12/2026). Tout sujet ajouté garde cette disposition, à l'écran comme à l'impression.

Choix du site, **à ajuster dès que le propriétaire connaît la règle** : points de chaque partie d'une réponse, QCM ramené sur 20 et jamais sous zéro, moyenne des cinq notes à poids
égaux (`noteCC` d'`app.js`).

## Sources
- **Cours** (bras, coude, avant-bras, poignet, main) : fixent la réponse attendue.
- **Listes d'annales** : tableur de 80 questions P1 et P2, liste manuscrite. Sujets de P1 laissés de côté : membre inférieur, bassin, L5, abdomen, carré des lombes, LEH, axe de Henké
  du pied, retour veineux, saphènes.
- **Sans cours fourni** (`H.hors` : nerfs, rachis, thorax, cou, épaule) : sujets cités par les listes, rédigés d'après l'anatomie classique et signalés sur chaque page. À la réception du
  cours : aligner les réponses, puis retirer le chapitre de `H.hors` et les `x: 1` de ses blocs.

## Où se trouve quoi
`outils/anat-msq.html` + ce dossier, variable `window.ANATMSQ`. Le format des données est décrit en tête de chaque fichier : le lire avant de le modifier.
- **Une correction se fait une seule fois** : un muscle dans `muscles.js` (fiche, sujet « Décrire le muscle… », QCM, cartes, jeux en découlent), un sujet dans `annales.js` (repris par les
  fiches avec `corrige(id)`). Les données des jeux Trajets, Dans l'ordre, Tri express et Memory (`jeux.js`) recopient les fiches : à corriger aussi.
- Moteur : copie adaptée de `physio-endoc`. La page charge aussi `viscere/style.css` et `anat-snc-p2/style.css` : une retouche là-bas change cette page.
- Copie d'un sujet blanc gardée sur l'appareil jusqu'à la remise (`anat-msq-copie`) ; impression du sujet et du corrigé par `imprimerCC` (absente de l'appli Android).

## Planches
39 planches (`pl-*.webp`) et 61 images de muscle seul (`mu-*.webp` ; court palmaire absent du modèle), calculées hors du site avec BodyParts3D (CC BY 4.0). Pour en ajouter ou en refaire :
1. Archives sur dbarchive.biosciencedbc.jp : `isa_BP3D_4.0_obj_99.zip` (toutes les structures, muscles compris) ; `BodyParts3D_3.0_obj_95.zip` (os plus fins, autre repère : recaler chaque
   os sur sa version 4.0 ; grand dorsal et multifides n'existent que là).
2. Défauts du modèle : chef superficiel du court fléchisseur du pouce droit rangé sous « left flexor pollicis brevis » ; artère subclavière en avant du scalène antérieur et artère vertébrale
   qui n'entre pas dans C6, donc aucun vaisseau sur les planches du cou.
3. Rendu par lancer de rayons en projection parallèle, fond blanc, avec l'identifiant de la structure visible sous chaque pixel : c'est lui qui prouve qu'un point visé est juste. Repère
   osseux ou insertion : contrôle sur l'image agrandie et par la zone de contact entre les deux structures.
4. Dix premières cibles = celles du sujet blanc ; `kt` et `kv` = titres et vues acceptés.

## Points à demander aux enseignants
- `x6` (proposition F de janvier, angle d'environ 30° en pronation complète) : absente du cours, non retrouvée dans la littérature, donc `v: null`, ni comptée ni pénalisée. Réponse connue : `v`
  à 1 ou 0, explication réécrite, note de `ps-angle` retirée.
- « Citer et décrire les ligaments cervicaux vertébraux (4) » : liste attendue inconnue (`ra-quatre`).
- « 3 fossettes = 1° en plus » (`cd-flexion`) : phrase du cours non comprise. Signe « A » de la liste manuscrite : sens inconnu.

Les autres écarts sont des notes `corr` ou `verif` de `fiches.js`, avec leur DOI, relues sur PubMed le 24/12/2026.

## Ajouter un sujet
1. `annales.js` : numéro suivant de sa lettre (b10, a24, m13, n8, t32, e13), 20 points au total ; `k` = ce qu'une bonne réponse contient forcément, pas plus.
2. `fiches.js` : `an` du bloc lié.
3. Sujet blanc prêt à l'emploi : entrée de `H.sujets` (`s10`…), en variant les chapitres.
4. Nombres écrits en dur : description de `anat-msq.html`, `type` et `description` dans `outils.js`.

## Après une retouche
- Sujet ou muscle : la réponse modèle recopiée dans un sujet blanc donne tous les points (vérifié sur les 404 parties le 24/12/2026).
- Planche : point visé, cases séparées, nom accepté au niveau Difficile du jeu Légender et dans un sujet blanc.
- Sujet blanc : à 360 px **clavier ouvert** (fenêtre réduite de moitié en hauteur), le schéma et le champ en cours restent visibles (`html[data-clavier]`) ; impression sans page presque vide.
- Jeu : une partie entière, écran de fin compris.
