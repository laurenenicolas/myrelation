# Guide de réécriture des sessions du programme

Demande de Laurène (14 sept. 2026) : rendre les 420 sessions plus naturelles, en français simple, sans tournures robotiques ni littéraires, sans argot. Résumés de fiche plus courts, avec seulement les mots-clés en gras. Référence de style validée : `app/programme/content/communication/niveau-1.json` (commit `042a026`).

## Ce qui change

- **Ton** : tutoiement, professionnel et chaleureux. Des phrases courtes, des mots de tous les jours. On écrit comme on expliquerait à un ami intelligent, pas comme un livre.
- **À bannir** : les formules qui font « écrites » (« tient en une phrase », « il vaut de l'or », « chanson de guerre », « prendre en flagrant délit », « comme un présentateur météo »), les métaphores filées, les mots rares, les anglicismes techniques (« flooding » → « submersion »), l'argot ou le langage jeune. Pas de style « trop naturel » forcé non plus : juste normal.
- **`resume` de fiche** : 3 à 5 phrases, **70 mots maximum**, les 2 à 5 mots ou expressions clés en gras, rien d'autre. Il doit se suffire à lui-même. Le `contenu` (version longue, derrière « En savoir plus ») garde tout le fond, lissé, avec son gras.
- **Noms de chercheurs** : aucun dans les champs visibles (fiche, exercices, feedbacks, mémos, quiz, messages). Remplacer par « la recherche montre », « des chercheurs ont observé ». Les champs `source` et `sources` restent tels quels (jamais affichés).
- **Feedbacks** : 1 à 2 phrases, directs, sans réexpliquer toute la fiche.
- **Aucun tiret long « — »** nulle part (consigne du 14 sept. 2026, valable pour tout le site) : une virgule à la place, ou deux phrases.
- **Options de réponse** : reformulables, mais l'ordre ne change jamais (les index de bonne réponse en dépendent) et le sens doit rester identique.

## Ce qui ne change JAMAIS

- La structure JSON : mêmes clés, même ordre, mêmes identifiants (`id`, `exerciceId`), mêmes `type`, `bonneReponse`, `bonnesReponses`, `categorie`, `paires`, `ordreCorrect`, `stocke`, `seuil`, `numero`, `niveau`, `phase`, `dimension`.
- Les marqueurs `«p»` (prénom du partenaire) et `⟨féminin|masculin⟩`. On peut en retirer un si la phrase reformulée n'a plus besoin d'accord, jamais en ajouter de mal formés.
- Le vocabulaire canonique du programme, réutilisé d'un niveau à l'autre et d'une dimension à l'autre (ex. : fond et musique, submersion, attaque / justification / retrait / sur-adaptation, filtres solution / jugement / comparaison / minimisation, illusion de transparence, « dire remplace deviner », plainte ciblée, pause structurée, les 4 cavaliers, alarme, pas de côté, accélérateur / frein, dispute témoin, perche, excuse pleine, contrat du perpétuel, etc.). On simplifie les phrases autour, pas les noms des outils.
- Les blocs « Promesse tenue » en tête de fiche S1, les promesses en fin de fiche S5, et `messageValidation` : **verbatim**, parce qu'ils se répondent d'un fichier à l'autre.
- Les garde-fous : 3919 / 17, « la violence n'est pas un conflit », hypothèse ≠ verdict, « non » et « pas maintenant » sont des réponses complètes, orientation vers un professionnel. Le registre d'Intimité reste sensuel, jamais explicite.
- Aucune statistique chiffrée ajoutée. Celles qui existent restent (ratio 5 pour 1 au niveau 6, ~2 conflits sur 3 en GDC.7).

## Procédure de réécriture d'un niveau

1. Lire ce guide, puis `app/programme/content/communication/niveau-1.json` (référence de style validée).
2. Lire le fichier cible en entier (environ 700 lignes).
3. Réécrire **chaque champ de texte visible** : titres de session et de fiche, `resume`, `contenu` (paragraphe par paragraphe), questions, affirmations, consignes, contextes, options, items, feedbacks, `feedbacksParOption`, `autre.label` et `autre.feedback`, mémos, actions (`declencheur`, `action`, `variante`, `varianteBis`), étiquettes, placeholders, `messageEchec`, et pour un niveau 10 les champs de `special`.
4. Réécrire le fichier **complet** avec Write (JSON valide, UTF-8, indentation 2 espaces), jamais tronqué.
5. Lancer `scripts/programme-check.ps1` et corriger jusqu'à zéro erreur.
6. Ne jamais faire de commit : c'est la session principale qui vérifie et publie.

## Contrôle obligatoire

```powershell
.\scripts\programme-check.ps1 -File app/programme/content/<dimension>/niveau-<n>.json
```

Compare avec la version git (HEAD). Zéro erreur exigée avant commit. Les avertissements (marqueur retiré, résumé > 80 mots, «p» disparu) se vérifient à la main.
