# Modules viscéraux (duodénum, estomac)

- Modules viscéraux (P2, Viscéral) — **disposition préférée du propriétaire pour réviser** (ne pas la remplacer par le
  moteur de M.E.) : Parcours (tracé de l'organe avec 4 stations, 4 étapes, l'essentiel en 2 minutes), Fiche en blocs
  (schéma à côté du texte, « J'ai compris »), vues propres à l'organe, Cartes, Quiz. Moteur commun
  `outils/viscere/moteur.js` + `outils/viscere/style.css` ; chaque organe = `outils/<organe>.html` (texte des blocs,
  schémas SVG redessinés) + `outils/<organe>/donnees.js` (`window.<ORGANE>` : chapitres, cartes, quiz, et en option
  lexique et pathologies), puis `window.MODULE = window.<ORGANE>` avant le moteur. Le moteur lit tout dans la page :
  vues `.dview#v-…`, blocs `button.compris[data-b]`, stations `.stn` posées sur `#rt-prog`, catégorie `data-ch`.
  Ajouter un organe : copier `estomac.html`, écrire ses données, l'ajouter à `OUTILS`, à `SOURCES` de `outils/banque.js` et à `MODULES` de `.github/index.js`.
  Les `id` des cartes et des questions ne changent jamais (clés de progression ; `noterReponse(<organe>, id, juste, { ch })`).
  **Mode apprentissage** (onglet Apprendre, `#v-apprendre` > `#ap`, demandé en plus du mode fiche) : séance guidée
  d'environ 10 min, méthodes validées pour qui retient difficilement : question avant de lire, un bloc à la fois (contenu
  repris de la fiche), rappel actif avec niveau de certitude, « Pourquoi ? » avec réponse modèle, erreurs reprises en fin
  de séance, questions d'autres thèmes mélangées, cartes À revoir / Difficile / Facile en révisions espacées (1, 2, 4, 8,
  16, 32 jours). Données : chaque question porte `b` (bloc de la fiche) ; `pourquoi: { <bloc>: [question, réponse] }`.
  Durée au choix (2, 10, 30 min, 1 h, `FORMATS` dans moteur.js), toujours en rythme pomodoro : travail chronométré
  puis pause (2 min + 30 s, 10 + 2, 25 + 5, 2 × (25 + 5)) ; la pause arrive à la fin de l'étape en cours ; contenu dosé selon la durée.
  Formats variés (pour qui révise peu souvent, contre la monotonie) : QCM, vrai ou faux, remise dans l'ordre, associations,
  schéma à légender (on touche la structure, légendes masquées) ; données `exercices: { ordres, paires, legendes }` par bloc
  (cibles : [nom, x, y, rayon] dans le viewBox du premier schéma du bloc). Retour après 3 jours ou plus : remise à niveau de
  5 min (une erreur fait repasser le bloc « à réapprendre »), cartes les plus en retard d'abord et plafonnées. Bilan : maîtrise
  avant/après (ou blocs retenus après une remise), rappel .ics pour l'agenda ; pas de série de bonnes réponses (mode sobre).
  Séances d'examen (profil : révise la veille ou le matin même) : « Veille » 45 min (diagnostic express d'une question par bloc,
  puis seulement les blocs manqués, mini examen blanc, conseil de dormir), « Matin » 15 min (échauffement sur les points faibles,
  antisèche à lire), « Examen blanc » (5 propositions énoncé → réponse, plusieurs justes, comme au
  CC), « Points faibles » (catégories < 70 % dans `Compte.maitrise`). Lien direct `?seance=veille|matin|examen#apprendre`
  (modules marqués `apprendre: true` dans outils.js ; l'accueil n'affiche plus d'encadré, c'est le calendrier).
  Progression : `S.ap = { appris, c, duree, derniere, faibles }` ; tout l'état du module (clé = id, champ t) est synchronisé avec
  le compte : `enregistrerModule()` de compte.js → `users/{uid}.modules.<id>`, fusion « le plus récent gagne » dans synchroniser()
  (règles : champ `modules`). La maîtrise est publiée dans localStorage `maitrise:<id>` pour l'accueil et les lignes d'outils. Ton sobre, pas de « Bravo ».
  - `duodenum` : Parcours, Fiche (10 blocs), Digestion et Clinique (compléments hors cours, lexique, carte de l'abdomen ; Digestion ouvre sur le **trajet animé** `#trajet`, `duodenum/trajet.js` (10/12/2026) : schéma simplifié du tube digestif vu de face, choix Glucides / Lipides / Protéines / Fibres, bille qui avance et se fragmente, organes allumés, explication de chaque étape reprise des frises de la page, lecture automatique, stations touchables ; sections de Digestion aussi dans le menu de gauche : 3e élément de `onglets` = sous-onglets ; sous le trajet, **Planches** `#planches` (11/12/2026, « ajouter des schémas de livre d'anatomie ») : illustrations Servier Medical Art (CC BY 4.0, smart.servier.com) dans `duodenum/img/` (appareil digestif, villosités), numéros vérifiés sur l'image agrandie, légendes en liste ; **visibles par l'admin seulement** (`hidden data-admin`, montrées si `Compte.estAdmin()`) jusqu'à validation : retirer `hidden data-admin` pour les ouvrir à tous),
    Cartes, Quiz ; catégories mobilite, physiologie, alimentation, fructose, digestion, clinique.
  - `estomac` (TD pratique) : Parcours, Fiche (7 blocs), Techniques (7 fiches techniques), Cartes, Quiz ; catégories
    mobilite, indications, reperage, tests, ligaments, techniques.
  Écarts entre les notes de cours et les manuels (activation des protéases, stéatose, ananas, néoglucogenèse) : signalés
  en « À vérifier », jamais corrigés en silence ; la version du cours reste celle qu'on fait apprendre pour l'examen.

## Présentation commune des modules (25/12/2026 : « améliore mon site et rends-le pro »)
`viscere/style.css` porte la présentation partagée par tous les modules (sauf M.E., T.O.G. et crânien, qui ont leur propre feuille au même dessin) : une retouche ici change
toutes les pages, à regarder sur chacune. Ordre des feuilles d'une page : `../style.css`, `viscere/style.css`, puis celle du module (styles propres seulement).
- En-tête de vue `.fhead` (titre, ligne d'état en gris), contrôle segmenté `.seg` (`.plein` = toute la largeur), sélecteur `.choix-w > select.choix-l`, interrupteur `label.inter`, filtres `.filtres`, texte d'aide `.aide`.
- **Rien de long d'un seul tenant** : résumé, annales et cas, lexique en accordéons (`details.acc-i[data-acc]` dans `.acc`, fonction `accordeon` de chaque app.js, état `ouverts` gardé le temps
  de la visite, `barreAcc` = « Tout déplier ») ; un lien vers une question ou un terme (`#cas/<id>`, `#annales/<id>`, `#lexique/<id>`) ouvre son volet.
- Fiches : sommaire puis **un bloc à la fois**, `viscere/lecture.js` (`creerLecture`, mode d'emploi en tête du fichier) pour l'hématologie, la physiologie du SN et l'anatomie du SNC de P1 ;
  les quatre modules plus récents gardent la même vue dans leur app.js. Bloc = `corpsBloc(b)` de l'app.js, widgets relancés par `montre(b)`.
- Réglages des QCM, de l'examen blanc et des cartes : `.panneaux > .panneau` (`.reglage`, `details.choix` pour plusieurs chapitres, `.k-stats`, `.panneau-pied`).
- Fin de série : questions à reprendre `details.corrige`, corrigé déplié d'un toucher. Réponse écartée `.opt.terne` : texte `--muted`, jamais d'opacité.
- Barre latérale : marque du site (`installerMarque` de compte.js), plan des fiches `.mt-plan`, « Maîtrise du module » `.mt-prog` dans tous les onglets.
