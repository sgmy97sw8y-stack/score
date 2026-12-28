# Score. — Cahier des charges V1

**Version :** 1.1 — 28 décembre 2026  
**Statut :** périmètre et direction artistique validés ; règles détaillées de la coinche à valider avant implémentation définitive.

## 1. Vision et périmètre

Score. est une application de comptage de points multijeux, conçue pour être utilisée au milieu d'une partie, aussi rapidement qu'une feuille de papier, mais avec calcul automatique, corrections et historique. Toute l'interface est en français.

La première version comporte deux entrées à l'accueil :
- **Jeux de société** : compteur universel individuel ou par équipes, paramétrable.
- **Coinche** : deux modes (avec annonces et sans annonces), incluant les quatre couleurs, le tout-atout et le sans-atout.

Le chronomètre et le minuteur constituent des outils transversaux. L'historique est obligatoire. De nouveaux jeux pourront être ajoutés ultérieurement sous forme de modules autonomes.

L'application est une PWA mobile-first : installable sur iPhone/iPad et Android, utilisable sur ordinateur, hors connexion après initialisation, sans compte, sans publicité, sans API payante et sans serveur applicatif. Hébergement cible : GitHub Pages sur un dépôt de l'utilisateur. Aucun élément du fonctionnement publié ne dépend de ChatGPT, d'OpenAI ou de la connexion GitHub–ChatGPT. Le joueur n'a besoin ni d'un compte GitHub ni d'un compte ChatGPT.

## 2. Parcours et navigation

### Accueil
- Logo « score. » en minuscules avec point final, identité de marque « Score. ».
- Grandes cartes horizontales empilées, une par jeu ; pas de grille Bento asymétrique.
- Cartes initiales : Jeux de société (rose, texte orange lisible) et Coinche (jaune mangue, texte vert profond).
- Quand une partie est en cours, proposer de la reprendre en haut de la liste sans masquer la possibilité d'en démarrer une autre.
- Navigation inférieure flottante, arrondie : Jeux, Joueurs, Historique, Réglages.
- Minuteur accessible depuis chaque partie et, si pertinent, depuis les réglages/accueil.
- Le retour arrière et la navigation ne doivent jamais effacer une partie en cours.

### Nouvelle partie
- Choix du jeu puis configuration dans un parcours court, avec valeurs modifiables et bouton de démarrage clairement visible.
- Affichage de l'ordre de jeu, paramètres, joueurs et équipes après création.
- Chaque partie peut être mise de côté pour être reprise ; empêcher tout écrasement involontaire.

### Partie en cours
- Titre, numéro de manche/donne, scores très visibles, ordre des joueurs, action principale « Nouvelle manche » ou « Nouvelle donne » selon le jeu.
- Pour le compteur générique : cartes horizontales de joueurs/équipes avec nom, score et accès rapide à la correction.
- Pour la coinche : deux grandes cartes de scores face à face.
- Saisie regroupée sur un écran ou une feuille remontant du bas, sans étapes superflues.
- Historique de la partie, correction des manches, classement et minuteur toujours accessibles.
- Bouton « Terminer la partie » ; si un objectif a été défini, proposer la fin quand la règle de victoire est atteinte. Égalités gérées explicitement.
- Écran de fin : gagnant(s), scores, retour à l'accueil ou revanche.

## 3. Direction artistique validée

Style **pop rétro contemporain** : typographie expressive, color blocking, composition verticale sobre et pratique, décoration discrète (étoile, dé, cartes, damier), inspirée d'une marque de jeux contemporaine. Aucun marron. Éviter les gradients, les ombres lourdes, les ornements redondants et les libellés sans utilité.

| Jeton design | Couleur | Usage |
|---|---|---|
| Fond général vanille | #FFF9F0 | Accueil, compteur libre, surfaces de base |
| Bleu électrique | #2429D9 | Logo, titres, actions principales, navigation active |
| Orange vitaminé | #FF4D08 | Accents décoratifs, détails graphiques |
| Orange texte | #D93600 | Texte sur surfaces claires si contraste suffisant ; sinon assombrir |
| Rose bubblegum | #FFB3CD | Carte Jeux de société, palette joueur |
| Jaune mangue | #FFBF18 | Carte Coinche à l'accueil, palette joueur ; jamais associé à un texte bleu électrique |
| Bleu poudré | #CBE5EE | Palette joueur, historique |
| Vert pistache | #DCE8AE | Palette joueur et futurs modules |
| Blanc | #FFFFFF | Navigation, champs et surfaces |
| Crème clair | #FFF0D7 | Palette joueur |
| Encre | #202020 | Texte courant |

- **Logo et grands titres : DM Sans Bold**, typographie sans empattement, épaisse et lisible validée par l’utilisateur le 28/12/2026. Abandon de Recoleta/Fraunces comme choix typographique actif.
- **Scores, formulaires, navigation et textes :** DM Sans Regular/Bold, auto-hébergées sous licence SIL OFL.
- Noms de jeux et titres expressifs : catégories en minuscules avec graisse forte, interlettrage resserré et point final ; en-têtes de configuration et de partie adaptés à chaque jeu, avec leur illustration réservée à droite. Les noms personnalisés conservent leur casse. Chiffres sans serif, graisse élevée, chiffres tabulaires si disponibles.
- Logo, nom de l’application et icône cohérents. Icône « s. » sans empattement rose sur fond bleu électrique ; version maskable Android et Apple Touch Icon. Illustrations des jeux en style B pop rétro (dés et cartes pleines inclinées), dans une zone réservée à droite.
- Cartes aux arrondis modérés, environ 16–24 px sur smartphone ; boutons principaux en capsule, zones tactiles confortables (44 px minimum).
- Illustrations simples, originales et uniquement utiles à l'identification ; aucune image ou interface propriétaire copiée. L’accueil reprend le bloc-marque de référence : « score. » en très grand, étoile orange à quatre pointes, signature « À vous de jouer. », bande des six couleurs et damier bleu/rose sur deux rangées. Damier et étoiles plutôt sur accueil, victoire et éléments de marque.
- Navigation accessible, contrastes vérifiés (objectif WCAG AA pour textes et éléments fonctionnels), focus visible, textes qui ne débordent pas, alternatives textuelles, respect de la réduction des animations. Ne pas communiquer l'état uniquement par couleur.
- Interface adaptative : smartphone portrait en priorité, paysage/tablette/ordinateur fonctionnels, marge safe-area sur iOS, clavier numérique adapté à la saisie.

### Thèmes indépendants
- Le compteur générique reprend la palette générale.
- La carte Coinche de l'accueil associe jaune et vert profond ; une fois dans son module, basculer vers le thème cartes.
- Coinche : fond ivoire #FFF5DF, vert forêt #173F32, vert sauge #BCD0AD, doré #D8B45D, touche bordeaux #680B20 pour les enseignes rouges, blanc sur les champs. Deux cartes de score vert forêt/or ; titres DM Sans Bold, boutons et navigation cohérents avec Score.
- Isoler les jetons CSS de chaque thème. Utiliser une palette propre à tout nouveau jeu sans modifier les thèmes validés.

## 4. Joueurs, équipes et ordre de jeu

Fonctionnalités communes, adaptées aux règles du module :
- Ajout des joueurs sans limite artificielle en comptage générique, noms/pseudonymes libres, édition après démarrage.
- Ordre de jeu modifiable par glisser-déposer avec boutons monter/descendre accessibles au clavier et au tactile ; ordre de jeu distinct du classement.
- Identifiant stable pour chaque joueur et équipe : renommer/réordonner conserve scores et historique.
- Mode individuel ou par équipes ; nombre et nom des équipes libres pour le compteur générique, composition configurable.
- Modifier noms des équipes, affectations et ordre pendant la partie sans perdre les manches précédentes.
- En générique, autoriser ajout/retrait en cours de partie ; retrait n'efface pas l'historique, joueur inactif pour les prochaines manches, réactivation explicite possible.
- En cas de changement d'équipe, les scores passés restent attribués à l'équipe d'origine, sauf correction manuelle explicitement confirmée ; enregistrer la composition pour chaque manche si nécessaire. Pour la coinche, conserver deux équipes de deux joueurs et empêcher une configuration invalide.
- Couleur/initiales ou autre repère distinctif ; lisibilité toujours assurée indépendamment de la couleur.

### Répertoire et statistiques des joueurs (ajout validé)
- Onglet Joueurs : créer, renommer, personnaliser la couleur et archiver/réactiver des profils locaux réutilisables. Chaque couleur sélectionnée définit le fond de la page personnelle, la couleur de texte contrastée, les cartes de statistiques et la couleur de la carte de score individuelle ; la couleur d’une équipe reste indépendante.
- Sélectionner un profil existant (identifiant stable) dans la configuration d’une partie ou créer un profil à cet endroit. Les invités restent possibles ; aucun rattachement automatique par homonymie.
- Rattacher explicitement un joueur d’une ancienne partie à un profil depuis la modification de la partie. Conserver les anciens noms inscrits dans les manches.
- Statistiques dérivées des parties terminées : nombre, victoires, défaites, égalités, taux de victoire sur parties classées, parties en cours, résultats récents ; par jeu, distinguer mode individuel et équipe, sens du score, variantes/profil de règles. Moyenne de points par groupe comparable.
- En équipe, résultat collectif de l’équipe finale du joueur. Joueur retiré, partie sans point enregistré ou sans adversaire : non classée, exclue du taux de victoire. Une correction ou suppression historique recalcule les statistiques.
- Profils archivés : ne plus proposer par défaut ; conserver toutes les statistiques. Export/import inclut joueurs et parties sans écraser les identifiants existants. Anciennes sauvegardes sans profils restent lisibles. Un invité n’alimente aucun profil tant qu’il n’est pas associé explicitement.

## 5. Module Jeux de société

### Paramètres
- Nom du jeu/partie, nombre de joueurs, équipes éventuelles, ordre.
- Objectif en points et nombre maximum de manches facultatifs.
- Choix du gagnant : score le plus élevé ou le plus bas.
- L'utilisateur peut terminer manuellement la partie à tout moment. Si un seuil est déclaré, proposer son déclenchement selon une règle explicitement affichée (par défaut seuil atteint par un participant, classement selon le mode de victoire). Ne pas supposer que tous les jeux utilisent les mêmes règles.

### Comptage
- Saisir les points d'une manche en une fois, par joueur ou équipe.
- Accepter positifs, négatifs et zéro. Valider les valeurs numériques finies ; ne jamais interpréter une entrée invalide comme zéro silencieusement. Permettre l'utilisation explicite de zéro et le passage d'un joueur.
- Total = somme des valeurs enregistrées pour le participant + éventuels ajustements identifiables.
- Afficher total, dernière manche, classement actuel, numéro de manche, participants actifs.
- Corriger/supprimer une manche passée et recalculer tous les totaux et classements ; confirmer la suppression.
- Correction directe d'un score total : créer un ajustement daté et réversible, sans effacer le détail des manches.
- Annuler la dernière action significative et rendre possible la correction après archivage.
- Prendre en charge égalités, scores négatifs, grand nombre de joueurs et changements d'ordre sans affecter l'attribution des points.

## 6. Module Coinche

### Paramètres et saisie
- Quatre joueurs, deux équipes de deux ; ordre autour de la table et noms modifiables.
- Choisir une partie avec annonces ou sans annonces, score cible paramétrable (valeur par défaut à valider).
- Saisie de l'équipe preneuse, niveau du contrat, atout (♠, ♥, ♣, ♦, tout-atout, sans-atout), points réalisés et éventuellement points adverses ; annoncer résultat calculé.
- Capot, coinche, surcoinche, belote-rebelote et annonces selon le mode ; champs conditionnels pertinents.
- Vérification des entrées au regard du profil de règles. Prévisualiser les points des deux équipes avant validation.
- Journal des donnes, contrats et résultats ; correction d'une donne avec recalcul, annulation et ajustement manuel traçable.
- Afficher progression vers la victoire et indiquer les donnes en cours/dernières donnes.
- Ne pas appeler un moteur « validé » avant accord explicite de l'utilisateur.

### Règles à valider AVANT de figer le moteur
Créer `games/coinche/RULES.md` et faire confirmer une grille complète :
1. Barèmes de cartes, total de points selon atout classique, tout-atout et sans-atout ; dernier pli.
2. Contrats autorisés, pas d'enchère, capot et éventuels autres contrats spéciaux.
3. Condition exacte de réussite (égalité avec contrat, arrondis, points réels, annonces incluses ou non).
4. Calcul des deux équipes pour contrat réussi ou chuté, y compris répartition des points et valeur du contrat.
5. Belote-rebelote avec/sans annonces et selon les atouts ; annonces, priorité, égalités et attribution.
6. Coinche/surcoinche : multiplicateurs, quelle partie du score multiplie, effet sur annonces et belote.
7. Capot, capot subi, cas particuliers, arrondis et corrections.
8. Seuil de victoire, égalité finale, possibilité de dépasser le seuil et fin de partie.
9. Exemples chiffrés validés pour tous les cas, notamment tout-atout, sans-atout, annonce, sans annonce, réussite, chute, coinche, surcoinche et capot.
Séparer le moteur pur des vues. Versionner le profil de règles dans chaque partie afin que les archives ne changent pas après une modification future. En attendant la validation, un prototype de l'interface est possible, mais aucune formule arbitraire ne doit être publiée comme définitive.

## 7. Chronomètre et minuteur

- Accessible depuis les deux jeux, sans bloquer la saisie des scores ; miniature du temps en cours lorsqu'on revient dans une partie.
- Chronomètre croissant et compte à rebours. Durée libre et préréglages 30 s, 1 min, 3 min, 5 min ; démarrage, pause, reprise et remise à zéro.
- Son d'alarme local et original/simple tonalité, signal visuel et vibrations lorsque supportées ; options indépendantes. Prévoir un test du son et déclenchement audio à la suite d'une action utilisateur.
- Calculer le temps écoulé à partir d'horodatages, non d'un simple compteur d'intervalles ; recalculer au retour au premier plan.
- Enregistrement de l'état du minuteur si pertinent pour une reprise de partie, distinction claire entre en cours, en pause et terminé.
- Limites PWA à indiquer : pas de vibration web standard fiable sur iOS, ni garantie que le son se déclenche lorsque l'application est suspendue ou que l'écran est verrouillé. À la réouverture, afficher l'expiration immédiatement ; proposer de garder l'écran actif si l'API est disponible, avec accord utilisateur.

## 8. Historique et données locales

- Sauvegarde automatique après chaque action validée, reprise d'une partie même après fermeture ou redémarrage normal de l'application.
- Historique obligatoire des parties en cours et terminées, date de début/fin, durée si calculable, module et version des règles, nom, participants/équipes, ordre, paramètres, manches, ajustements, scores, classement et gagnants.
- Recherche par nom/jeu/joueur, filtres (jeu, en cours/terminée), tri du plus récent au plus ancien ; détail, édition/correction, reprise, renommage, suppression individuelle ou complète après confirmation.
- Revanche avec mêmes joueurs/équipes/ordre/paramètres et scores remis à zéro ; nouvelle partie distincte.
- Export/import JSON versionné afin de conserver l'historique et de le transférer d'un appareil à l'autre. Contrôler le schéma, taille, types, version ; rendre compte des erreurs et des doublons avant toute opération irréversible. Ne jamais exécuter du contenu importé ni rendre du HTML non assaini.
- Données stockées sur l'appareil (IndexedDB recommandé), pas de synchronisation ni collecte. Indiquer que supprimer les données du navigateur ou désinstaller l'application selon l'appareil peut effacer les scores ; proposer l'export.
- Partage éventuel d'un résultat sous forme de texte, uniquement à l'initiative de l'utilisateur (non prioritaire V1).

## 9. Architecture, autonomie et publication

### Choix techniques proposés
Application statique HTML/CSS/JavaScript moderne en modules ES, sans backend ni dépendance réseau à l'exécution ; éventuellement outil de développement léger si cela bénéficie aux tests. Les ressources d'exécution nécessaires sont hébergées dans le dépôt. Aucun secret ni clé API ne doit être présent dans le code ou les commits. Aucune dépendance ChatGPT/OpenAI.

Structure indicative (à adapter si besoin, ne pas introduire de complexité inutile) :

```text
score/
├── README.md
├── SPECIFICATIONS.md
├── ARCHITECTURE.md
├── AGENTS.md
├── CHANGELOG.md
├── index.html
├── manifest.webmanifest
├── sw.js
├── assets/
│   ├── fonts/
│   └── icons/
├── src/
│   ├── app.js
│   ├── core/           # modèles, stockage, registre, navigation
│   ├── components/     # joueurs, équipes, timer, formulaires
│   ├── styles/         # base, jetons, thèmes isolés
│   └── games/
│       ├── generic/    # interface, modèle, moteur, validation
│       └── coinche/    # interface, modèle, moteur, RULES.md
└── tests/
```

- Registre central des jeux : ID stable, titre, paramètres, modèle/version, vue, moteur de score, thème et tests spécifiques. L'ajout d'un module ne nécessite pas de réécrire les autres.
- Modèles génériques séparés des données propres à chaque jeu ; stockage versionné et migration non destructive, moteurs purs testables indépendamment.
- Chemins relatifs compatibles avec un projet GitHub Pages dans un sous-répertoire ; navigation fonctionnelle lors du rechargement et hors ligne. Pas de dépendance à des URL absolues de développement.
- Manifeste : nom Score., icônes PNG adaptées (192 px et 512 px), version maskable, couleur du thème, affichage standalone, start_url et scope relatifs ; Apple Touch Icon et métadonnées iOS.
- Service worker : mise en cache des ressources nécessaires au premier chargement complet, vérification hors connexion et traitement propre des nouvelles versions. Mise à jour proposée sans interrompre une partie ; ne pas effacer l'historique lors d'une mise à jour ordinaire.
- Fournir une aide d'installation : iPhone/iPad via Safari, partage/écran d'accueil et ouverture en app web selon version ; Android via navigateur compatible (installation PWA ou ajout à l'accueil). Ce n'est pas une publication App Store/Play Store.
- Publier sur HTTPS GitHub Pages après approbation du prototype et des règles. Dépôt public pour l'hébergement gratuit tel que prévu ; aucune donnée de jeu n'est publiée dans GitHub.
- Ne pas utiliser de nom de domaine payant ni service ou police payants par défaut.
- GitHub doit conserver tout ce qui est nécessaire à la reprise de développement, même si ChatGPT est déconnecté : source, tests, documentation, instructions de déploiement.

## 10. Consignes permanentes de maintenance (à reprendre dans AGENTS.md)

1. Lire SPECIFICATIONS.md, ARCHITECTURE.md, AGENTS.md et les règles du module concerné avant de modifier.
2. Une fois un module validé, ne modifier ni son moteur, ni son ergonomie, ni son thème sans accord explicite du propriétaire. Ne pas coupler les couleurs ou les règles des modules.
3. Une modification de fonctionnalité commune doit être couverte par les tests de tous les modules. Ne jamais réécrire l'application pour une modification mineure.
4. Si un nouveau jeu est demandé, ajouter un module, ses règles, ses tests et son entrée dans le registre ; conserver le comportement des autres.
5. Tester syntaxe, calculs, stockage/migrations, interfaces mobiles, installation et fonctionnement hors ligne ; mettre à jour CHANGELOG et documentation ; éviter les régressions.
6. Enregistrer des commits lisibles, versions identifiables et possibilité de retour en arrière. Préférer une branche de travail ou une PR pour les changements non validés ; ne pas publier avant accord du propriétaire.
7. Préserver les données de l'utilisateur et les scores archivés. Ne conserver ni identifiants privés ni secrets dans GitHub.
8. Documenter les limites réellement observées, les décisions non validées et toute substitution graphique.

## 11. Critères d'acceptation V1

| Domaine | Vérification |
|---|---|
| Accueil | Deux modules accessibles ; historique, réglages, reprise et navigation utilisables au tactile. |
| Configuration | Noms et ordre modifiés sans changement de scores ; équipes fonctionnelles et contraintes spécifiques respectées. |
| Compteur générique | Saisie positive/négative/nulle, correction ancienne manche, ajustement et annulation ; calculs exacts ; classement ascendant/descendant et égalités. |
| Coinche | Tests chiffrés couvrant toutes les variantes validées et les cas limites ; affichage avant validation ; aucune formule non approuvée. |
| Historique | Reprise après actualisation et fermeture ; détail, correction, revanche, suppression confirmée, export/import sans écrasement silencieux. |
| Timer | Pause/reprise, précision au retour au premier plan, fin de compte à rebours visuelle et son lorsque possible, signalement des limites iOS. |
| PWA | Installation iPhone/Android vérifiée lorsque des appareils sont disponibles ; après chargement initial, parcours et sauvegarde hors connexion ; mise à jour sans perte. |
| Visuel | Palette et mise en page validées, aucun marron, titres expressifs, confort et contrastes ; vérifier petits écrans et grands noms. |
| Autonomie | Aucune API externe nécessaire pour jouer ; données locales ; test après publication sans connexion à ChatGPT. |
| Évolutivité | Ajout d'un module de test sans changement aux résultats ni thèmes des modules existants ; tests de régression réussis. |

## 12. Ordre de réalisation

1. Initialiser le dépôt et les documents de référence.
2. Développer une maquette fonctionnelle de l'accueil et des composants communs ; valider le rendu.
3. Développer le compteur générique, la gestion des joueurs/équipes et les premières sauvegardes.
4. Finaliser l'historique, les corrections, l'export/import et le minuteur.
5. Faire valider les règles de coinche à l'aide d'une fiche et d'exemples chiffrés ; implémenter et tester le module.
6. Intégrer manifeste, icônes, service worker et aide à l'installation ; tester les parcours, hors ligne et la compatibilité.
7. Présenter la version fonctionnelle au propriétaire. Après validation, publier sur GitHub Pages, fournir l'URL et le guide d'installation Apple/Android.
8. Maintenir les modules et la documentation à chaque version.

### Décisions restant ouvertes
- Règles et seuil de victoire exacts de la coinche, avec et sans annonces, tout-atout/sans-atout.
- Typographie DM Sans Bold et illustrations pop rétro B validées ; vérifier leur lisibilité sur appareil réel.
- Tests sur appareils iOS/Android réels si disponibles.

Aucune de ces décisions ne bloque la construction du socle et du compteur générique. Les règles de la coinche bloquent uniquement sa validation définitive et la publication d'une V1 complète.
