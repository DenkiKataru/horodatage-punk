# Horodatage & Punk Records : contexte du projet

Application personnelle, développée par un auteur indépendant (non développeur de métier). Elle reprend le code de Cerflak (dépôt `DenkiKataru/cerflak`, laissé intact) mais n'est **plus un traitement de texte** : deux onglets seulement.

- **Horodatage** : choisir un fichier, l'horodater sur la blockchain Bitcoin (OpenTimestamps), le recevoir par mail avec son fichier `.ots`, puis recevoir la confirmation d'ancrage quelques heures plus tard.
- **Punk Records** : fichiers PDF / sons / vidéos de Kura, avec mots-clés, recherche par rimes et (à venir) le titre de l'œuvre d'où vient l'extrait.

## Règles de collaboration

- Réponds en français, avec des explications simples. Pas de jargon sans explication.
- Ne me demande jamais de copier-coller du code : modifie les fichiers toi-même.
- Avant de coder un module, propose un plan court et attends mon accord.
- Travaille par petites étapes, une fonctionnalité à la fois, et fais un commit Git après chaque étape qui marche.
- Écris des tests pour la logique pure. Dis-moi clairement ce que seul un test sur mon téléphone ou mon Mac peut vérifier.
- Demande-moi confirmation avant : tout déploiement sur le VPS ou Kura, toute suppression de fichiers, toute commande touchant aux secrets.
- Aucun secret dans le dépôt (clés API, mots de passe, jeton, adresse mail personnelle). Le dépôt est public.
- Sois honnête : si une idée est risquée ou mal pensée, dis-le au lieu de t'exécuter.

## Décisions prises

- **PWA** (HTML/JS) hébergée sur GitHub Pages, pas de Capacitor. Cibles : Honor Magic 7 (Android) et Mac.
- **Pas de verrouillage par empreinte / Touch ID** : abandonné. Le test WebAuthn/PRF a échoué sur le Magic 7, et l'empreinte n'aurait été qu'une barrière de plus devant le mot de passe. Le vrai secret est le **jeton** (64 caractères) ; le mot de passe local le protège sur l'appareil, rempli par Bitwarden. Ne pas réintroduire sans me le demander.
- **Fichiers non chiffrés** avant l'envoi par mail.
- Une seule métadonnée en plus des mots-clés dans Punk Records : **le titre de l'œuvre** d'où est issu l'extrait.
- L'horodatage prouve l'**antériorité** d'un fichier (il existait à cette date), pas la paternité : l'écrire ainsi dans l'appli, ne rien promettre de plus.
- Même mot de passe, même clé et même jeton que Cerflak : mêmes noms de stockage local (`scriptum-wrapped-key`, `cerflak-api-token-enc`), car les deux appli sont sur le même site GitHub Pages.

## Infrastructure

- Chemin : navigateur → VPS OVH (HTTPS, `https://scriptum-api.lesplumeslestees.fr`) → relais interne → Kura (serveur Node, port 3002). Le passage par le VPS est obligatoire (contenu mixte HTTPS/HTTP).
- Serveur du VPS : `/home/debian/scriptum/` (`server.js`, `stamp-core.js`, `scriptum-stamp.js`, `confirm-stamps.js`), qui sert aussi Cerflak. Envoi des mails via Brevo. Les `.ots` en attente sont dans `pending-stamps.json`, relus par `confirm-stamps.js` pour envoyer la confirmation Bitcoin.
- Routes existantes : `/stamp` (Cerflak, ne pas casser), `/save`, `/export`, `/list`, `/file`, `/media-list`, `/media-file`, `/media-keywords`.
- Prévu : nouvelle route `/stamp-file` (fichier quelconque, stockage sur disque des fichiers en attente, adresse de destination fixée côté serveur, limite de taille), puis durcissement (en-tête seulement si possible, blocage après échecs, origine limitée).
- Attention au cache du service worker : après chaque déploiement, incrémenter `APP_VERSION` (index.html) **et** `CACHE_NAME` (sw.js) ; `tests/version.test.js` vérifie qu'ils concordent. Le bouton ↻ force la mise à jour.

## Feuille de route

1. Coquille à deux onglets, nouveau design clair, mot de passe et jeton repris de Cerflak, Punk Records repris : **faite (v1)**.
2. Onglet Horodatage + route serveur `/stamp-file` (déploiement sur confirmation).
3. Durcissement du serveur.
4. Punk Records : titre de l'œuvre, mots-clés plus soignés (modification du serveur Kura sur confirmation).

## Tests

`node --test tests/*.test.js`
