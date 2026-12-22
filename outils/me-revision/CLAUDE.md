# Révision M.E.

- `outils/me-revision.html` + dossier `outils/me-revision/` — révision M.E. (P2, M. Boucherat) : parcours, fiche en blocs,
  cartes, QCM (annales, variantes d'annales, entraînement), lexique ; catégories à cocher (coude, épaule…). Exception à « CSS/JS en ligne » :
  le contenu est trop gros, il vit dans le dossier (`content.js` lexique, `fiches.js`, `qcm.js`, `schemas.js` schémas SVG,
  `anim.js` schémas animés, `notions.js` mots-clés → lexique pour les notions cliquables, `essentiel.js`, `app.js`, `style.css`).
  Progression : localStorage `me` (synchronisée par `enregistrerModule("me")` depuis le 22/12/2026 ; l'ancienne clé `me-revision` est reprise une fois), maîtrise
  `maitrise:me-revision` ; score des séries et activité via `compte.js`.
  Pas d'image tirée des PDF de la fac (site public) : seulement des schémas redessinés.
