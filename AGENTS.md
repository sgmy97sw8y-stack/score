# Instructions permanentes

Lire SPECIFICATIONS.md, ARCHITECTURE.md, CHANGELOG.md et les règles du module concerné avant toute modification.
- Respecter la DA pop rétro et les thèmes validés. DM Sans Bold pour les grands titres, illustrations pop rétro B. Conserver le jaune mais ne jamais l’associer au bleu électrique en texte.
- **Référence validée par l’utilisateur le 28/12/2026 : Score. 0.4.0**. La branche de sauvegarde `stable-v0.4.0` pointe sur le commit `d4322d0ffcb33c8644080d44138ccca608e25b14` et doit rester intacte.
- Les trois modules déjà validés (Jeux de société, Coinche, Forêt Mixte), leur moteur, leurs interfaces, la DA, les profils, les statistiques, l’historique, le minuteur et les données locales sont stables : ne pas les modifier sans demande et accord explicites. Une correction indispensable doit être expliquée et validée avant publication.
- L'ajout d'un jeu est un nouveau module ; ne pas réécrire les autres. Préserver les profils de règles et les données archivées.
- Coinche : décision validée par l’utilisateur, saisie des points finaux et addition uniquement. Contrat, atout, coinche/surcoinche, belote et annonces sont informatifs : aucun barème automatique. Ne pas changer ce choix sans accord explicite.
- L'application reste autonome, sans services ChatGPT, API payantes, compte utilisateur ou ressources distantes indispensables.
- Tester avec npm test, puis parcours mobile, hors connexion et migrations de données. Mettre à jour service worker et CHANGELOG.
- Pour ajouter un jeu, partir de la dernière version validée, travailler dans une branche dédiée, créer son module et ses tests. N’adapter les fichiers communs que pour enregistrer/afficher le nouveau module et garantir la compatibilité des sauvegardes. Tous les tests existants doivent rester valides. Présenter le changement à l’utilisateur et attendre son accord avant déploiement. Après accord, publier sur la branche GitHub Pages `prototype-v0.1`, incrémenter la version et le cache, archiver la version validée sur une nouvelle branche stable. Ne jamais modifier les branches stables ni changer l’adresse publique ou la configuration Pages sans accord.
- Ne pas commiter de données personnelles, parties réelles, secrets ou clés.
- Documenter précisément les limites et choix techniques.
