# Révision M.E.

- `outils/me-revision.html` + dossier `outils/me-revision/` — révision M.E. (P2, M. Boucherat) : parcours, fiche en blocs,
  cartes, QCM (annales, variantes d'annales, entraînement), lexique ; catégories à cocher (coude, épaule…). Exception à « CSS/JS en ligne » :
  le contenu est trop gros, il vit dans le dossier (`content.js` lexique, `fiches.js`, `qcm.js`, `schemas.js` schémas SVG,
  `anim.js` schémas animés, `notions.js` mots-clés → lexique pour les notions cliquables, `essentiel.js`, `app.js`, `style.css`).
  Progression : localStorage `me` (synchronisée par `enregistrerModule("me")` depuis le 22/12/2026 ; l'ancienne clé `me-revision` est reprise une fois), maîtrise
  `maitrise:me-revision` ; score des séries et activité via `compte.js`.
  Pas d'image tirée des PDF de la fac (site public) : seulement des schémas redessinés.
- Présentation (25/12/2026, alignée sur les autres modules) : `style.css` propre, sans `viscere/style.css`, mais au même dessin : barre latérale avec la marque, en-tête `.fhead` dans chaque onglet
  (titre de la page constant « Révision M.E. », `document.title` par onglet), catégories en tuiles `.cats > .cat`, étapes du parcours `.sched`, sommaire de la fiche `.somm` (colonne fixe dès 1180 px),
  chiffres `.mst`. Notions cliquables : `<span role="button" tabindex="0" class="nt|tl">`, Entrée et Espace compris. Schémas : `cadrer()` élargit le cadre d'un dessin dont une étiquette dépasse
  (mesuré sur les 24 schémas à 360 et 1440 px ; à refaire après toute retouche).
