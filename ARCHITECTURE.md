# Architecture

Application statique en modules ES, sans backend. Le registre `src/core/registry.js` expose les modules ; `src/games/*` définit leurs paramètres initiaux, leurs identifiants et leurs métadonnées. Le moteur générique pur de `src/core/model.js` additionne les entrées de manches et les ajustements traçables. Les scores de coinche sont saisis manuellement (profil `manual-preview-1`), et aucun calcul de contrat n'est effectué. Le futur moteur de coinche doit être distinct et versionné.

`src/components/views.js` génère les vues, `src/app.js` gère les routes hash, interactions, feuilles modales et événements. Les données utilisateur sont échappées à l'insertion dans le DOM. Les thèmes sont des jetons CSS de base et spécifiques.

`src/core/storage.js` persiste un schéma versionné dans localStorage : ce choix est adapté au premier périmètre, sans dépendance, avec import non destructif et export JSON. En cas de croissance de l'historique, prévoir une migration testée vers IndexedDB. Toutes les actions sauvegardées sont synchrones ; en cas de quota/erreur la vue affiche une alerte. Les identifiants des joueurs et équipes sont stables ; une manche archive sa composition. Les annulations gardent jusqu'à vingt instantanés par partie.

Le minuteur s'appuie sur le temps réel, avec horodatage, état sauvegardé, son local et vibration si supportée. Wake Lock demandé en cas de disponibilité ; un navigateur mobile peut suspendre l'exécution, donc le signal en arrière-plan n'est pas garanti.

Le service worker précache l'app et ses ressources ; toute nouvelle version doit incrémenter CACHE et mettre à jour FILES. Les mises à jour attendent une action utilisateur pour éviter d'interrompre une partie. Les ressources et chemins sont relatifs pour le déploiement GitHub Pages.

Vérifications : `npm test` (moteur, données, import, timer) ; tester les parcours dans un navigateur mobile. Recoleta n'est pas incluse : remplaçant Fraunces OFL.

## Évolution

Ajouter un module dans src/games, son moteur de calcul pur, son profil de règles et ses tests. Brancher uniquement ses vues/jetons dans les composants partagés ; conserver les anciens modules et profils de règles. Ne pas modifier les résultats des parties archivées.
