/**
 * Sélection de podcasts recommandés sur /podcasts.
 *
 * Règle juridique (vérifiée le 23 sept. 2026) : on n'héberge aucun fichier
 * audio. Les émissions avec `embed` sont jouées via le lecteur officiel de
 * la plateforme (Spotify / Apple Podcasts), chargé uniquement au clic. Les
 * productions Radio France (CGU : pas d'intégration sans accord écrit) et
 * ARTE Radio (Creative Commons non commerciale) sont en lien seulement.
 * Si un créateur refuse l'intégration : retirer son `embed`, la fiche
 * bascule automatiquement en liens.
 */

export type PodcastGroupKey = 'quotidien' | 'attachement' | 'intimite' | 'confiance' | 'regards' | 'liens';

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
  /** Slugs des pages /dimensions/<slug> concernées */
  dimensions: string[];
  group: PodcastGroupKey;
  /** Lecteur officiel, chargé au clic. Absent = fiche en liens seulement. */
  embed?: { provider: 'spotify' | 'apple'; id: string };
  links: PodcastLink[];
  /** Série terminée mais toujours en ligne */
  statut?: 'terminee';
};

export const podcastGroups: { key: PodcastGroupKey; title: string; intro: string }[] = [
  {
    key: 'quotidien',
    title: 'Communication, conflits, quotidien à deux',
    intro: 'Pour les disputes qui tournent en rond, la charge mentale, les mots qui blessent sans le vouloir.',
  },
  {
    key: 'attachement',
    title: 'Attachement et sécurité',
    intro: 'Pour comprendre pourquoi on réagit comme on réagit quand le lien semble incertain.',
  },
  {
    key: 'intimite',
    title: 'Intimité et désir',
    intro: 'Des sujets adultes, abordés par une professionnelle, toujours avec respect.',
  },
  {
    key: 'confiance',
    title: 'Confiance, rupture, réparation',
    intro: 'Des histoires vraies de confiance cassée, de séparations, et de ce qu’on en fait.',
  },
  {
    key: 'regards',
    title: 'Regards de fond et témoignages',
    intro: 'Pour prendre du recul sur ce qu’on appelle « aimer », et entendre d’autres façons de vivre à deux.',
  },
  {
    key: 'liens',
    title: 'À écouter sur leurs plateformes',
    intro: 'Excellentes émissions dont les droits ne permettent pas d’intégrer le lecteur ici : on vous y envoie directement.',
  },
];

export const podcasts: Podcast[] = [
  {
    slug: 'au-coeur-du-couple',
    name: 'Au Cœur du Couple',
    host: 'Soazig Castelnérac et Marylise Richard',
    who: 'fondatrice du média Amour Toujours et psychologue spécialisée en thérapie de couple',
    description:
      'Deux fois par mois, une psychologue de couple répond aux questions des auditeurs : **disputes qui tournent en rond, charge mentale, sexualité, familles recomposées**. Concret, bienveillant, sans jargon : c’est le podcast le plus proche de l’esprit du programme.',
    dimensions: ['communication', 'conflits'],
    group: 'quotidien',
    embed: { provider: 'spotify', id: '0Fcd2EWS58QCsRxRibGLbP' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/0Fcd2EWS58QCsRxRibGLbP' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/au-coeur-du-couple/id1559869397' },
      { label: 'Site Amour Toujours', href: 'https://www.amourtoujours.co/' },
    ],
  },
  {
    slug: 'lespace-du-couple',
    name: 'L’Espace du Couple',
    host: 'Florentine d’Aulnois-Wang',
    who: 'thérapeute de couple, autrice des « Clés de votre intelligence amoureuse »',
    description:
      'Une thérapeute de couple qui parle **d’attachement, de pardon, de ce qui s’éteint sans bruit** dans un couple. Des épisodes courts, un par semaine, et une vraie pédagogie sur les styles d’attachement.',
    dimensions: ['attachement', 'communication'],
    group: 'attachement',
    embed: { provider: 'spotify', id: '1OgwXTfMyS60ebugMVMJ0E' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/1OgwXTfMyS60ebugMVMJ0E' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/lespace-du-couple/id1509266404' },
      { label: 'Site L’Espace du Couple', href: 'https://www.lespaceducouple.com/' },
    ],
  },
  {
    slug: 'psychologie-et-bien-etre',
    name: 'Psychologie et Bien-être',
    host: 'Le podcast de Psychologue.net',
    who: 'des psychologues et psychothérapeutes invités à chaque épisode',
    description:
      'Tout n’y parle pas de couple, mais les épisodes sur **la dépendance affective, la jalousie, les épreuves du couple** ou **les langages de l’amour** valent le détour. Des professionnels, des réponses simples.',
    dimensions: ['attachement', 'confiance', 'langages-de-l-amour'],
    group: 'attachement',
    embed: { provider: 'spotify', id: '5a0zPZIpuMg2oTRxqdZy35' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/5a0zPZIpuMg2oTRxqdZy35' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/id1513532213' },
      { label: 'Psychologue.net', href: 'https://www.psychologue.net/' },
    ],
  },
  {
    slug: 'lovecare',
    name: 'LOVECARE, en consultation avec Thérèse',
    host: 'Thérèse Hargot',
    who: 'sexologue et thérapeute de couple',
    description:
      'Comme si on écoutait à la porte de son cabinet : des personnes appellent, elle écoute. **Désir qui s’éteint, infidélité, schémas qui se répètent** : rien n’est écrit d’avance, tout est vrai. Des sujets adultes, un ton toujours respectueux.',
    dimensions: ['intimite', 'confiance'],
    group: 'intimite',
    embed: { provider: 'spotify', id: '29I00b2wcT8GM5LRt2qYSw' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/29I00b2wcT8GM5LRt2qYSw' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/lovecare-en-consultation-avec-th%C3%A9r%C3%A8se/id1608573179' },
      { label: 'Site de Thérèse Hargot', href: 'https://theresehargot.com/lovecare-le-podcast/' },
    ],
  },
  {
    slug: 'ex',
    name: 'EX…',
    host: 'Agathe Lecaron',
    who: 'journaliste et animatrice',
    description:
      'Des personnes anonymes racontent l’histoire d’amour qui les a transformées, et souvent **ce qui a cassé la confiance, et ce qu’elles en ont fait**. Un épisode par semaine depuis 2020, plus de 300 récits.',
    dimensions: ['confiance', 'projet-commun'],
    group: 'confiance',
    embed: { provider: 'spotify', id: '7g4tGxGuJteaa3C54LsGxC' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/7g4tGxGuJteaa3C54LsGxC' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/ex/id1503701694' },
      { label: 'Acast', href: 'https://shows.acast.com/ex' },
    ],
  },
  {
    slug: 'chagrins-damour',
    name: 'Chagrins d’amour',
    host: 'Marie Gouillier',
    who: 'autrice et podcasteuse',
    description:
      'Dix témoignages de personnes qui ont **traversé une rupture et s’en sont relevées**, chacune à sa façon. Une série courte, terminée, mais toujours juste.',
    dimensions: ['confiance'],
    group: 'confiance',
    embed: { provider: 'spotify', id: '2k8b3RjF2cSor1ZogUSra2' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/2k8b3RjF2cSor1ZogUSra2' },
      { label: 'Site du podcast', href: 'https://chagrinsdamour.home.blog/' },
    ],
    statut: 'terminee',
  },
  {
    slug: 'le-coeur-sur-la-table',
    name: 'Le Cœur sur la table',
    host: 'Victoire Tuaillon',
    who: 'journaliste, Binge Audio',
    description:
      'Une enquête documentaire pour **réinventer nos façons d’aimer** : le couple, l’amitié, la famille. Exigeant, féministe, souvent bouleversant. La série est terminée, tout reste en ligne, et les transcriptions sont en accès libre.',
    dimensions: ['projet-commun', 'communication'],
    group: 'regards',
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
    dimensions: ['attachement', 'projet-commun'],
    group: 'regards',
    embed: { provider: 'apple', id: '1615548301' },
    links: [
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/amours/id1615548301' },
      { label: 'Acast', href: 'https://shows.acast.com/amours' },
      { label: 'Site de Léa Bordier', href: 'https://www.leabordier.com/podcast' },
    ],
  },
  {
    slug: 'la-clinique-de-lamour',
    name: 'La Clinique de l’amour',
    host: 'Delphine Saltel',
    who: 'France Culture, « Les Pieds sur terre »',
    description:
      'Dans un hôpital public, une psychiatre et une psychologue reçoivent **des couples au bord de la séparation** : charge mentale, argent, désir. Cinq épisodes sans filtre, d’une justesse rare.',
    dimensions: ['conflits', 'intimite'],
    group: 'liens',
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
    dimensions: ['confiance', 'projet-commun'],
    group: 'liens',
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
      'Pourquoi, quand on parle d’amour, pense-t-on tout de suite « couple » ? Un épisode qui **interroge le couple comme une construction**, à travers les récits d’Éléonore et d’Anna. Sous licence Creative Commons non commerciale : on vous y envoie.',
    dimensions: ['projet-commun'],
    group: 'liens',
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
    dimensions: ['projet-commun'],
    group: 'liens',
    links: [
      { label: 'Voir sur Canal-U', href: 'https://www.canal-u.tv/chaines/utls/la-famille-aujourd-hui/le-couple' },
    ],
  },
];

export function podcastsForDimension(slug: string): Podcast[] {
  return podcasts.filter((p) => p.dimensions.includes(slug));
}
