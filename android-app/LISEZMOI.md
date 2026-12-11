# Appli Android EOPour les nuls

Coque Capacitor : l'appli affiche le site en ligne (https://eopourlesnuls.web.app) et ajoute les notifications Firebase Cloud Messaging.
Le site se met à jour sans republier l'appli ; l'APK ne change que si ce dossier change.

Fichier à fournir une fois : `google-services.json` (Firebase ▸ Paramètres du projet ▸ Vos applications ▸ Android, nom de package `app.eopourlesnuls`).
Construction : GitHub ▸ Actions ▸ « Appli Android » ▸ Run workflow. Le fichier APK est publié dans la version « apk » du dépôt.
