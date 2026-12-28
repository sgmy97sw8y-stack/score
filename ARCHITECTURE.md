# Architecture

Application statique en modules ES, sans backend. Le registre `src/core/registry.js` expose les modules ; `src/games/*` définit leurs paramètres initiaux, leurs identifiants et leurs métadonnées. Le moteur générique pur de `src/core/model.js` additionne les entrées de manches et les ajustements traçables. Les scores de coinche sont saisis manuellement (profil `manual-preview-1`), sans calcul de contrat, conformément à la décision de l’utilisateur. Le module `src/games/coinche/flow.js` organise les donnes et `src/games/coinche/views.js` les formulaires. La présence de `settings.firstDealerId` distingue le parcours guidé des anciennes parties ; `pendingDonne` stocke le contrat validé avant la saisie des scores. Chaque donne mémorise le donneur ; les passes enregistrent deux zéros et ne classent pas une partie à elles seules. L'annulation utilise les instantanés existants. `src/games/coinche/memo.js` contient le mémo statique, mis en cache et affiché dans un dialogue indépendant, sans modifier la feuille de saisie ni l’état de partie.

`src/components/views.js` génère les vues, `src/app.js` gère les routes hash, interactions, feuilles modales et événements. Les données utilisateur sont échappées à l'insertion dans le DOM. Les thèmes sont des jetons CSS de base et spécifiques.

`src/core/storage.js` persiste un schéma versionné dans localStorage : ce choix est adapté au premier périmètre, sans dépendance, avec import non destructif et export JSON. En cas de croissance de l'historique, prévoir une migration testée vers IndexedDB. Toutes les actions sauvegardées sont synchrones ; en cas de quota/erreur la vue affiche une alerte. Les identifiants des joueurs et équipes sont stables ; une manche archive sa composition. Les annulations gardent jusqu'à vingt instantanés par partie.

Le minuteur s'appuie sur le temps réel, avec horodatage, état sauvegardé, son local et vibration si supportée. Wake Lock demandé en cas de disponibilité ; un navigateur mobile peut suspendre l'exécution, donc le signal en arrière-plan n'est pas garanti.

Le service worker précache l'app et ses ressources ; toute nouvelle version doit incrémenter CACHE et mettre à jour FILES. Les mises à jour attendent une action utilisateur pour éviter d'interrompre une partie. Les ressources et chemins sont relatifs pour le déploiement GitHub Pages.

Vérifications : `npm test` (moteur, données, import, timer) ; tester les parcours dans un navigateur mobile. DM Sans Regular/Bold est auto-hébergée sous SIL OFL.

## Évolution

Version de référence 0.4.0 validée et archivée sur `stable-v0.4.0`. Les ajouts futurs se font sur une branche dédiée et ne sont déployés qu’après accord de l’utilisateur. La branche publique `prototype-v0.1` et son URL restent inchangées. Les tests de non-régression des jeux existants sont obligatoires.

Ajouter un module dans src/games, son moteur de calcul pur, son profil de règles et ses tests. Brancher uniquement ses vues/jetons dans les composants partagés ; conserver les anciens modules et profils de règles. Ne pas modifier les résultats des parties archivées.

## Profils joueurs (0.2)

Les profils sont stockés sous profiles dans le schéma local v1 ; les sauvegardes existantes sans cette propriété sont migrées vers une liste vide. Le profilId optionnel des participants relie le répertoire aux parties, sans modifier la clé de score. Les profils peuvent être archivés, pas supprimés, pour préserver les liens. src/core/profiles.js dérive les résultats à partir de ranking et des parties sauvegardées ; pas de compteur cumulatif indépendant. Une partie d’équipe compte le résultat collectif de l’équipe finale. Les parties non classées et les parties en cours n’entrent pas dans le taux de victoire. Les statistiques de points sont regroupées par jeu, mode, sens du score et version de règles. La sélection des profils et le rattachement historique sont explicites, jamais par simple correspondance de nom.

## Forêt Mixte (0.4)

Le module `src/games/forest/index.js` définit quatre catégories, valide des sous-totaux entiers non négatifs et enregistre un seul décompte final (profil `forest-final-1`), via recordRound. Le classement et les statistiques exploitent les totaux communs. Les corrections remplacent cette entrée ; l’instantané d’annulation couvre également la clôture. Les vues dédiées sont dans `src/games/forest/views.js` ; la calculette pure ajoute ou soustrait des valeurs sans eval et ne modifie la case qu’après validation. Les données existantes ne sont pas migrées ni recalculées.
