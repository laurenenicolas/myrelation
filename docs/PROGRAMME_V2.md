# Programme — moteur de niveau v2

Moteur générique qui joue n'importe quel niveau du programme (7 dimensions
× 10 niveaux × 6 sessions = 420 sessions) à partir d'un fichier JSON de
contenu. Aucune page sur mesure par session.

## Ajouter un niveau (ex : communication niveau 2)

1. Convertir le markdown de production en JSON selon le schéma
   `app/programme/lib/level-types.ts` (verbatim strict : questions,
   options, feedbacks, fiches, mémos, actions, messages repris mot pour
   mot ; garder les marqueurs `⟨fém|masc⟩` et `«p»` tels quels).
2. Déposer le fichier dans `app/programme/content/<dimension>/niveau-<n>.json`.
3. L'enregistrer dans la map `V2_LEVELS` de `app/programme/lib/v2-registry.ts`.
4. C'est tout : le parcours, l'accueil, les apprentissages et le lecteur
   le prennent en compte automatiquement.

## Architecture

- `lib/level-types.ts` — schéma d'un niveau : sessions 1-5 (rappels,
  fiche, 5 exercices, mémo, action du jour) + quiz session 6 (10
  questions, seuil 7/10, messages de validation/échec verbatim).
  7 types d'exercices : `qcm`, `vrai_faux`, `qcm_multi`, `tri`,
  `association`, `remise_en_ordre`, `auto_positionnement`.
- `components/SessionPlayerV2.tsx` — lecteur : météo relationnelle
  (jamais bloquante) → rappels → fiche → exercices un par un (feedback
  verbatim toujours affiché, juste ou faux) → mémo → action du jour
  (déclencheur/action/variante + case "faite" optionnelle). Quiz :
  correction à la fin seulement, retentatives illimitées avec questions
  et options mélangées, relecture des 5 mémos proposée après échec.
- `components/exercises/ExerciseView.tsx` — rendu générique des 7 types,
  mobile first, boutons larges tapables au pouce.
- `lib/v2-registry.ts` — registre des niveaux v2 + adaptateur vers le
  format LevelData des vues existantes.
- `lib/analytics.ts` — événements GA4 : `session_terminee`,
  `quiz_reussi`, `quiz_echoue`, `niveau_valide`, `dimension_terminee`.

## Stockage (Zustand persisté, clé `myrelation_programme_state_v1`)

- `profile` — genre + prénom du partenaire (marqueurs résolus au rendu
  par `lib/accord.ts`)
- `progress[dimension]` — sessions faites, niveaux validés
  (`validatedLevels`), niveau atteint, palier d'entrée (`startLevel`)
- `exerciseAnswers` — réponses par identifiant stable (COM.1.S3.E4…),
  indispensable pour les auto-positionnements réutilisés plus tard
- `meteoHistory` — historique météo relationnelle avec date
- `quizAttempts` — tentatives par niveau (COM.1…)
- `actionsDone` — actions du jour cochées "faite"

## Progression

- Sessions dans l'ordre : la n+1 se débloque quand la n est terminée
  (verrou dans la page parcours).
- Niveaux débloqués séquentiellement par validation du quiz
  (`markLevelValidated`).
- Palier d'entrée : `setNiveauDepart(dimension, niveau)` est exposée
  (paliers possibles 1, 2, 3, 5, 7, 9). Le mapping score du test
  initial → palier n'est pas encore branché : défaut niveau 1. À
  brancher quand la table de correspondance sera définie.

## Conventions de fidélité

- Tout texte destiné aux utilisateurs est repris VERBATIM du markdown.
- Les sections "Conventions techniques", "Objectif du niveau",
  "Crochets pour le moteur de rappel" et "Notes de production" des
  markdowns sont de la documentation interne : jamais affichées, jamais
  converties dans le JSON.
- Si un élément ne rentre pas dans le schéma : étendre le schéma
  (level-types.ts), ne jamais couper le contenu.
