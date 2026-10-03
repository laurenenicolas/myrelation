# Plan : être premier sur « test de couple en ligne »

Objectif de Laurène (3 octobre 2026) : première position Google France sur « test de couple en ligne » et « test couple en ligne ».

## Où on en est

- La page cible existe déjà : `/test` (titre « Test de couple en ligne à faire à deux (15 min) », h1 avec la requête, 1 350 mots servis, FAQ, données structurées, fil d'Ariane). C'est la bonne page : on ne crée pas de doublon.
- Le site a 3 semaines d'indexation. Au 27 septembre : 8 pages dans l'index, 47 en attente, 15 impressions sur 28 jours. Google ne nous classe sur rien d'autre que la marque pour l'instant.
- Qui est devant : des pages de grands médias (quiz Psychologies, Marie Claire, aufeminin, Cosmopolitan), BetterHelp (page française « couple quiz »), marriage.com (page française « 10 meilleurs tests »), des applis mobiles. Leur force : des domaines anciens avec des milliers de liens. Leur faiblesse : des quiz de 10 questions sans résultat sérieux, des pages conçues pour la pub, souvent sans « à deux » ni « gratuit » ni résultat détaillé.
- Ce qu'on a qu'ils n'ont pas : un vrai test, gratuit, sans inscription, 7 dimensions, 24 portraits, une méthode publiée, une section recherche. Google récompense ça seulement s'il le voit (contenu, données structurées, liens, signaux d'usage).

Être premier n'est pas garanti : ça dépend de concurrents qu'on ne contrôle pas. Ce qu'on contrôle, c'est de faire de `/test` la meilleure réponse à cette recherche, puis d'obtenir des liens. Délai réaliste : top 10 en 3 à 4 mois, top 3 en 6 à 9 mois si les liens suivent.

## Phase 1 (cette semaine) : la page parfaite

Ce que je fais (code) :
1. **Titre et h1** : « Test de couple en ligne gratuit, à faire à deux ou seul·e (15 min) ». La requête exacte en tête, « gratuit » parce que 40 % des recherches l'ajoutent, et le temps parce que ça fait cliquer.
2. **Un bloc « Commencer le test » visible dès le premier écran**, avant tout texte, avec les 3 promesses (15 minutes, gratuit, sans inscription). Le but : que les gens qui arrivent de Google restent et commencent. Le temps passé et le taux de retour vers Google sont des signaux de classement.
3. **Un extrait pour la position 0** : un paragraphe de 50 mots juste sous le h1 qui répond à « c'est quoi un test de couple en ligne et comment le passer », pour viser l'encadré en haut des résultats.
4. **Comparatif honnête** sur la page : un tableau « quiz magazine / calcul de compatibilité / MyLoveLab » (nombre de questions, base scientifique, résultat, prix). Ça capte les requêtes « meilleur test de couple », « test de couple sérieux » et montre à Google qu'on couvre tout le sujet.
5. **Données structurées** : ajouter `SoftwareApplication` (gratuit, catégorie, langue) et `HowTo` (passer le test en 3 étapes) en plus de FAQPage et BreadcrumbList.
6. **Maillage** : chaque page du site (15 articles, 7 dimensions, 19 pages auteur, podcasts) doit contenir au moins un lien texte vers `/test` avec l'ancre « test de couple en ligne » ou une variante. Aujourd'hui c'est irrégulier.
7. **Vitesse mobile** : LCP à 2,9 s, objectif sous 2,5 s (CSS critique en ligne, image du hero en priorité).
8. **Une page par variante proche**, sans cannibaliser : `/test-de-couple-gratuit` n'est pas une bonne idée (doublon). En revanche un article « Test de couple à faire à deux : 25 questions à vous poser ce soir » (contenu différent, liste de questions) capte « questions test de couple » et renvoie vers `/test`.

Ce que tu fais :
- Dans Search Console, demander l'indexation de `/test` après la mise à jour, puis des 10 pages par jour qui restent en attente.
- M'envoyer l'export Performance → Requêtes chaque lundi : c'est ce qui dit où on est sur la requête.

## Phase 2 (semaines 2 à 6) : les liens

Sans liens entrants, une page de 3 semaines ne passe pas devant Psychologies. Dans l'ordre d'efficacité :
1. **Annuaires d'applis** : AlternativeTo (fiche en cours), Capterra (guide prêt), Product Hunt (un lancement = un pic de liens et de visites), SaaSHub, « French tech » et annuaires de startups françaises gratuits.
2. **Praticiens** : les thérapeutes et conseillers conjugaux qui ont un site ou un blog. Proposition : ils citent le test comme outil de préparation à une première séance. Un mail court, personnalisé, 20 envois par semaine. Une réponse sur 10 est un bon score.
3. **Podcasts et créateurs** : les 19 podcasts de la page `/podcasts` reçoivent un lien de notre part ; on peut leur écrire pour le dire et proposer que le test figure dans leurs notes d'épisode.
4. **Articles invités** : 2 ou 3 articles sur des blogs de psychologie ou de bien-être, signés Laurène, avec un lien vers `/test`.
5. **Réseaux** : Instagram et TikTok ne donnent pas de liens comptés par Google, mais ils donnent des recherches de marque (« mylovelab test ») que Google compte.

## Phase 3 (en continu) : la preuve

- **Avis** : une fois la fiche Capterra ou AlternativeTo en ligne, des avis vérifiés. Google lit ces pages.
- **Mises à jour** : un ajout sur `/test` tous les mois (nouvelle question dans la FAQ, un chiffre d'usage réel « X tests passés », une capture). Une page qui bouge est reclassée plus souvent.
- **Cluster** : les articles « test de couple : à quoi ça sert », « 25 questions à se poser », « test de couple ou thérapie », « test de compatibilité amoureuse : ce qui est sérieux » forment un groupe autour de `/test`, tous reliés entre eux et vers la page.

## Comment on mesure

- Search Console, requête « test de couple en ligne » : position moyenne et impressions. Repères : visible en page 2 (position 11 à 20) vers la fin novembre, page 1 en janvier si les liens sont là.
- Si au bout de 8 semaines la page n'a aucune impression sur la requête, c'est un problème d'indexation ou de pertinence, pas de liens : on revoit la page avant de chercher des liens.
