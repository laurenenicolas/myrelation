import type { Podcast } from './podcasts';

/**
 * Version anglaise de content/podcasts.ts.
 *
 * ATTENTION : cette liste doit avoir EXACTEMENT les mêmes slugs, dans le même
 * ordre, que `podcasts` (content/podcasts.ts), et les mêmes champs techniques
 * (primary, dimensions, embed, links[].href, statut). Seuls `who`, `description`
 * et les libellés de liens sont traduits ; `name` et `host` ne changent pas.
 * Toute modification de la liste française se répète ici.
 *
 * Ces émissions sont en français : la page anglaise le dit clairement.
 */

export const podcastsEn: Podcast[] = [
  /* ----- Communication ----- */
  {
    slug: 'au-coeur-du-couple',
    name: 'Au Cœur du Couple',
    host: 'Soazig Castelnérac et Marylise Richard',
    who: 'founder of the Amour Toujours media outlet and psychologist specializing in couples therapy',
    description:
      'Twice a month, a couples psychologist answers listeners’ questions: **arguments that go in circles, mental load, sex, blended families**. Practical, kind, no jargon: it’s the podcast closest to the spirit of the program.',
    primary: 'communication',
    dimensions: ['communication', 'conflits', 'intimite'],
    embed: { provider: 'spotify', id: '0Fcd2EWS58QCsRxRibGLbP' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/0Fcd2EWS58QCsRxRibGLbP' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/au-coeur-du-couple/id1559869397' },
      { label: 'Amour Toujours website', href: 'https://www.amourtoujours.co/' },
    ],
  },
  {
    slug: 'couple-et-amour',
    name: 'Couple et amour',
    host: 'Gwenn Melscoët',
    who: 'couples therapist and nonviolent communication mediator',
    description:
      'One theme a month, explored calmly: **why don’t you understand me**, the **pursuer / withdrawer** dynamic that wears down so many couples, and a whole episode on **speaking the right language to feel loved**.',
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
    who: 'psychologist and couples therapist for over 8 years',
    description:
      'Every week, a psychologist breaks down **what’s going on during a conflict**, why you need to **reconnect before you try to solve anything**, and how to repair step by step. Short episodes, with questions to ask yourself.',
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
    who: 'therapist and coach for over 15 years, specializing in couple relationships',
    description:
      'More than 150 weekly episodes on **the partner who shuts down**, harmony at any price, **individual dreams that shake up the couple**, or the 5 love languages. Practical and precise.',
    primary: 'conflits',
    dimensions: ['conflits', 'communication', 'attachement', 'langages-de-l-amour', 'projet-commun'],
    embed: { provider: 'spotify', id: '5S9991ujOnmtzQNzkkfToa' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/5S9991ujOnmtzQNzkkfToa' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/les-chemins-du-couple/id1579096688' },
      { label: 'Céline Domecq’s website', href: 'https://celinedomecq.com/' },
    ],
  },

  /* ----- Attachement ----- */
  {
    slug: 'lespace-du-couple',
    name: 'L’Espace du Couple',
    host: 'Florentine d’Aulnois-Wang',
    who: 'couples therapist, author of “Les Clés de votre intelligence amoureuse”',
    description:
      'A couples therapist who talks about **attachment, forgiveness, and what fades quietly** in a couple. Short episodes, one a week, and real teaching on attachment styles.',
    primary: 'attachement',
    dimensions: ['attachement', 'communication'],
    embed: { provider: 'spotify', id: '1OgwXTfMyS60ebugMVMJ0E' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/1OgwXTfMyS60ebugMVMJ0E' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/lespace-du-couple/id1509266404' },
      { label: 'L’Espace du Couple website', href: 'https://www.lespaceducouple.com/' },
    ],
  },
  {
    slug: 'amour-cafe-therapie',
    name: 'Amour, Café & Thérapie',
    host: 'Laura Baldini',
    who: 'psychotherapist specializing in couple relationships',
    description:
      'Twenty short episodes on **fear of abandonment, emotional dependence, jealousy** and conflict, in the tone of a conversation over coffee. On pause since late 2025, but everything is still there to listen to.',
    primary: 'attachement',
    dimensions: ['attachement', 'confiance', 'conflits'],
    embed: { provider: 'spotify', id: '63nwlRy6CVDqpHSPO7rrxd' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/63nwlRy6CVDqpHSPO7rrxd' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/amour-caf%C3%A9-th%C3%A9rapie/id1671953928' },
      { label: 'Laura Baldini’s website', href: 'https://www.mllelaurabaldini.com/' },
    ],
    statut: 'pause',
  },

  /* ----- Langages de l'amour ----- */
  {
    slug: 'psychologie-et-bien-etre',
    name: 'Psychologie et Bien-être',
    host: 'Le podcast de Psychologue.net',
    who: 'psychologists and psychotherapists invited on each episode',
    description:
      'Not everything in it is about couples, but the episodes on **love languages**, **emotional dependence, jealousy** or the trials of a relationship are worth your time. Professionals, simple answers.',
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
    who: 'podcaster, true love stories and advice episodes',
    description:
      'Love stories told with warmth, and advice episodes, including one on **the 5 love languages** with examples in couples, friendships and families. Light and sincere.',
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
    who: 'sex therapist and couples therapist',
    description:
      'Like listening at the door of her office: people call in, she listens. **Fading desire, infidelity, patterns that repeat**: nothing is written in advance, everything is real. Adult topics, always a respectful tone.',
    primary: 'intimite',
    dimensions: ['intimite', 'confiance'],
    embed: { provider: 'spotify', id: '29I00b2wcT8GM5LRt2qYSw' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/29I00b2wcT8GM5LRt2qYSw' },
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/lovecare-en-consultation-avec-th%C3%A9r%C3%A8se/id1608573179' },
      { label: 'Thérèse Hargot’s website', href: 'https://theresehargot.com/lovecare-le-podcast/' },
    ],
  },
  {
    slug: 'raviver-le-desir-sexuel',
    name: 'Raviver le désir sexuel',
    host: 'François Renaud',
    who: 'sex therapist and psychotherapist, in Quebec',
    description:
      'A sex therapist answers, season after season, the questions people don’t dare ask: **is sex a need**, the desire gap, regressing together. **Educational and respectful**, never crude.',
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
    who: 'journalist and TV host',
    description:
      'Anonymous people tell the story of the love that transformed them, and often **what broke trust, and what they did with it**. One episode a week since 2020, more than 300 stories.',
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
    who: 'journalist, with psychiatrists and psychologists on every episode',
    description:
      'A podcast to **put words on what you feel**, very well produced. For couples: the episodes on **jealousy**, on fighting, with a psychologist, and “is there always one who loves more than the other?” with psychiatrist Serge Hefez.',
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
    who: 'author and podcaster',
    description:
      'Ten accounts from people who **went through a breakup and got back on their feet**, each in their own way. A short series, finished, but it still rings true.',
    primary: 'confiance',
    dimensions: ['confiance'],
    embed: { provider: 'spotify', id: '2k8b3RjF2cSor1ZogUSra2' },
    links: [
      { label: 'Spotify', href: 'https://open.spotify.com/show/2k8b3RjF2cSor1ZogUSra2' },
      { label: 'Podcast website', href: 'https://chagrinsdamour.home.blog/' },
    ],
    statut: 'terminee',
  },

  /* ----- Projet commun ----- */
  {
    slug: 'le-coeur-sur-la-table',
    name: 'Le Cœur sur la table',
    host: 'Victoire Tuaillon',
    who: 'journalist, Binge Audio',
    description:
      'A documentary investigation to **reinvent how we love**: couples, friendship, family. Demanding, feminist, often moving. The series is finished, everything is still online, and the transcripts are free to read.',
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
    who: 'filmmaker',
    description:
      'Women talk about **their relationship to love**: passion, doubt, breakup, rebuilding. One episode every two weeks. Valuable for putting words on what you live through as a couple.',
    primary: 'projet-commun',
    dimensions: ['projet-commun', 'attachement'],
    embed: { provider: 'apple', id: '1615548301' },
    links: [
      { label: 'Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/amours/id1615548301' },
      { label: 'Acast', href: 'https://shows.acast.com/amours' },
      { label: 'Léa Bordier’s website', href: 'https://www.leabordier.com/podcast' },
    ],
  },

  /* ----- Sans lecteur intégrable : liens vers la plateforme (affichés dans leur dimension) ----- */
  {
    slug: 'la-clinique-de-lamour',
    name: 'La Clinique de l’amour',
    host: 'Delphine Saltel',
    who: 'France Culture, “Les Pieds sur terre”',
    description:
      'In a public hospital, a psychiatrist and a psychologist see **couples on the brink of separation**: mental load, money, desire. Five unfiltered episodes, remarkably accurate.',
    primary: 'conflits',
    dimensions: ['conflits', 'intimite'],
    links: [
      { label: 'Listen on Deezer', href: 'https://www.deezer.com/fr/show/1820472' },
    ],
  },
  {
    slug: 'la-separation',
    name: 'La Séparation',
    host: 'Sophie Simonot',
    who: 'France Culture, “Les Pieds sur terre”',
    description:
      'The legendary couple of a group of friends, followed **from the wedding to the separation, twenty years later**, between love and resentment. Seven episodes.',
    primary: 'confiance',
    dimensions: ['confiance', 'projet-commun'],
    links: [
      { label: 'Listen on Apple Podcasts', href: 'https://podcasts.apple.com/fr/podcast/la-s%C3%A9paration/id1532103821' },
    ],
  },
  {
    slug: 'trouble-dans-le-couple',
    name: 'Trouble dans le couple',
    host: 'Charlotte Bienaimé',
    who: 'ARTE Radio, “Un podcast à soi”',
    description:
      'Why, when we talk about love, do we immediately think “couple”? An episode that **questions the couple as a construct**, through the stories of Éléonore and Anna. It’s under a non-commercial Creative Commons license, so we point you to the source.',
    primary: 'projet-commun',
    dimensions: ['projet-commun'],
    links: [
      { label: 'Listen on ARTE Radio', href: 'https://www.arteradio.com/son/trouble_dans_le_couple' },
    ],
  },
  {
    slug: 'le-couple-kaufmann',
    name: 'Le couple (conférence)',
    host: 'Jean-Claude Kaufmann',
    who: 'sociologist at CNRS, Université de tous les savoirs, 2005',
    description:
      'An hour and a half of accessible sociology on **what individualism has changed in couples**: from marriage as an institution to the couple you choose. On video, a bit dated, still illuminating.',
    primary: 'projet-commun',
    dimensions: ['projet-commun'],
    links: [
      { label: 'Watch on Canal-U', href: 'https://www.canal-u.tv/chaines/utls/la-famille-aujourd-hui/le-couple' },
    ],
  },
];
