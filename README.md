# Score.

Application de comptage de points multijeux, mobile-first, autonome et installable en PWA.

## État
Prototype **0.4.0**, à valider avant publication définitive. Le compteur générique est jouable ; la coinche propose une rotation guidée du donneur, un contrat enregistré avant le jeu et la saisie manuelle des points finaux après le jeu. Aucun calcul de contrat. Une ampoule ouvre le mémo de coinche hors connexion, y compris pendant une saisie. Forêt Mixte propose un décompte final individuel en quatre catégories avec une calculette par case et classement automatique.

## Démarrer en local

```sh
python3 -m http.server 8000
# Ouvrir http://localhost:8000
npm test
```

Aucune compilation ou dépendance npm n’est nécessaire. Le service worker nécessite HTTPS ou localhost. Toutes les ressources nécessaires au jeu sont dans le dépôt. DM Sans Regular/Bold est auto-hébergée sous SIL OFL. Le répertoire des profils et les statistiques individuelles sont locaux.

## Publication après validation

1. Fusionner la branche validée dans `main`.
2. Dans Settings → Pages, sélectionner Deploy from a branch, main, / (root).
3. Attendre le déploiement et ouvrir l’URL GitHub Pages indiquée dans Settings.
4. Safari iOS : Partager → Sur l'écran d'accueil ; Chrome Android : Installer / Ajouter à l'écran d'accueil.
5. Premier chargement connecté requis. Les parties sont locales et peuvent être exportées en JSON.

L'application ne nécessite aucune connexion à GitHub ou ChatGPT après installation. GitHub Pages doit rester activé pour les nouveaux chargements et mises à jour.

## Documentation

- [Cahier des charges](SPECIFICATIONS.md)
- [Architecture](ARCHITECTURE.md)
- [Instructions de maintenance](AGENTS.md)
- [Parcours de coinche : saisie manuelle](src/games/coinche/RULES.md)
- [Versions](CHANGELOG.md)
