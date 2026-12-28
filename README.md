# Score.

Application de comptage de points multijeux, mobile-first, autonome et installable en PWA.

## État
**Version 0.4.0 validée par l’utilisateur le 28/12/2026.** Copie de référence : `stable-v0.4.0`. L’application reste disponible à [son adresse habituelle](https://sgmy97sw8y-stack.github.io/score/). Le compteur générique est jouable ; la coinche propose une rotation guidée du donneur, un contrat enregistré avant le jeu et la saisie manuelle des points finaux après le jeu. Aucun calcul de contrat. Une ampoule ouvre le mémo de coinche hors connexion, y compris pendant une saisie. Forêt Mixte propose un décompte final individuel en quatre catégories avec une calculette par case et classement automatique.

## Démarrer en local

```sh
python3 -m http.server 8000
# Ouvrir http://localhost:8000
npm test
```

Aucune compilation ou dépendance npm n’est nécessaire. Le service worker nécessite HTTPS ou localhost. Toutes les ressources nécessaires au jeu sont dans le dépôt. DM Sans Regular/Bold est auto-hébergée sous SIL OFL. Le répertoire des profils et les statistiques individuelles sont locaux.

## Maintenance et ajout de jeux

1. Créer une branche de développement depuis la dernière version validée.
2. Ajouter un module isolé dans `src/games/`, avec ses règles, son thème visuel et ses tests. Ne pas modifier les jeux validés ni les anciennes sauvegardes.
3. Vérifier tous les tests et la compatibilité des données, puis faire valider les changements par l’utilisateur.
4. Après validation, mettre à jour la version et le service worker, publier sur `prototype-v0.1` (branche GitHub Pages actuelle), puis créer une nouvelle branche stable de sauvegarde. Ne pas modifier les références stables. Ne pas changer GitHub Pages ni l’URL publique sans accord.
5. Les mises à jour sont proposées dans l’application ; une sauvegarde JSON est recommandée avant des évolutions importantes.

L'application ne nécessite aucune connexion à GitHub ou ChatGPT après installation. GitHub Pages doit rester activé pour les nouveaux chargements et mises à jour.

## Installation et sauvegardes

- Safari iOS : Partager → Sur l'écran d'accueil ; Chrome Android : Installer / Ajouter à l'écran d'accueil.
- Premier chargement connecté requis. Les joueurs, les statistiques et les parties sont stockés sur l'appareil, non sur GitHub. Exporter le JSON dans Réglages pour les conserver si le téléphone est changé, si l’application est désinstallée ou si ses données sont effacées.

## Documentation

- [Cahier des charges](SPECIFICATIONS.md)
- [Architecture](ARCHITECTURE.md)
- [Instructions de maintenance](AGENTS.md)
- [Parcours de coinche : saisie manuelle](src/games/coinche/RULES.md)
- [Versions](CHANGELOG.md)
