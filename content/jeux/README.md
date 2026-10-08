# Banques de contenu des jeux de couple

Un fichier JSON par jeu : `content/jeux/<slug>.json`. Pas de base de données :
le contenu est versionné avec le code et chargé par le composant du jeu
(`components/jeux/games/<Jeu>.tsx`). Le registre des jeux est dans
`lib/jeux/registry.ts`, les types dans `lib/jeux/types.ts`.

## Format

```json
{
  "slug": "tu-preferes",
  "version": 1,
  "items": [
    {
      "id": "tp-0001",
      "level": "leger",
      "theme": "fun",
      "weight": 2,
      "payload": { "a": "…", "b": "…", "follow_up": "…" },
      "en": { "a": "…", "b": "…", "follow_up": "…" }
    }
  ]
}
```

- `id` : préfixe du jeu + numéro sur 4 chiffres (`tp-`, `qdn-`, `ccc-`, `dmr-`, `tpt-`, `bkl-`, `jjn-`…), unique et stable.
- `level` : `leger` | `profond` | `coquin`. Le niveau Coquin est désactivé tant que le couple n'a pas confirmé 18+ (mémorisé sur l'appareil).
- `theme` : les 7 dimensions MyLoveLab en clé courte (`communication`, `attachement`, `langages`, `conflits`, `intimite`, `confiance`, `projet`) ou `fun`.
- `weight` : 1 par défaut, 2 pour les meilleures cartes (tirées plus souvent ; cartes « bonus » dans Devine ma réponse).
- `payload` : le texte français, propre à chaque jeu (voir les types `*Payload` dans `lib/jeux/types.ts`).
- `en` : la version anglaise des champs texte du payload (mêmes clés ; les champs techniques comme `category`, `horizon`, `kind` ne sont pas répétés). Obligatoire : le site est bilingue.

## Tirage (lib/jeux/deck.ts)

Léger = `leger` seulement ; Profond = `leger` + `profond` avec 60 % de profond ; Coquin = les trois avec 50 % de coquin. Les cartes déjà vues sont mémorisées par jeu dans `localStorage` (`mll_jeux_seen_<slug>`) et exclues ; quand il n'en reste plus assez, le jeu oublie les vues et affiche « Vous avez tout vu, on remélange ! ». Tirage pondéré par `weight`, jamais plus de 3 cartes consécutives du même thème (ou de la même catégorie pour Comme ci, comme ça).

## Règles d'écriture (tous les jeux)

- Français naturel, tutoiement, phrases courtes. Jamais de genre ni d'orientation présumés : « ton / ta partenaire », « l'autre », « vous deux » ; point médian (`fatigué·e`) ou formulation qui l'évite. Pas de prénoms dans le texte (les composants affichent les prénoms saisis).
- **Léger** : drôle, quotidien, zéro enjeu. **Profond** : valeurs, passé, projets, émotions, mais toujours répondable en une phrase. **Coquin** : suggestif et complice, jamais explicite, jamais de pression ; chaque carte coquine doit pouvoir être refusée sans gêne.
- Interdits partout : humiliation, comparaison avec un ex, corps ou poids en négatif, chiffres d'argent, santé, famille en conflit sous forme de piège, tout ce qui pousse l'un à juger l'autre. Liste de mots dans `scripts/jeux-banned.txt`.
- Chaque carte doit créer une conversation ou un rire, pas une réponse fermée sans suite.
- Pas de tiret long (le caractère U+2014, règle du site). Guillemets typographiques « » en français.

## Cibles de volume

| Jeu | Fichier | Items | Léger / Profond / Coquin | Minimum par dimension |
|---|---|---|---|---|
| Tu préfères | `tu-preferes.json` | 300 | 150 / 100 / 50 | 25 |
| Qui de nous deux | `qui-de-nous-deux.json` | 300 | 170 / 90 / 40 | 20 |
| Comme ci, comme ça | `comme-ci-comme-ca.json` | 250 | 160 / 60 / 30 | 12 catégories |
| Devine ma réponse | `devine-ma-reponse.json` | 250 | 120 / 90 / 40 | 25 |
| Tu préfères pour toi | `tu-preferes-pour-toi.json` | 100 (+ la banque de Tu préfères) | 50 / 35 / 15 | aucun |
| Bucket list à deux | `bucket-list.json` | 250 | 150 / 60 / 40 | par `kind` |
| Jamais je n'ai | `jamais-je-nai.json` | 250 | 120 / 80 / 50 | 50 % vie / 50 % nous |

## Contrôle

```powershell
.\scripts\jeux-check.ps1              # toutes les banques
.\scripts\jeux-check.ps1 -Slug tu-preferes
```

Vérifie le schéma, les longueurs, les doublons et quasi-doublons (Jaccard > 0,8), la présence de la traduction, les mots interdits, les tirets longs, et imprime la répartition par niveau et par thème (avertissement hors ± 10 % des cibles). Code de sortie 1 en cas d'erreur. À lancer après chaque lot ajouté.
