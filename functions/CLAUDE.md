# Notifications et annonces

- **Notification de fin de cours** (demande du 08/12/2026 : « une option [...] dans les réglages [...] recevoir une notif 10 mins avant la fin du cours
  [...] sur pc portable iphone android », texte « Il reste 10 min » ; puis « toutes les 10 mins 30 mins avant » : 30, 20 et 10 min avant la fin,
  `RAPPELS` de notifications.js, même `tag` par cours donc chaque notification remplace la précédente) : Réglages ▸ Notifications ▸ « Fin de cours » (réglage de l'appareil `notifFin`,
  interrupteur `#notif-fin`, « Voir un aperçu » = `essaiNotif` ; avancement et message d'échec en français gardés sous l'interrupteur, `#notif-etat`,
  chaque étape limitée dans le temps par `avecDelai`, messages de `messageNotif`). Web Push : compte.js `notifFinPossible` (ok, ios = à installer d'abord sur
  l'écran d'accueil, iOS 16.4+, refuse, non), `activerNotifFin(permission demandée au clic)`, `desactiverNotifFin`, `majNotifFin` (une fois par
  onglet et après un changement de calendrier) ; `notifs/{empreinte de l'adresse}` = `{ uid, cal, abo: { endpoint, p256dh, auth }, le }`, effacé à
  la déconnexion et avec le compte ; clé publique `site/vapid`. sw.js : `push` (notification, icône `icones/icone-192.png`, badge Android
  `icones/badge-96.png`) et `notificationclick`. **Calcul des rappels** : `functions/rappels.js` (22/12/2026, testé par `tests/rappels.test.mjs`) ; vacances et jours fériés d'HyperPlanning (8 h à 20 h) : aucun rappel.
  **Envoi depuis l'offre Blaze** (09/12/2026, « je peux passer à blaze ») : fonction planifiée
  `finDeCours` de `functions/index.js` (Cloud Functions 2e génération, europe-west1, chaque minute : file `envois` de l'admin et annonces en attente (`annonces()`), puis de 5 h à 21 h
  du lundi au samedi, heure de Paris) : envoie les rappels dus (fin − 30, 20, 10 min ; `instantParis` pour l'heure d'été), un message par appareil et par minute ; abonnements
  et calendriers gardés 5 min en mémoire puis relus avant un envoi (quota gratuit de lectures) ; `prive/envois` = `{ dernier, vu }` ; clés
  VAPID créées si besoin. Publiée par `.github/workflows/fonctions.yml` (push sur main qui touche `functions/`, ou « Run workflow » ; rôle
  « Éditeur » **et « Utilisateur du compte de service » (`iam.serviceAccounts.ActAs` sur `eopourlesnuls@appspot.gserviceaccount.com`)** nécessaires au compte de service `github-mise-en-ligne` pour créer une nouvelle fonction (échec constaté depuis le 09/12/2026, encore au 22/12 : fonctions du dépôt jamais publiées par ce workflow tant que ce rôle manque) ; `--force` = nettoyage automatique des images) ou depuis Cloud Shell :
  `cd ~/eo-deploy && git pull && npm install --prefix functions && firebase deploy --only functions --force --project eopourlesnuls`.
  `functions/` = seule exception à « pas de npm, pas de serveur » (dépendances : firebase-admin, firebase-functions, web-push), jamais publiée
  avec le site (ignorée par firebase.json). Secours : `.github/workflows/notifications.yml` (GitHub Actions, toutes les 10 min de 5 h à 21 h,
  lundi au samedi, **seulement depuis main**) lance `.github/notifications.js` (ne fait rien si `prive/envois.vu` a moins de 15 min, donc tant que la fonction tourne) avec le secret `FIREBASE_SERVICE_ACCOUNT` (rôle Firestore
  nécessaire : « Utilisateur Cloud Datastore ») : chaque passage attend l'heure exacte (fin − 30, 20, 10 min) des cours, TD et « autre » non annulés des
  40 minutes suivantes, un message par appareil, abonnements expirés retirés ; `prive/envois.dernier` évite les doublons ; clés VAPID dans
  `prive/vapid` (illisible par le site), créées par `--cles` (aussi à chaque mise en ligne). Essai : onglet Actions ▸ « Run workflow » avec un
  identifiant de compte. Mention dans À propos ▸ Données. Sur ordinateur, le navigateur doit être ouvert (même sans onglet du site).
- **Envoi d'annonces et de notifications refondu le 14/12/2026** (demande : « envoyer des images etc », puis aperçu, destinataires, programmation, modèles, « juste pop-up ou aussi l'accueil ») :
  Admin ▸ Site ▸ Annonces (`formAnnonce`, aussi appelé par la fiche d'une personne ▸ Notifier : `formNotif` = même formulaire, destinataire fixé, sans bandeau) :
  titre, message, **image** (réduite à 1024 px, `medias/{id}` ; la fonction publique `imageNotif` la sert en https pour les notifications), **lien** (page du site, outil ou https externe + texte du bouton),
  **affichage** au choix (notification / pop-up / bandeau de l'accueil), **destinataires** (tout le monde, un calendrier, des personnes cochées), **programmation** (date future), **modèles** (`site/modelesNotif`, admin seul, **règle à republier**), **aperçu** en direct, suivi de la remise après l'envoi (`resultatAnnonce`).
  `site/annonces.liste.<id>` gagne `popup`, `accueil` (false = pas de fenêtre / pas de bandeau), `image`, `url`, `bouton`, `pour` (`{ uids }` ou `{ cal }`), `le` future = programmée (compte.js : `annonceVisible(a, zone)`, `publierAnnonce`, `imagePourAnnonce`, `envoyerAnnonceMaintenant`, modèles ;
  `ecouterAnnonces` programme un rendez-vous à l'heure de la prochaine annonce). Style (14/12/2026 : « un truc moderne ») : carte sans liseré latéral, icône carrée en dégradé, fenêtre en verre dépoli (`backdrop-filter`, opaque si `prefers-reduced-transparency`). Envoi : fonction `traiterAnnonce` de `functions/index.js` (minuterie chaque minute, ou `envoyerAnnonce` appelée par le bouton ; transaction, pas de doublon ; image FCM `imageUrl`, Web Push `image` + action `bouton`, clic vers `url` : sw.js) ;
  image recadrée au centre en 2:1 (1024 × 512, `imagePourAnnonce`) et affichée en bandeau pleine largeur au-dessus du texte (`.annonce-hero`, classe `avec-img`) dans le pop-up, le bandeau et l'aperçu ; le workflow GitHub de secours n'envoie plus que les annonces simples. L'ancien jeton GitHub n'est plus demandé dans le formulaire. **Fonctions et règles à republier** (push sur main touchant `functions/`).
- **Annonces** (demande du 09/12/2026 : « des broadcast qui envoient une petite notif et publient ») : Admin ▸ Site ▸ Annonces (`formAnnonce`) : titre
  (≤ 60), message (≤ 300), « Envoyer une notification ». Admin ▸ Site ▸ Historique des annonces (`historiqueAnnonces`, demande du 09/12/2026 : « voir
  l'historique et supprimer les notif ») : date, « Sur l'accueil », état de l'envoi, Supprimer, Tout supprimer (`retirerAnnonce(id | null)`) ; une
  notification déjà reçue est fermée sur l'appareil à sa prochaine ouverture du site (`retirerNotifsSupprimees`, tag `annonce-<id>`).
  `site/annonces` = `{ liste: { <id>: { titre, texte, le (ms), notif, envoi?: { le, nb } } }, majLe }` (50 dernières ; lu par les membres, écrit par l'admin ; `envoi` écrit par le compte
  de service). Accueil : la plus récente des 30 derniers jours en bandeau au-dessus du calendrier (`bandeauAnnonce`, `.annonce-site`), fermée = localStorage
  `annonces-vues`. En direct (09/12/2026 : « sans refresh [...] même sur un module, disparaît en 10 s mais reste sur l'accueil ») : `ecouterAnnonces`
  (onSnapshot de `site/annonces` sur toute page, après la connexion) → fenêtre `.annonce-pop` en haut de l'écran (`fenetreAnnonce`, 10 s, barre de temps,
  pause sous le doigt), une fois par appareil (localStorage `annonces-pop`), annonces des dernières 24 h seulement ; événement `annonces` → bandeau de
  l'accueil remplacé sans recharger ; `momentAnnonce` (« Il y a 5 min »). compte.js : `annoncesLocales`, `chargerAnnonces`, `publierAnnonce`, `retirerAnnonce`, `jetonGithub`, `definirJetonGithub`,
  `envoyerAnnoncesMaintenant` (API GitHub `workflow_dispatch` de `.github/workflows/annonces.yml` sur main, jeton GitHub à grain fin « Actions :
  lecture et écriture » gardé sur l'appareil de l'admin, localStorage `jeton-github`, jamais dans Firestore). Sans jeton : envoi par la fonction `finDeCours`
  (`annonces()`, chaque minute, appareils avec `ann !== false`), à défaut par le workflow des notifications (`envoyerAnnonces` de `.github/notifications.js`, `--annonces`).
  Réglages ▸ Notifications ▸ « Annonces » (réglage `notifAnn`, null = comme la fin de cours) ; `notifs/{id}` porte `fin` et `ann` (absents = les deux) ;
  `desactiverNotif({ fin|ann: false })` garde l'abonnement si l'autre option reste active.
  Abonnement refusé (404 ou 410) : la fonction efface `notifs/{id}` ; `majNotifFin` (à chaque ouverture du site) voit le document absent, supprime l'abonnement mort du navigateur et en crée un neuf. Raison du refus lue par l'admin : `envois/{id}.erreurs`. Durée de garde chez le service de notifications (TTL) : 4 semaines pour les messages de l'admin, 7 jours pour les annonces, 10 min pour les rappels de cours (inutiles en retard) : un appareil éteint ou hors ligne les reçoit à son retour, sans ouvrir le site.
- **Notification à une personne** (demande du 09/12/2026) : fiche d'une personne ▸ « Envoyer une notification » (`formNotif` : titre ≤ 60, message
  ≤ 180, nombre d'appareils abonnés `C.appareilsNotif`) → `C.envoyerNotifMembre` écrit `envois/{id}` = `{ uid, titre, corps, fait: false, le }`
  (règle : admin seul), remis en moins d'une minute par `fileAdmin` de la fonction `finDeCours` (tous les appareils abonnés de la personne,
  quelle que soit l'option choisie) qui complète `{ fait, envoyes, appareils, envoyeLe }` ; suivi en direct par `C.suivreEnvoi`.
