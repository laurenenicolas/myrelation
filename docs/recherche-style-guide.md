# Section « La recherche » : guide d'écriture des pages auteur

Objectif : une page par auteur ou autrice dont MyLoveLab s'inspire, reliée à la section « La science » de l'accueil, à la page méthode et aux pages dimension. Chaque page doit être **complète, exacte et honnête** (limites et critiques comprises), et bien construite pour le référencement (une requête principale, un h1 clair, des h2 en questions ou en idées, une FAQ).

Fichiers : `content/recherche/<slug>.ts` (un objet `AuthorPage`, voir `content/recherche/types.ts`), listés dans `content/recherche/index.ts`. Rendu : `app/recherche/[slug]/page.tsx`. Hub : `app/recherche/page.tsx`.

## Règles d'écriture (les mêmes que le reste du site)

- **Français, tutoiement** pour la personne qui lit (« tu », « ton couple »), « vous » pour désigner le couple (« vous vous disputez »). Jamais de vouvoiement de la personne.
- **Aucun tiret cadratin** (le caractère « — ») nulle part. Utiliser une virgule, un point, deux-points ou des parenthèses.
- Apostrophes typographiques « ’ » et guillemets « français » comme dans le reste du contenu.
- **Gras inline** avec `**…**` sur les mots qui comptent (une idée par paragraphe, jamais des pavés entiers en gras). Pas de liens `[texte](/url)` dans les blocs, sauf vers des pages internes du site (`/dimensions/<slug>`, `/blog/<slug>`, `/recherche/<slug>`, `/test`).
- Phrases courtes, concrètes, une idée par phrase. Pas de jargon sans explication immédiate. Pas de « nous » institutionnel : « on » (MyLoveLab dit « on »).
- **Exactitude avant tout.** Chaque fait daté (année, revue, nombre de couples, pourcentage) doit être vérifié avec une recherche web avant d'être écrit. En cas de doute : écrire la version prudente (« au fil de plusieurs décennies », « des centaines de couples ») ou ne pas écrire le chiffre. Ne jamais inventer une étude, un titre ou une année. Les références de la liste `references` doivent exister (titre, année, revue ou éditeur vérifiés).
- **Honnêteté** : une section sur les limites et les critiques (réplication, échantillons, popularisation qui dépasse les données, controverses). MyLoveLab dit toujours où s'arrêtent ses prétentions.
- Aucun nom de personne vivante autre que l'auteur et ses collaborateurs scientifiques ; aucune anecdote privée invérifiable ; pas de citation entre guillemets de plus de 15 mots.
- Longueur : **1 200 à 1 800 mots** dans `blocks` (hors FAQ et références). `readingMinutes` = mots / 200, arrondi.

## Structure imposée des `blocks`

1. `h2` « Qui est <Nom> ? » (ou « Qu'est-ce que l'échelle ECR-R ? ») : 2-3 paragraphes. Parcours, institution, pourquoi ce travail compte pour les couples. Pas de biographie exhaustive.
2. `h2` « L'idée centrale » : 1-2 paragraphes qui résument la contribution en langage simple.
3. `h2` « Les concepts clés » : 3 à 5 `h3`, un par concept, chacun suivi de 1-2 paragraphes. Exemple pour Gottman : Les quatre cavaliers, Les tentatives de réparation, Le ratio 5 pour 1, La maison de la relation.
4. `h2` « Ce que dit la recherche » : les études principales, comment elles ont été menées, ce qu'elles montrent vraiment. Un bloc `ul` de 3-5 résultats est bienvenu.
5. `h2` « Les limites et les critiques » : 2-3 paragraphes honnêtes.
6. `h2` « Comment MyLoveLab s'en sert » : 1-2 paragraphes qui nomment les dimensions concernées (avec lien `[Gestion des conflits](/dimensions/conflits)`), suivis d'un bloc `cta` (`text` sur la dimension, `label` « Mesurer ma dimension X », `href` par défaut `/test`).
7. Un bloc `exercise` « à faire ce soir », directement inspiré de l'auteur : `title`, `text` (2-3 phrases), `steps` (3-4 étapes concrètes), `note` facultative.

Puis, hors blocs : `faq` (4 questions que les gens tapent vraiment, réponses de 40-80 mots avec un gras), `works` (3-6 œuvres majeures, avec la traduction française quand elle existe), `references` (4-8 entrées vérifiées).

## Champs de tête

- `metaTitle` < 60 caractères, contient le nom et l'idée clé, ex « John Gottman : les quatre cavaliers du couple ».
- `metaDescription` < 155 caractères, promet ce que la page donne.
- `h1` : nom + idée forte, ex « John Gottman : ce que 50 ans d'observation de couples nous apprennent ».
- `lead` : 2-3 phrases, pourquoi ça compte pour ton couple.
- `keyIdeas` : 3-4 chips (« Les quatre cavaliers », « Ratio 5 pour 1 », « Tentatives de réparation », « Maison de la relation »).
- `usedFor` : 1-2 phrases : ce que MyLoveLab reprend concrètement (test et programme).
- `keyword` : la requête visée (usage interne).
- `published` et `updated` : `2026-09-27`.

## Roster (slug, export, nom, pilier, dimensions, related, posts)

Slugs de dimensions valides : `communication`, `conflits`, `attachement`, `langages-de-l-amour`, `intimite`, `confiance`, `projet-commun`.

Slugs d'articles valides : `test-de-couple-a-quoi-ca-sert`, `couple-anxieux-evitant`, `on-se-dispute-tout-le-temps`, `exercices-therapie-de-couple-maison`, `baisse-de-desir-couple`, `style-d-attachement-les-4-styles`, `langage-de-l-amour-de-son-partenaire`, `therapie-de-couple-prix-duree`, `on-ne-se-parle-plus-dans-le-couple`, `reconstruire-la-confiance-apres-une-trahison`, `pas-les-memes-projets-de-vie`, `application-couple-comparatif`, `mon-couple-va-mal-que-faire`, `est-ce-que-mon-couple-va-durer`, `sauver-son-couple-ou-partir`.

| slug | export | name | pillar | dimensions | related | posts |
|---|---|---|---|---|---|---|
| john-gottman | johnGottman | John Gottman | communication | communication, conflits, confiance | samantha-joel, marshall-rosenberg, sue-johnson | on-se-dispute-tout-le-temps, est-ce-que-mon-couple-va-durer, exercices-therapie-de-couple-maison |
| marshall-rosenberg | marshallRosenberg | Marshall Rosenberg | communication | communication, conflits | john-gottman, sue-johnson, brene-brown | on-ne-se-parle-plus-dans-le-couple, on-se-dispute-tout-le-temps |
| samantha-joel | samanthaJoel | Samantha Joel et l’étude des 11 196 couples | methode | (aucune : le test) | john-gottman, echelle-ecr-r, guy-bodenmann | est-ce-que-mon-couple-va-durer, test-de-couple-a-quoi-ca-sert |
| guy-bodenmann | guyBodenmann | Guy Bodenmann | soutien | confiance, langages-de-l-amour | brene-brown, john-gottman, sue-johnson | reconstruire-la-confiance-apres-une-trahison |
| brene-brown | breneBrown | Brené Brown | soutien | confiance, communication, attachement, intimite | guy-bodenmann, sue-johnson, arthur-aron | reconstruire-la-confiance-apres-une-trahison, sauver-son-couple-ou-partir |
| john-bowlby | johnBowlby | John Bowlby | attachement | attachement | mary-ainsworth, cindy-hazan-phillip-shaver, sue-johnson | style-d-attachement-les-4-styles |
| mary-ainsworth | maryAinsworth | Mary Ainsworth | attachement | attachement | john-bowlby, cindy-hazan-phillip-shaver, echelle-ecr-r | style-d-attachement-les-4-styles |
| cindy-hazan-phillip-shaver | hazanShaver | Cindy Hazan et Phillip Shaver | attachement | attachement | john-bowlby, mary-ainsworth, echelle-ecr-r, amir-levine-rachel-heller | style-d-attachement-les-4-styles, couple-anxieux-evitant |
| echelle-ecr-r | echelleEcrR | L’échelle ECR-R (Fraley, Waller et Brennan) | attachement | attachement | cindy-hazan-phillip-shaver, samantha-joel, amir-levine-rachel-heller | style-d-attachement-les-4-styles, test-de-couple-a-quoi-ca-sert |
| amir-levine-rachel-heller | levineHeller | Amir Levine et Rachel Heller | attachement | attachement | cindy-hazan-phillip-shaver, sue-johnson, echelle-ecr-r | couple-anxieux-evitant, style-d-attachement-les-4-styles |
| sue-johnson | sueJohnson | Sue Johnson | attachement | attachement, communication, intimite | john-bowlby, john-gottman, amir-levine-rachel-heller | couple-anxieux-evitant, therapie-de-couple-prix-duree |
| gary-chapman | garyChapman | Gary Chapman | langages | langages-de-l-amour | helen-fisher, guy-bodenmann, john-gottman | langage-de-l-amour-de-son-partenaire |
| robert-sternberg | robertSternberg | Robert Sternberg | desir | intimite, projet-commun | esther-perel, helen-fisher, arthur-aron | pas-les-memes-projets-de-vie, baisse-de-desir-couple |
| arthur-aron | arthurAron | Arthur Aron | soutien | confiance, intimite, projet-commun | brene-brown, robert-sternberg, esther-perel | reconstruire-la-confiance-apres-une-trahison, baisse-de-desir-couple |
| helen-fisher | helenFisher | Helen Fisher | desir | langages-de-l-amour, projet-commun | robert-sternberg, esther-perel, gary-chapman | pas-les-memes-projets-de-vie |
| esther-perel | estherPerel | Esther Perel | desir | intimite | rosemary-basson, emily-nagoski, david-schnarch | baisse-de-desir-couple |
| rosemary-basson | rosemaryBasson | Rosemary Basson | desir | intimite | emily-nagoski, esther-perel, david-schnarch | baisse-de-desir-couple |
| emily-nagoski | emilyNagoski | Emily Nagoski | desir | intimite | rosemary-basson, esther-perel, david-schnarch | baisse-de-desir-couple |
| david-schnarch | davidSchnarch | David Schnarch | desir | intimite | esther-perel, emily-nagoski, sue-johnson | baisse-de-desir-couple |

Notes par page :
- **john-gottman** : mentionner Julie Schwartz Gottman et Robert Levenson ; le « Love Lab » de Seattle ; les prédictions de divorce (et la critique de ces chiffres : études sur petits échantillons, prédictions rétrospectives) ; le programme MyLoveLab reprend les quatre cavaliers, les tentatives de réparation, le ratio positif/négatif, la maison de la relation.
- **samantha-joel** : c'est une page « étude » : Joel et al., PNAS 2020, 43 études longitudinales, 11 196 couples, apprentissage automatique ; résultat clé : ce qu'une personne perçoit de l'engagement, de l'appréciation et de la satisfaction de l'autre prédit mieux la qualité de la relation que les traits individuels ; expliquer ce que ça change pour un test comme MyLoveLab et ce que ça ne permet pas (prédire un couple précis).
- **echelle-ecr-r** : page « outil » : Brennan, Clark et Shaver (1998, ECR), puis Fraley, Waller et Brennan (2000, ECR-R) ; deux axes (anxiété, évitement) ; comment on obtient quatre styles ; préciser que le test MyLoveLab s'en inspire sans être l'ECR-R.
- **cindy-hazan-phillip-shaver** : l'article de 1987 (Journal of Personality and Social Psychology), puis la synthèse de Mikulincer et Shaver (Attachment in Adulthood, 2007) : la présenter dans la même page.
- **brene-brown** : chercheuse en travail social (Université de Houston), vulnérabilité, honte, les sept éléments de la confiance (BRAVING) ; dire clairement que c'est une recherche qualitative (théorie ancrée) et une vulgarisation très large.
- **marshall-rosenberg** : communication non violente (observation, sentiment, besoin, demande) ; peu de validation expérimentale : le dire.
- **arthur-aron** : les 36 questions (1997), le modèle d'expansion de soi, l'étude du pont suspendu (1974, avec Dutton) ; ce que l'expérience des 36 questions montre et ne montre pas.
- **helen-fisher** : anthropologue, systèmes cérébraux (désir, amour romantique, attachement), imagerie cérébrale ; prudence sur la typologie « quatre tempéraments » (peu validée).
- **gary-chapman** : pasteur et conseiller conjugal, pas chercheur ; les cinq langages ; ce que les rares études (Egbert et Polk 2006, Bland et McQueen 2018, Impett et al. 2024) montrent et ne montrent pas.
- **robert-sternberg** : théorie triangulaire (intimité, passion, engagement), les sept formes d'amour, l'échelle triangulaire.
- **rosemary-basson** : modèle circulaire du désir (2000, 2001), désir réactif vs spontané, contexte clinique féminin, extension aux hommes.
- **emily-nagoski** : modèle du double contrôle (Bancroft et Janssen), accélérateur et freins, Come As You Are (2015) ; elle vulgarise des travaux du Kinsey Institute.
- **david-schnarch** : différenciation (d'après Murray Bowen), « le creuset », Passionate Marriage (1997) ; approche clinique, peu d'essais contrôlés.
- **guy-bodenmann** : coping dyadique, Université de Zurich, programme CCET (Couples Coping Enhancement Training), études longitudinales ; le stress du quotidien comme ennemi du couple.
- **sue-johnson** : thérapie centrée sur les émotions (EFT), Hold Me Tight (2008), méta-analyses d'efficacité (Johnson et al. 1999 ; Wiebe et Johnson 2016), le cycle négatif, les conversations de la « prise » ; décès en 2024.
- **amir-levine-rachel-heller** : Attached (2010), vulgarisation de la théorie de l'attachement adulte ; ce que le livre ajoute (le langage des « protestations », les combinaisons anxieux-évitant) et ses raccourcis.
- **john-bowlby** : psychiatre britannique, Attachment and Loss (1969, 1973, 1980), la base de sécurité, le modèle interne opérant.
- **mary-ainsworth** : la Situation étrange (1978), Ouganda et Baltimore, les styles sécure, anxieux-ambivalent, évitant (puis désorganisé, Main et Solomon 1990).
- **esther-perel** : psychothérapeute belgo-américaine, Mating in Captivity (2006), The State of Affairs (2017), la tension entre sécurité et désir ; clinicienne, pas chercheuse expérimentale : le dire.

## Exemple de squelette (à reproduire)

```ts
import type { AuthorPage } from './types';

export const johnGottman: AuthorPage = {
  slug: 'john-gottman',
  name: 'John Gottman',
  role: 'Psychologue américain, cofondateur du Gottman Institute',
  years: 'né en 1942',
  pillar: 'communication',
  keyIdeas: ['Les quatre cavaliers', 'Tentatives de réparation', 'Ratio 5 pour 1', 'Maison de la relation'],
  metaTitle: 'John Gottman : les quatre cavaliers du couple',
  metaDescription: '…',
  h1: '…',
  lead: '…',
  dimensions: ['communication', 'conflits', 'confiance'],
  usedFor: '…',
  related: ['samantha-joel', 'marshall-rosenberg', 'sue-johnson'],
  posts: ['on-se-dispute-tout-le-temps', 'est-ce-que-mon-couple-va-durer'],
  keyword: 'john gottman',
  published: '2026-09-27',
  updated: '2026-09-27',
  readingMinutes: 8,
  blocks: [
    { type: 'h2', text: 'Qui est John Gottman ?' },
    { type: 'p', text: '…' },
    // …
    { type: 'cta', text: '…', label: 'Mesurer ma dimension Conflits' },
    { type: 'exercise', title: '…', text: '…', steps: ['…', '…', '…'] },
  ],
  faq: [{ q: '…', a: '…' }],
  works: [{ title: 'The Seven Principles for Making Marriage Work', year: 1999, kind: 'livre', fr: 'Les couples heureux ont leurs secrets', note: '…' }],
  references: ['Gottman, J. M. & Levenson, R. W. (2000). The timing of divorce. Journal of Marriage and Family, 62(3), 737-745.'],
};
```
