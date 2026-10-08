# Jeux de couple (module /jeux)

Créé le 8 octobre 2026 à partir du document de Laurène « Jeux de couple MyLoveLab, prompts Claude Code » (socle commun + 15 jeux, ~3 000 cartes). Des jeux à deux, sur un seul téléphone, dans la même pièce, sans compte : on répond en secret, on passe le téléphone, on découvre les réponses de l'autre. Les jeux en ligne (à distance) viendront plus tard.

## Pages

- `/jeux` (et `/en/jeux`) : hub public, indexable. Grille des jeux avec filtres catégorie (Classiques / Connaissance mutuelle / Action) et durée, cartes « Bientôt » pour les jeux annoncés, section « Pourquoi jouer » reliée aux 7 dimensions, trois rappels (rien n'est envoyé, réponse cachée, niveau Coquin derrière 18+).
- `/jeux/<slug>` : page d'un jeu, indexable (title, meta, intro de 200 mots, FAQ en FAQPage, WebApplication JSON-LD). Le jeu se lance dans la même page en plein écran (overlay). Textes dans `content/jeux/pages.ts`.
- Liens : header de la landing (« Jeux à deux »), footer de toutes les pages, module « Jeux à deux » sur l'accueil du programme, sitemap (hub + une entrée par jeu jouable).

## Jeux jouables (6)

| Slug | Nom | Mécanique | Cartes |
|---|---|---|---|
| `tu-preferes` | Tu préfères | Duel (A vote en secret, passe le téléphone, B vote, révélation) ou Discussion (une carte à la fois, « On en reparle ») ; score d'accord, 3 sujets à creuser gardés sur la page du jeu | 300 |
| `comme-ci-comme-ca` | Comme ci, comme ça | Rafale : A enchaîne en swipe (ou tape), chrono 3 s facultatif, B rejoue le même paquet, comparaison en liste, % de ressemblance | 250 |
| `qui-de-nous-deux` | Qui de nous deux | Compte à rebours 3 s, « Pointez ! », verdict (A / B / tous les deux : l'un l'autre ou nous-mêmes), pause toutes les 5 cartes avec une relance, tableau + 30 titres + portrait express | 300 |
| `devine-ma-reponse` | Devine ma réponse | Deux manches : A répond pour lui (4 réponses), B devine ; bonus ×2 une question sur cinq ; « B connaît A à X % », 3 choses à retenir | 250 |
| `tu-preferes-pour-toi` | Tu préfères, pour l'autre | Rôles répondant / devineur sur les dilemmes de Tu préfères + 100 cartes propres ; mémoire des cartes vues séparée | 100 (+300) |
| `bucket-list` | Bucket list à deux | Swipe droite / gauche / haut, B rejoue le même paquet, seules les envies communes s'affichent (jamais les refus ni leur nombre), liste persistante avec cases « Fait » et souvenir, section Coquin repliée, image de partage sans Coquin | 250 |

Annoncés (« Bientôt », sans page) : Jamais je n'ai, Action ou Vérité, Mr & Mrs, Le classement, L'échelle de 1 à 10, Loterie de rendez-vous, Roue des défis, Mime ou dessin, 5 secondes. Pour en ajouter un : entrée dans `lib/jeux/registry.ts` (passer `status` à `live`), composant dans `components/jeux/games/` + enregistrement dans `games/index.ts`, banque `content/jeux/<slug>.json`, textes de page dans `content/jeux/pages.ts`, règles de contrôle dans `scripts/jeux-check.ps1`.

## Socle commun

- `lib/jeux/types.ts` (niveaux, thèmes, `GameItem`, payloads, `GameMeta`), `registry.ts` (les 15 jeux, libellés FR/EN, catégories, durées), `deck.ts` (tirage : quotas par niveau, cartes vues `mll_jeux_seen_<slug>`, pondération, équilibrage des thèmes, remélange), `profile.ts` (prénoms, 18+, son dans `mll_jeux_profil`, pré-remplis depuis le programme), `sound.ts` (sons Web Audio, pas de fichier), `track.ts` (`trackJeu` → Clarity + GA4 si consentement), `share.ts` (image 1080×1920 canvas, Web Share ou téléchargement), `comments.ts` (10 commentaires par tranche, titres), `storage.ts`, `content.ts` (`localize` FR/EN).
- `components/jeux/` : `GameShell` (plein écran, en-tête, compteur, son, quitter avec confirmation, progression, toast), `GameSetup` (prénoms, niveau avec Coquin derrière la case 18+, nombre de cartes, réglages du jeu, 3 étapes), `QuestionCard`, `PassPhone`, `RevealPanel`, `ScoreScreen` (résultat, commentaire, Rejouer / Autre jeu / Partager, CTA vers le test), `Timer`, `GameLauncher`, `GamesHub`, `SavedTopics`, `BucketSaved`, `jeux.css` (préfixe `jx-`).
- Sur grand écran, l'overlay devient une carte centrée (520 px) sur fond assombri ; sur mobile il prend tout l'écran (100dvh, boutons ≥ 56 px). L'overlay passe au-dessus du bandeau cookies.

## Contenu

Format, règles d'écriture et cibles : `content/jeux/README.md`. Tout est bilingue (`payload` FR + `en`). Contrôle : `.\scripts\jeux-check.ps1` (schéma, longueurs, doublons exacts et Jaccard > 0,8, mots interdits `scripts/jeux-banned.txt`, tirets longs, traduction, répartition). Les six banques passent à 0 erreur.

## Données et vie privée

Tout reste dans le localStorage de l'appareil : `mll_jeux_profil`, `mll_jeux_seen_<slug>`, `mll_jeux_tp_favoris`, `mll_jeux_tpt_favoris`, `mll_jeux_dmr_favoris`, `mll_jeux_bucket`. Rien n'est envoyé. La politique de confidentialité (FR/EN) le mentionne. Les événements de mesure (`jeu_start`, `jeu_card`, `jeu_quit`, `jeu_end`, `jeu_share`, `jeu_cta_diagnostic`, `jeu_bucket_match`) ne partent que si les cookies ont été acceptés.

## Écarts avec le document de Laurène

- Pas de page de démonstration `/jeux/demo` ni de tests unitaires Node (pas de Node en local) : le contrôle du contenu est en PowerShell, la logique du tirage a été vérifiée sur l'aperçu Vercel.
- Les banques sont bilingues (le document ne prévoyait que le français) parce que le site est en deux langues.
- Les 100 cartes de Tu préfères pour toi sont fusionnées avec les 300 de Tu préfères, comme prévu.
