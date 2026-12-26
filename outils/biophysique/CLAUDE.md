# Biophysique

- **Biophysique** (P2, matière Biophysique ; créé le 09/12/2026 : « les questions qui vont tomber au partiel de 2e année mais le sujet de P1 tombe aussi,
  réviser les 2 d'un coup ») : `outils/biophysique.html` + dossier `outils/biophysique/` : `donnees.js` (`window.BIOPHY` : 7 chapitres, `H.annee` P1 ou P2 par
  chapitre ; 163 QCM `p2-1`…`p2-125` (document P2 de novembre, cours 5 à 7, sans corrigé : réponses établies d'après ses tableaux et le calcul) et
  `p1-1`…`p1-38` (document P1 d'avril, réponses surlignées) ; propositions avec « * » devant = exacte ; note `{ v: à vérifier, c: corrigé }` ;
  `H.redigees` questions à rédiger, `H.tableaux` tableaux à connaître, `H.essentiel`, `H.questions()` pour `outils/banque.js` (`SOURCES`)), `app.js`
  (moteur réduit, mise en page de la physiologie du SN : CSS `viscere/style.css` (présentation commune) + `physio-sn/style.css` + `biophysique/style.css`), onglets Résumé,
  Annales (09/12/2026 : « uniquement la réponse de l'annale sans rajouter de mot [...] mais corrige si c'est faux ») : `H.annales` = les 12 questions à rédiger
  qui ont une réponse dans les documents, réponse du document mot pour mot (tableau `tab` possible), corrigée seulement si fausse avec la note « Corrigé » (`c`) ;
  modes Questions à rédiger, QCM (réponses exactes seules, plus « Corrigé »), Rappel, Sujet (note sur 20 d'après Su / Difficile / À revoir) ; aucun mot-clé ni explication ajoutés),
  QCM (entraînement, Mes erreurs, examen blanc), Cartes (questions à rédiger, lignes des tableaux), Lexique (09/12/2026, « les définitions comme en SN » :
  `lexique.js`, `H.lexique` de 85 termes { id, ch, t, v formes, d, m, s plus simple, a autrement } ; mots soulignés une fois par bloc `[data-lex]` (résumé,
  annales : questions et réponses, corrections, cartes) qui ouvrent la bulle `#defpop` Définition / Plus simple / Autrement / Tout, choix gardé dans `biophysique-aide` ; une forme
  n'appartient qu'à un terme). Chapitre des annales et des cartes : liste déroulante (`choixCh`) ; chapitres du QCM, plusieurs à la fois : puces (`puces`). Choix « P1 et P2 », « P2 » ou « P1 » commun aux
  onglets (localStorage `biophysique-annee`). Progression : localStorage `biophysique` (synchronisée par `enregistrerModule`), maîtrise
  `maitrise:biophysique`. Écarts : « À vérifier » ou « Corrigé » (Gödel, nombres décimaux, mole, poids de la tête, Q68, Q116), jamais en silence.
