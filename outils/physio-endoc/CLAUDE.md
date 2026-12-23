# Physiologie endocrinienne, urinaire et reproduction

P2, matière « Physiologie endocrinienne » (nom complet dans `INFOS_MATIERES`), enseignant non communiqué. Créé le 23/12/2026, demande du propriétaire :
« fais comme d'habitude, je t'ai mis mes notes, annales, et le livre duquel le prof donne son cours est le principe physio anat Tortora ; je t'ai aussi mis des
sources de mes cours de prépa si jamais c'est pas assez complet ; j'ai pas tous les annales mais ils tombent souvent ». Les annales sont donc le cœur du module.

## Sources
- **Cours** = notes du propriétaire (endocrinien, urinaire, masculin et féminin) : il fixe la réponse attendue. Cours de prépa (urinaire) : complément.
- **Annales** = questions et réponses qui circulent entre étudiants, parfois fausses ou incomplètes : la réponse affichée est celle du cours, l'erreur est dite dans `e`
  (« Corrigé : », « Correction : »). Le document d'origine porte le prénom d'un élève : ne rien en publier.
- **Manuel** (Tortora et Derrickson) : textes reformulés, illustrations Servier à la place des siennes.
- Durée et barème de l'examen inconnus : sujet blanc à poids égaux, durées choisies pour le site (`H.sujets`), note présentée comme une estimation. À ajuster dès que le
  propriétaire les connaît.

## Où se trouve quoi
`outils/physio-endoc.html` + ce dossier, variable `window.PHYSIOENDOC`. Le format des données est décrit en tête de chaque fichier : le lire avant de le modifier.
- Moteur `app.js`, `jeux.js` : copies adaptées d'`anat-snc-p2` ; la page charge aussi les feuilles `viscere/style.css` et `anat-snc-p2/style.css`, donc une retouche là-bas change
  cette page. Propre au module : quatre parties (`H.parties`, une teinte chacune), schémas en étapes, quatre widgets (`w` : boucle, adh, miction, cycle), page « Annoncé au
  partiel », annales par thème, sujet blanc, badge « Complément » (`x` : absent des notes).
- Onze jeux ; propres au module : Réponse à trous (mots-clés des annales), Chaînes de commande, Régulation express. Leurs données reprennent les fiches : une correction se
  fait aux deux endroits.
- 19 planches Servier (CC BY 4.0) ; schémas de cellule, d'hormones et de trajets : principe seulement, aucun dessin anatomique fait pour le site.
- Courbes du cycle (`--hc-*`) : quatre couleurs vérifiées ensemble (daltonisme, contraste en clair et en sombre) ; forme schématique, sans unité, tableau à côté.

## Ajouter une annale
1. `annales.js` : identifiant à la suite du thème (e11, u12, m10, f16), sans tiret ; `k` = ce qu'une bonne réponse contient forcément, pas plus.
2. `fiches.js` : `an` du bloc lié, et le passage dans `H.marques` (texte exact du bloc).
3. Nombres écrits en dur : description de la page (`physio-endoc.html`), `type` et `description` dans `outils.js`.
4. Contrôle : les cinq modes des annales, et le sujet blanc du thème, qui doit donner 20/20 à la réponse modèle recopiée.

## Écarts
Chaque écart est une note `corr` (corrigé) ou `verif` (à vérifier) dans `fiches.js`, avec son DOI ; pages Fiches ▸ Erreurs corrigées et À vérifier. Vérifiés sur PubMed le 23/12/2026.
- Réponses qui circulent écartées : maturation des spermatozoïdes dans l'**épididyme** (« conduit efférent »), nidation = **implantation** (« trajet vers l'utérus »), conséquence de
  l'ADH = **diurèse diminuée** (stimulus donné à la place), hormone **peptidique** (« peptique »).
- Valeurs du cours gardées comme réponse attendue, mesures récentes en note : aldostérone au tubule distal, spermatogenèse 65 à 75 jours, 300 millions par jour, survie 48 à 72 h, seuil
  de 20 millions par mL, cycle de 28 jours, arrivée dans l'utérus à 6 ou 7 jours, niveaux médullaires de la miction, risque de cancer de la cryptorchidie.

## Après une retouche
- Fiche, annale ou `H.marques` : ouvrir les blocs touchés, console ouverte. « Annale non repérée » = passage de `H.marques` introuvable.
- Planche : point visé vérifié sur l'image agrandie ; cases dans le cadre, sans chevauchement.
- Schéma ou widget : chaque étape à 360 px, aucun texte hors du cadre ni superposé (mesuré sur les 94 blocs et les 263 bulles du lexique le 23/12/2026).
- Jeu : une partie entière, écran de fin compris.
