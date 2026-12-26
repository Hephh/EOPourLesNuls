# Physiologie du SN

- **Physiologie du SN** (P2, matière Physiologie ; créé le 06/12/2026 à partir des notes du propriétaire, de notes d'élèves et de deux
  annales ; l'enseignant dicte un manuel d'anatomie-physiologie : jamais recopié) : `outils/physio-sn.html` + dossier `outils/physio-sn/`, même moteur
  que l'hématologie (`app.js` adapté, `window.PHYSIOSN`). `donnees.js` (7 chapitres : organisation, cellules, signaux, synapse, moelle, reflexes,
  encephale (notes d'élèves) ; 105 QCM de cours), `annales.js` (15 questions d'annales a1…a15 : `t` « Question N », `pts` barème, `sc`, `qs`
  [{ q, d, r réponse modèle corrigée, k mots-clés, o propositions, e, m }] ; `H.questions()` = 164 questions, src « cours » ou « cas »),
  `fiches.js` (blocs `{ id, t, h, s schémas, w widget "pa" | "cond", n notes, p: 1 = annoncé au partiel, an: annales liées }`, `H.chiffres`),
  `lexique.js` (≈ 135 termes, `H.aides` construit à partir de s, a, f, p), `schemas.js` (24 schémas SVG originaux, style atlas : trait bleu nuit, aplats
  pâles, couleur réservée au sens : influx orange, sensitif bleu, moteur rouge, ions ; jetons `--at-*` en tête de `style.css`, clair et sombre),
  `style.css` (dessins du module ; présentation commune : `outils/viscere/CLAUDE.md`). Fiches lues un bloc à la fois (`viscere/lecture.js`). Les annales sont au centre (« 99 % de chance de tomber ») : onglet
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
  Progression : localStorage `physio-sn` (synchronisée par `enregistrerModule`), maîtrise `maitrise:physio-sn` ; questions dans `outils/banque.js` (`SOURCES`).
  Onglet Résumé à la place du Programme (08/12/2026 : `H.essentiel`, annales avec `rc` réponse courte, vidéo YouTube en bas). **Écoute retirée du site le 09/12/2026** (demande : « retire toutes les écoutes du site » : onglets Écoute de l'hématologie et de la physiologie du SN, moteur `ecoute/`, fichiers MP3, `generer-audio.py`, bouton « Écouter l'antisèche » des modules viscéraux, puis de T.O.G. le 25/12/2026 ; ne pas les recréer). Écarts entre notes, corrigés et manuel :
  « À vérifier » ou « Corrigé », jamais corrigés en silence (22/12/2026 : 100 milliards de neurones, gliocytes 5 à 50 fois plus nombreux : valeurs du cours, comptages récents
  différents). Textes au style nominal, sans tutoiement.
