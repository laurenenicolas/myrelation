# Version anglaise du site : plan d'architecture

Décision de Laurène (30 sept. 2026) : traduire tout le site en anglais, programme compris, avec un sélecteur de langue. Le français reste la langue par défaut et **aucune adresse française ne change** (elles sont en cours d'indexation).

**État au 1er octobre 2026 : les 7 phases sont en production.** Pages publiques, test (50 questions, 24 portraits), interface du programme, 70 niveaux (420 sessions), 7 pages dimension, 15 articles, 19 pages auteur ; `EN_PUBLIC = true` (index, hreflang, sélecteur FR/EN, sitemap de 160 adresses). Les traductions ont été produites par des agents et validées par structure (`scripts/programme-check.ps1 -Lang en`, `scripts/content-en-check.ps1`, `scripts/programme-en-harmonize.ps1`) ; **aucune relecture humaine** n'a encore été faite. Conventions dans `docs/i18n-style-guide.md`.

## Adresses

- Français : `/`, `/test`, `/programme/...` (inchangées).
- Anglais : `/en`, `/en/test`, `/en/programme/...` (même chemin, préfixe `/en`).
- Techniquement : toutes les pages vivent sous `app/[locale]/`. Une réécriture interne (`next.config.js`, `rewrites.afterFiles`) envoie `/x` vers `/fr/x` sans changer l'adresse visible ; `/fr/x` tapé directement redirige en 308 vers `/x`. `/api`, `/robots.txt`, `/sitemap.xml` et les fichiers de `public/` restent à la racine.
- Pas de redirection automatique selon la langue du navigateur (Google le déconseille) : un sélecteur FR / EN dans l'en-tête et le pied de page, et des balises `hreflang` sur chaque page.

## Où vit le texte

- **Pages et composants** : dictionnaire colocalisé dans le fichier, `const STR = { fr: {...}, en: {...} }`, choisi par `locale`. Les composants serveur reçoivent `locale` en prop (depuis `params`), les composants client lisent `useLocale()` (contexte posé par `app/[locale]/layout.tsx`).
- **Liens internes** : toujours via `localePath(locale, '/test')` → `/test` en français, `/en/test` en anglais (`lib/i18n.ts`).
- **Contenus** : un fichier par langue, même structure.
  - `content/dimensions/en/<slug>.ts`, `content/blog/en/<slug>.ts`, `content/recherche/en/...`, `content/podcasts.en.ts`.
  - `app/test/data/quiz.en.json`, `profiles.en.json` (mêmes identifiants de questions et de profils : les réponses enregistrées restent valables quand on change de langue).
  - `app/programme/content/en/<dimension>/niveau-N.json` (mêmes identifiants de sessions et d'exercices : la progression est partagée entre les langues).
- **Accords** : en anglais, les marqueurs `⟨fém|masc⟩` disparaissent presque partout ; `«p»` reste (prénom du partenaire), avec un repli « your partner ». `genderize` prend la langue en paramètre.
- **Numéros d'urgence** : la version anglaise garde le 3919 et le 17 « in France » et renvoie vers la ligne d'écoute locale ailleurs.

## Contrôles

- `scripts/seo-check.ps1 -Base <preview> -Pages @('/en', '/en/test', ...)` : titres, descriptions, h1, canonical (`https://www.mylovelab.fr/en/...`).
- `scripts/programme-check.ps1 -File app/programme/content/en/<dim>/niveau-N.json -Ref app/programme/content/<dim>/niveau-N.json` : même structure, mêmes identifiants et bonnes réponses que le français.
- Les pages françaises doivent rester **identiques** avant et après l'infrastructure (audit `seo-check.ps1` sur les 30 pages de référence).

## Ordre de réalisation

1. Infrastructure (segment `[locale]`, réécritures, `lib/i18n.ts`, sélecteur, hreflang, sitemap) avec les pages anglaises en `noindex` tant qu'elles ne sont pas traduites.
2. Interface et pages publiques (accueil, test, programme, méthode, à propos, relation toxique, thérapie en ligne, podcasts, contact, légales, 404).
3. Le test (questions, écrans, rapport, 24 portraits).
4. L'interface du programme (accueil, parcours, session, profil, apprentissages, fin de dimension).
5. Les 70 niveaux du programme.
6. Dimensions, blog, recherche.
7. Passage des pages anglaises en `index`, sitemap, sélecteur visible.
