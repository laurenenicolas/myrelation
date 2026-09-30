# Version anglaise : conventions de code et de traduction

Complète `docs/i18n-plan.md`. À lire avant de traduire ou de convertir un fichier.

## Règles de code

- **Langue courante** : composant serveur → `locale` reçu en prop (les pages la lisent dans `params` : `const { locale } = await params;` puis `isLocale(locale) ? locale : 'fr'`) ; composant client → `const locale = useLocale();` (`components/i18n/LocaleProvider`).
- **Textes** : un dictionnaire colocalisé en tête de fichier, `const STR = { fr: { … }, en: { … } };` puis `const s = pick(STR, locale);` (`lib/i18n`). Les deux objets ont exactement les mêmes clés. Le texte français est repris **à l'identique** (même gras, mêmes liens, même ponctuation) : la conversion ne doit rien changer à ce que voit un visiteur francophone.
- **Liens internes** : jamais `href="/test"` en dur ; toujours `href={localePath(locale, '/test')}` (ou `const p = (x: string) => localePath(locale, x)`). Les ancres `#how` et les liens externes ne changent pas.
- **Métadonnées d'une page** : remplacer `export const metadata` par
  ```ts
  export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale: raw } = await params;
    const locale: Locale = isLocale(raw) ? raw : 'fr';
    const s = pick(META, locale);
    return { title: s.title, description: s.description, alternates: alternatesFor(locale, '/a-propos'),
      openGraph: { title: s.title, description: s.description, url: localePath(locale, '/a-propos') }, twitter: { title: s.title, description: s.description } };
  }
  ```
  Titres anglais ≤ 48 caractères (le suffixe « · MyLoveLab » s'ajoute), descriptions ≤ 155.
- **Données structurées** : `url` et `inLanguage` suivent la langue (`langTag(locale)`), les textes (name, description, FAQ) viennent du dictionnaire.
- **Composants partagés** : `<SiteHeader />` lit la langue tout seul ; `<SiteFooter locale={locale} />`, `<Landing locale={locale} />`, etc. reçoivent la prop.
- **Contenus par langue** : `content/dimensions/en/…`, `content/blog/en/…`, `content/recherche/en/…`, `app/[locale]/test/data/*.en.json`, `app/[locale]/programme/content/en/…`. Mêmes identifiants (`slug`, `id`) qu'en français. Tant qu'un contenu anglais n'existe pas, la fonction d'accès renvoie le français.
- **Accords** : `genderize(text, profile, locale)` ; en anglais on n'écrit pas de marqueur `⟨fém|masc⟩` (sauf cas rare), on garde `«p»` pour le prénom du partenaire.
- Ne jamais modifier les identifiants, les index de bonnes réponses, l'ordre des options ni la structure des JSON.

## Règles de traduction (anglais)

- **Anglais américain**, naturel, direct, deuxième personne (« you »), même chaleur et même simplicité que le français réécrit en septembre (phrases courtes, mots courants, pas de jargon, pas de tiret cadratin « — », deux phrases plutôt qu'un point-virgule).
- **On traduit le sens, pas les mots** : les jeux de mots et expressions françaises reçoivent leur équivalent anglais naturel. Une phrase qui sonne traduite est à réécrire.
- **Termes fixes** (toujours les mêmes mots, dans tout le site) : MyLoveLab ; the test ; the program (pas programme) ; the 7 dimensions ; Communication and listening, Conflict management, Attachment and security, Love languages, Intimacy and desire, Trust and support, Shared project ; relationship profile (pour « portrait relationnel ») ; attachment style : secure, anxious, avoidant, disorganized ; the four horsemen ; the 5 love languages ; repair attempt ; bids for connection ; level, session, quiz ; « à faire ce soir » → « to try tonight ».
- **Ce qui ne se traduit pas** : le nom MyLoveLab, les noms propres, les références bibliographiques (titres originaux, déjà en anglais pour la plupart), les identifiants techniques.
- **Garde-fous** : « La violence n'est pas un conflit » → « Violence is not a conflict. » Les numéros restent avec leur contexte : « In France, call 3919 (free, anonymous) or 17 in immediate danger. Elsewhere, contact your local domestic violence helpline. » Hypothèse jamais verdict, « no » and « not now » are complete answers, orientation vers un professionnel : à conserver partout.
- **Statistiques** : aucune ajoutée ; celles qui existent restent avec leur formulation prudente.
- **Pages légales** : traduites, avec la mention que la version française fait foi et que le service est soumis au droit français.

## Contrat de la phase 3 : le test (`app/[locale]/test/`)

Données par langue (mêmes identifiants, même structure, seuls les textes affichés changent) :
- `data/quiz.en.json` : copie exacte de `quiz.json` où seuls ces champs sont traduits : `blocks[].label`, `blocks[].transition_text`, et pour chaque question ou branche adaptative `label`, `subtitle`, `intro`, `placeholder`, `min_label`, `max_label`, `single_select_hint`, `options[].label`, `items[].label`. Tout le reste (`id`, `type`, `key`, `score`, `store_as`, `scoring*`, `ecr_*`, `trigger`, `insert_after`, `note`, `computed`, `meta`, `design_system`, sections de documentation) reste identique au caractère près.
- `data/profiles.en.json` : copie de `profiles.json` avec traduits `profiles_24[].name`, `tagline`, `signature_quote`, `strengths[]`, `watchpoints[]`, `typical_couple_dynamic`, `growth_path`, et pour `attachment_styles.*` / `relational_patterns.*` : `name`, `description`, `core_strength`. Fixes : `id`, `icon`, `color_primary`, `population_pct`, `compatibility_top_3`, `compatibility_difficult`, `meta`.
- Contrôle : `.\scripts\programme-check.ps1 -File app/[locale]/test/data/quiz.en.json -Ref app/[locale]/test/data/quiz.json -NoAuthorCheck` (idem profiles) → 0 erreur.

Noms fixes en anglais (à utiliser partout, y compris dans les pages déjà traduites) :
- Styles d'attachement : Secure, Anxious, Avoidant, Disorganized.
- Patterns relationnels : Giver, Protector, Adventurer, Fusional, Independent, Builder.
- Portraits : « The Secure Builder », « The Anxious Giver », etc. (« The » + style + pattern).
- Dimensions du test, libellés longs : Communication and listening, Love languages, Conflict management, Intimacy and desire, Attachment and security, Shared project, Trust and support ; libellés courts : Communication, Languages, Conflict, Intimacy, Attachment, Project, Trust.
- Niveaux : fragile → « fragile », à renforcer → « to strengthen », solide → « solid », excellent → « excellent ».

API (`lib/quiz-data.ts`) : les exports actuels restent (français) ; on ajoute
```ts
export type QuizData = {
  blocks: Block[]; adaptiveBranches: Record<string, AdaptiveBranch>; profiles: ProfileData[];
  attachmentStyles: typeof attachmentStyles; relationalPatternsMeta: typeof relationalPatternsMeta;
  dimensionLabels: Record<DimensionId, string>; dimensionFullLabels: Record<DimensionId, string>;
  dimensionLevelMeta: typeof dimensionLevelMeta;
  getQuestionById: (id: string) => Question | undefined; getProfileById: (id: string) => ProfileData | undefined;
};
export function getQuizData(locale: Locale): QuizData;
```
Les autres modules de texte reçoivent un dernier paramètre `locale: Locale = 'fr'` : `getIntroSubtitle(hints, locale)`, `getAgeGapBanner(hints, name, locale)`, `getDistanceBanner(hints, name, locale)`, `getPhaseToneSuffix(hints, locale)`, `getPortraitAgeAdaptation(…, locale)` (narrative.ts) ; `getDimensionContent(dim, level, locale)` (dimension-content.ts) ; `getPhasesMeta(locale)` et `formatDuration(months, locale)` (duration.ts, `phasesMeta` conservé). Les composants client lisent `const locale = useLocale();` et prennent leurs données dans `getQuizData(locale)` ; le flux du questionnaire (`store.ts`, `branching.ts`, `scoring.ts`) ne change pas : il travaille sur des identifiants, identiques dans les deux langues.

## Contrat de la phase 4 : l'interface du programme (`app/[locale]/programme/`)

Le contenu des 70 niveaux reste en français jusqu'à la phase 5 ; ici on rend bilingues l'interface, les libellés et la plomberie, avec repli sur le français quand un niveau anglais n'existe pas.

- `data/dimensions.ts` : `dimensionsMeta` et `getDimensionMeta(key)` restent ; on ajoute `dimensionsMetaEn` (mêmes clés, couleurs et ordre ; `label` / `shortLabel` anglais : Communication and listening / Communication, Conflict management / Conflict, Intimacy and desire / Intimacy, Attachment and security / Attachment, Shared project / Project, Love languages / Languages, Trust and support / Trust), `getDimensionsMeta(locale: Locale)` et `getDimensionMeta(key, locale: Locale = 'fr')`.
- `lib/accord.ts` : `genderize(text, profile, locale: Locale = 'fr')` et `genderizeAll(items, profile, locale = 'fr')` ; repli du prénom absent : « ton ou ta partenaire » / « your partner ».
- `lib/v2-registry.ts` : `V2_LEVELS_EN` (même forme que `V2_LEVELS`, vide pour l'instant, rempli en phase 5 avec `content/en/<dim>/niveau-N.json`) ; `getLevelV2(dim, niveau, locale: Locale = 'fr')` renvoie le niveau anglais s'il existe, sinon le français ; `resolveV2Session(dim, sessionId, locale = 'fr')` ; `levelDataFromV2(level, locale = 'fr')` (textes de la session quiz « quiz de validation du niveau N » → « level N validation quiz », « 10 questions, X bonnes réponses… » → « 10 questions, X correct answers to pass the level. »).
- `lib/program.ts` : `program` reste (français) ; on ajoute `getProgram(locale: Locale)` (construit une fois par langue), `firstReadyLevel(dim, locale = 'fr')`, `nextSessionFor(dim, finishedIds, locale = 'fr')`, et deux helpers d'affichage `phaseLabel(phase: LevelData['phase'], locale)` (Comprendre / Pratiquer / Co-créer → Understand / Practice / Co-create) et `palierLabel(palier, locale)` (Fondations / Maîtrise → Foundations / Mastery). Les valeurs stockées dans `LevelData.phase` et `palier` ne changent pas (ce sont des clés).
- `lib/meteo.ts` : libellés de météo par langue (`getMeteoLabels(locale)` ou équivalent), les clés numériques ne changent pas.
- Composants client : `const locale = useLocale();` ; textes via `STR { fr, en }` ; données via `getProgram(locale)`, `getDimensionsMeta(locale)`, `getLevelV2(dim, n, locale)` ; `genderize(text, profile, locale)` ; liens et `router.push` via `localePath(locale, '/programme/…')`. Les identifiants de session, de niveau, d'exercice et le store (progression, réponses) ne changent pas : la progression est commune aux deux langues.
- Layouts `apprentissages`, `parcours`, `profil`, `demo` : `generateMetadata` bilingue, `robots` inchangés (noindex). La page `demo` reste en français (page de test interne).

## Contrôle

- Page : `scripts/seo-check.ps1 -Base <preview> -Pages @('/en/a-propos')` → titre, description, h1, canonical `https://www.mylovelab.fr/en/…`.
- Français inchangé : même script sur la page française, résultat identique à avant.
- Programme : `scripts/programme-check.ps1 -File app/[locale]/programme/content/en/<dim>/niveau-N.json -Ref app/[locale]/programme/content/<dim>/niveau-N.json` → 0 erreur.
