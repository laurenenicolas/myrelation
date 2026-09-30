/**
 * Sélection de podcasts recommandés sur /podcasts (vérifiée le 23 sept. 2026).
 *
 * Règle : on n'héberge aucun fichier audio. Les émissions avec `embed` sont
 * jouées via le lecteur officiel de leur plateforme (Spotify / Apple Podcasts),
 * fourni par elle pour être intégré, et chargé uniquement au clic. Les
 * émissions sans `embed` (Radio France, ARTE Radio, Canal-U : pas de lecteur
 * intégrable pour un site tiers) ont une fiche identique, avec des liens
 * seulement, au même endroit que les autres.
 *
 * Page organisée par dimension du test, avec ou sans lecteur mélangés : la
 * fiche complète d'une émission apparaît sous sa dimension `primary` ; elle
 * est rappelée en une ligne sous chaque autre dimension de `dimensions`.
 * Objectif : au moins 3 émissions par dimension (contrôlé par le script avant
 * mise en ligne).
 *
 * Si un créateur demande le retrait de son lecteur : retirer `embed`, la fiche
 * garde sa place et passe en liens.
 */

import type { Locale } from '../lib/i18n';
import { podcastsEn } from './podcasts.en';

export type PodcastLink = { label: string; href: string };

export type Podcast = {
  slug: string;
  name: string;
  /** Qui anime */
  host: string;
  /** Sa qualité, en quelques mots (thérapeute de couple, journaliste...) */
  who: string;
  /** Pourquoi on le recommande, 2 phrases, gras en **…** */
  description: string;
  /** Dimension (slug de /dimensions/<slug>) où la fiche complète s'affiche */
  primary: string;
  /** Toutes les dimensions concernées, `primary` comprise */
  dimensions: string[];
  /** Lecteur officiel, chargé au clic. Absent = fiche en liens, en fin de page. */
  embed?: { provider: 'spotify' | 'apple'; id: string };
  links: PodcastLink[];
  /** Série terminée, ou en pause (tout reste en ligne) */
  statut?: 'terminee' | 'pause';
};

/** Une ligne d'accroche par dimension, dans l'ordre des pages /dimensions. */
export const dimensionIntros: Record<string, string> = {
  communication: 'Se parler, s’écouter, aborder les sujets qui fâchent.',
  conflits: 'Pour les disputes qui tournent en rond, et la réparation d’après.',
  attachement: 'Pourquoi on réagit comme on réagit quand le lien semble incertain.',
  'langages-de-l-amour': 'Comprendre ce qui touche vraiment l’autre, et le dire dans sa langue.',
  intimite: 'Le désir, la proximité, et en parler sans gêne. Des sujets adultes, toujours avec respect.',
  confiance: 'La jalousie, la trahison, la réparation, et ce qui tient dans les vents contraires.',
  'projet-commun': 'Ce qu’on construit à deux : les rêves, les décisions, et le nous qu’on raconte.',
};

/** Version anglaise des accroches (mêmes clés). */
export const dimensionIntrosEn: Record<string, string> = {
  communication: 'Talking to each other, listening, and tackling the topics that cause friction.',
  conflits: 'For arguments that go in circles, and the repair that comes after.',
  attachement: 'Why we react the way we do when the bond feels uncertain.',
  'langages-de-l-amour': 'Understanding what truly touches the other person, and saying it in their language.',
  intimite: 'Desire, closeness, and talking about it without awkwardness. Adult topics, always with respect.',
  confiance: 'Jealousy, betrayal, repair, and what holds up through headwinds.',
  'projet-commun': 'What you build together: dreams, decisions, and the “us” you tell.',
};

export function getDimensionIntros(locale: Locale): Record<string, string> {
  return locale === 'en' ? dimensionIntrosEn : dimensionIntros;
}

/** Liste française. Son jumeau anglais (mêmes slugs, même ordre) : content/podcasts.en.ts. */
export const podcasts: Podcast[] = [
  /* ----- Communication ----- */
  {
    slug: 'au-coeur-du-couple',
    name: 'Au Cœur du Couple',
    host: 'Soazig Castelnérac et Marylise Richard',
    who: 'fondatrice du média Amour Toujours et psychologue spécialisée en thérapie de couple',
    description:
      'Deux fois par mois, une psychologue de couple répond aux questions des auditeurs : **disputes qui tournent en rond, charge mentale, sexualité, familles recomposées**. Concret, bienveillant, sans jargon : c’est le podcast le plus proche de l’esprit du programme.',
    primary: 'communication',
    dimensions: ['communication', 'conflits', 'intimite'],
    embed: { provider: 'spotify', id: '0Fcd2EWS58QCsRxRibGLbP' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/0Fcd2EWS58QCsRxRibGLbP' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/au-coeur-du-couple/id1559869397' },
      { label: 'Site Amour Toujours', href: 'https://www.amourtoujours.co/' },
    ],
  },
  {
    slug: 'couple-et-amour',
    name: 'Couple et amour',
    host: 'Gwenn Melscoët',
    who: 'thérapeute de couple et médiatrice en communication non violente',
    description:
      'Un thème par mois, creusé calmement : **pourquoi ne me comprends-tu pas**, la dynamique **poursuivant / évitant** qui use tant de couples, et un épisode entier sur **parler la bonne langue pour se sentir aimé**.',
    primary: 'communication',
    dimensions: ['communication', 'conflits', 'langages-de-l-amour'],
    embed: { provider: 'spotify', id: '02VMkBy2nN30DBW8ZZqo68' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/02VMkBy2nN30DBW8ZZqo68' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/couple-et-amour/id1661147295' },
    ],
  },

  /* ----- Conflits ----- */
  {
    slug: 'couples-en-therapie',
    name: 'Couples En Thérapie',
    host: 'Mathilde Defer',
    who: 'psychologue et thérapeute de couple depuis plus de 8 ans',
    description:
      'Chaque semaine, une psychologue décortique **ce qui se joue pendant un conflit**, pourquoi il faut **se reconnecter avant de résoudre**, et comment réparer pas à pas. Des épisodes courts, avec des questions à se poser.',
    primary: 'conflits',
    dimensions: ['conflits', 'communication', 'confiance', 'attachement', 'projet-commun'],
    embed: { provider: 'spotify', id: '2E2XGyvTBFvcEA9b4zPlUz' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/2E2XGyvTBFvcEA9b4zPlUz' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/couples-en-th%C3%A9rapie/id1835246969' },
    ],
  },
  {
    slug: 'les-chemins-du-couple',
    name: 'Les chemins du couple',
    host: 'Céline Domecq',
    who: 'thérapeute et coach depuis plus de 15 ans, spécialisée dans la relation de couple',
    description:
      'Plus de 150 épisodes hebdomadaires sur **le conjoint qui se mure**, l’harmonie à tout prix, **les rêves individuels qui bousculent le couple**, ou les 5 langages de l’amour. Pratique et précis.',
    primary: 'conflits',
    dimensions: ['conflits', 'communication', 'attachement', 'langages-de-l-amour', 'projet-commun'],
    embed: { provider: 'spotify', id: '5S9991ujOnmtzQNzkkfToa' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/5S9991ujOnmtzQNzkkfToa' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/les-chemins-du-couple/id1579096688' },
      { label: 'Site de Céline Domecq', href: 'https://celinedomecq.com/' },
    ],
  },

  /* ----- Attachement ----- */
  {
    slug: 'lespace-du-couple',
    name: 'L’Espace du Couple',
    host: 'Florentine d’Aulnois-Wang',
    who: 'thérapeute de couple, autrice des « Clés de votre intelligence amoureuse »',
    description:
      'Une thérapeute de couple qui parle **d’attachement, de pardon, de ce qui s’éteint sans bruit** dans un couple. Des épisodes courts, un par semaine, et une vraie pédagogie sur les styles d’attachement.',
    primary: 'attachement',
    dimensions: ['attachement', 'communication'],
    embed: { provider: 'spotify', id: '1OgwXTfMyS60ebugMVMJ0E' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/1OgwXTfMyS60ebugMVMJ0E' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/lespace-du-couple/id1509266404' },
      { label: 'Site L’Espace du Couple', href: 'https://www.lespaceducouple.com/' },
    ],
  },
  {
    slug: 'amour-cafe-therapie',
    name: 'Amour, Café & Thérapie',
    host: 'Laura Baldini',
    who: 'psychopraticienne, thérapeute spécialisée dans les relations de couple',
    description:
      'Vingt épisodes courts sur **la peur de l’abandon, la dépendance affective, la jalousie** et les conflits, sur le ton d’une conversation autour d’un café. En pause depuis fin 2025, tout reste à écouter.',
    primary: 'attachement',
    dimensions: ['attachement', 'confiance', 'conflits'],
    embed: { provider: 'spotify', id: '63nwlRy6CVDqpHSPO7rrxd' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/63nwlRy6CVDqpHSPO7rrxd' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/amour-caf%C3%A9-th%C3%A9rapie/id1671953928' },
      { label: 'Site de Laura Baldini', href: 'https://www.mllelaurabaldini.com/' },
    ],
    statut: 'pause',
  },

  /* ----- Langages de l'amour ----- */
  {
    slug: 'psychologie-et-bien-etre',
    name: 'Psychologie et Bien-être',
    host: 'Le podcast de Psychologue.net',
    who: 'des psychologues et psychothérapeutes invités à chaque épisode',
    description:
      'Tout n’y parle pas de couple, mais les épisodes sur **les langages de l’amour**, **la dépendance affective, la jalousie** ou les épreuves du couple valent le détour. Des professionnels, des réponses simples.',
    primary: 'langages-de-l-amour',
    dimensions: ['langages-de-l-amour', 'attachement', 'confiance'],
    embed: { provider: 'spotify', id: '5a0zPZIpuMg2oTRxqdZy35' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/5a0zPZIpuMg2oTRxqdZy35' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/id1513532213' },
      { label: 'Psychologue.net', href: 'https://www.psychologue.net/' },
    ],
  },
  {
    slug: 'yes-i-do',
    name: 'Yes, I Do !',
    host: 'Carole Rocha',
    who: 'podcasteuse, histoires d’amour vraies et épisodes conseils',
    description:
      'Des histoires d’amour racontées avec chaleur, et des épisodes conseils, dont un sur **les 5 langages de l’amour** avec des exemples en couple, en amitié et en famille. Léger et sincère.',
    primary: 'langages-de-l-amour',
    dimensions: ['langages-de-l-amour', 'projet-commun'],
    embed: { provider: 'spotify', id: '3LqjkaAuIZsLA5CYaqLWPk' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/3LqjkaAuIZsLA5CYaqLWPk' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/id1730823309' },
    ],
  },

  /* ----- Intimité ----- */
  {
    slug: 'lovecare',
    name: 'LOVECARE, en consultation avec Thérèse',
    host: 'Thérèse Hargot',
    who: 'sexologue et thérapeute de couple',
    description:
      'Comme si on écoutait à la porte de son cabinet : des personnes appellent, elle écoute. **Désir qui s’éteint, infidélité, schémas qui se répètent** : rien n’est écrit d’avance, tout est vrai. Des sujets adultes, un ton toujours respectueux.',
    primary: 'intimite',
    dimensions: ['intimite', 'confiance'],
    embed: { provider: 'spotify', id: '29I00b2wcT8GM5LRt2qYSw' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/29I00b2wcT8GM5LRt2qYSw' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/lovecare-en-consultation-avec-th%C3%A9r%C3%A8se/id1608573179' },
      { label: 'Site de Thérèse Hargot', href: 'https://theresehargot.com/lovecare-le-podcast/' },
    ],
  },
  {
    slug: 'raviver-le-desir-sexuel',
    name: 'Raviver le désir sexuel',
    host: 'François Renaud',
    who: 'sexologue et psychothérapeute, au Québec',
    description:
      'Un sexologue répond, saison après saison, aux questions qu’on n’ose pas poser : **la sexualité est-elle un besoin**, l’écart de désir, régresser ensemble. **Éducatif et respectueux**, jamais cru.',
    primary: 'intimite',
    dimensions: ['intimite', 'confiance'],
    embed: { provider: 'spotify', id: '1JOyiO3deThvmZIAKYVcwX' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/1JOyiO3deThvmZIAKYVcwX' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/raviver-le-d%C3%A9sir-sexuel/id1686812688' },
    ],
  },

  /* ----- Confiance ----- */
  {
    slug: 'ex',
    name: 'EX…',
    host: 'Agathe Lecaron',
    who: 'journaliste et animatrice',
    description:
      'Des personnes anonymes racontent l’histoire d’amour qui les a transformées, et souvent **ce qui a cassé la confiance, et ce qu’elles en ont fait**. Un épisode par semaine depuis 2020, plus de 300 récits.',
    primary: 'confiance',
    dimensions: ['confiance', 'projet-commun'],
    embed: { provider: 'spotify', id: '7g4tGxGuJteaa3C54LsGxC' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/7g4tGxGuJteaa3C54LsGxC' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/ex/id1503701694' },
      { label: 'Acast', href: 'https://shows.acast.com/ex' },
    ],
  },
  {
    slug: 'emotions',
    name: 'Émotions',
    host: 'Marie Misset, Louie Media',
    who: 'journaliste, avec des psychiatres et des psychologues à chaque épisode',
    description:
      'Un podcast pour **mettre des mots sur ce qu’on ressent**, très bien produit. Pour le couple : les épisodes sur **la jalousie**, sur la dispute avec un psychologue, et « y en a-t-il toujours un qui aime plus que l’autre ? » avec le psychiatre Serge Hefez.',
    primary: 'confiance',
    dimensions: ['confiance', 'conflits', 'attachement'],
    embed: { provider: 'spotify', id: '1D9CDBNZLICRUB6Z8i6sO2' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/1D9CDBNZLICRUB6Z8i6sO2' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/%C3%A9motions/id1447653027' },
      { label: 'Louie Media', href: 'https://louiemedia.com/emotions' },
    ],
  },
  {
    slug: 'chagrins-damour',
    name: 'Chagrins d’amour',
    host: 'Marie Gouillier',
    who: 'autrice et podcasteuse',
    description:
      'Dix témoignages de personnes qui ont **traversé une rupture et s’en sont relevées**, chacune à sa façon. Une série courte, terminée, mais toujours juste.',
    primary: 'confiance',
    dimensions: ['confiance'],
    embed: { provider: 'spotify', id: '2k8b3RjF2cSor1ZogUSra2' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/2k8b3RjF2cSor1ZogUSra2' },
      { label: 'Site du podcast', href: 'https://chagrinsdamour.home.blog/' },
    ],
    statut: 'terminee',
  },

  /* ----- Projet commun ----- */
  {
    slug: 'le-coeur-sur-la-table',
    name: 'Le Cœur sur la table',
    host: 'Victoire Tuaillon',
    who: 'journaliste, Binge Audio',
    description:
      'Une enquête documentaire pour **réinventer nos façons d’aimer** : le couple, l’amitié, la famille. Exigeant, féministe, souvent bouleversant. La série est terminée, tout reste en ligne, et les transcriptions sont en accès libre.',
    primary: 'projet-commun',
    dimensions: ['projet-commun', 'communication'],
    embed: { provider: 'spotify', id: '3nKx7fPeDRwLr66Kpk8D2X' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/3nKx7fPeDRwLr66Kpk8D2X' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/le-c%C5%93ur-sur-la-table/id1549677326' },
      { label: 'Binge Audio', href: 'https://www.binge.audio/podcast/le-coeur-sur-la-table' },
    ],
    statut: 'terminee',
  },
  {
    slug: 'amours',
    name: 'AMOURS',
    host: 'Léa Bordier',
    who: 'réalisatrice',
    description:
      'Des femmes racontent **leur rapport à l’amour** : passion, doute, rupture, reconstruction. Un épisode tous les quinze jours. Précieux pour mettre des mots sur ce qu’on vit à deux.',
    primary: 'projet-commun',
    dimensions: ['projet-commun', 'attachement'],
    embed: { provider: 'apple', id: '1615548301' },
    links: [
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/amours/id1615548301' },
      { label: 'Acast', href: 'https://shows.acast.com/amours' },
      { label: 'Site de Léa Bordier', href: 'https://www.leabordier.com/podcast' },
    ],
  },

  /* ----- Sans lecteur intégrable : liens vers la plateforme (affichés dans leur dimension) ----- */
  {
    slug: 'la-clinique-de-lamour',
    name: 'La Clinique de l’amour',
    host: 'Delphine Saltel',
    who: 'France Culture, « Les Pieds sur terre »',
    description:
      'Dans un hôpital public, une psychiatre et une psychologue reçoivent **des couples au bord de la séparation** : charge mentale, argent, désir. Cinq épisodes sans filtre, d’une justesse rare.',
    primary: 'conflits',
    dimensions: ['conflits', 'intimite'],
    links: [
      { label: 'Écouter sur Deezer', href: 'https://www.deezer.com/fr/show/1820472' },
    ],
  },
  {
    slug: 'la-separation',
    name: 'La Séparation',
    host: 'Sophie Simonot',
    who: 'France Culture, « Les Pieds sur terre »',
    description:
      'Le couple mythique d’une bande d’amis, suivi **du mariage à la séparation, vingt ans plus tard**, entre amour et rancune. Sept épisodes.',
    primary: 'confiance',
    dimensions: ['confiance', 'projet-commun'],
    links: [
      { label: 'Écouter sur Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/la-s%C3%A9paration/id1532103821' },
    ],
  },
  {
    slug: 'trouble-dans-le-couple',
    name: 'Trouble dans le couple',
    host: 'Charlotte Bienaimé',
    who: 'ARTE Radio, « Un podcast à soi »',
    description:
      'Pourquoi, quand on parle d’amour, pense-t-on tout de suite « couple » ? Un épisode qui **interroge le couple comme une construction**, à travers les récits d’Éléonore et d’Anna. Sous licence Creative Commons non commerciale : on t’y envoie.',
    primary: 'projet-commun',
    dimensions: ['projet-commun'],
    links: [
      { label: 'Écouter sur ARTE Radio', href: 'https://www.arteradio.com/son/trouble_dans_le_couple' },
    ],
  },
  {
    slug: 'le-couple-kaufmann',
    name: 'Le couple (conférence)',
    host: 'Jean-Claude Kaufmann',
    who: 'sociologue au CNRS, Université de tous les savoirs, 2005',
    description:
      'Une heure et demie de sociologie accessible sur **ce que l’individualisme a changé dans le couple** : du mariage-institution au couple qu’on choisit. En vidéo, un peu datée, toujours éclairante.',
    primary: 'projet-commun',
    dimensions: ['projet-commun'],
    links: [
      { label: 'Voir sur Canal-U', href: 'https://www.canal-u.tv/chaines/utls/la-famille-aujourd-hui/le-couple' },
    ],
  },
];

/** Liste des podcasts dans la langue demandée (mêmes slugs, même ordre). */
export function getPodcasts(locale: Locale): Podcast[] {
  return locale === 'en' ? podcastsEn : podcasts;
}

export function podcastsForDimension(slug: string, locale: Locale = 'fr'): Podcast[] {
  return getPodcasts(locale).filter((p) => p.dimensions.includes(slug));
}
