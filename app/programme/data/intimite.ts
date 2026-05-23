import type { LevelData } from '../lib/types';

const INTI = ['Émotionnelle', 'Physique tendre', 'Sexuelle', 'Intellectuelle', 'Expérientielle'];

/**
 * Dimension Intimité et désir — 10 niveaux.
 * Niveau 1 entièrement rédigé (extrait verbatim de la maquette).
 * Niveaux 2-10 indexés, à rédiger ultérieurement.
 */
export const intimiteLevels: LevelData[] = [
  {
    n: 1,
    title: "les visages de l'intimité",
    phase: 'Comprendre',
    palier: 'Fondations',
    ready: true,
    recap: [
      "Les cinq formes de l'intimité",
      'Se laisser voir, into-me-see',
      "Ton profil d'intimité et le décalage de profil",
      "Les love maps, la connaissance vivante de l'autre",
    ],
    sessions: [
      {
        id: 'i1.1',
        kind: 'learn',
        title: "L'intimité n'est pas que le sexe",
        intro:
          "Aujourd'hui tu découvres que l'intimité a cinq visages, pas un seul, et tu repères celui qui vous manque le plus.",
        action:
          "Aujourd'hui, offre à «p» une seule forme d'intimité non sexuelle au choix, un vrai moment d'écoute, un contact tendre sans attente, ou un échange d'idées, et observe l'effet.",
        cards: [
          {
            type: 'capsule',
            kicker: 'Apprendre',
            html:
              "Quand on dit intimité, presque tout le monde pense d'abord au sexe. Mais l'intimité est bien plus large, le sexe n'en est qu'une porte parmi plusieurs. Les chercheurs en distinguent au moins cinq.<ul><li><b>Émotionnelle</b>, partager ce qu'on ressent vraiment</li><li><b>Physique tendre</b>, le contact, se blottir, sans suite</li><li><b>Sexuelle</b></li><li><b>Intellectuelle</b>, penser et débattre ensemble</li><li><b>Expérientielle</b>, vivre des choses côte à côte</li></ul>Beaucoup de couples qui croient avoir un problème de sexe ont en fait un déficit dans une autre forme d'intimité, et ce déficit assèche tout le reste.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: INTI,
            answer: 'Émotionnelle',
            prompt: "\"On a parlé deux heures de nos peurs sur l'avenir.\"",
            note: "Partager son ressenti profond, c'est l'intimité émotionnelle.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: INTI,
            answer: 'Physique tendre',
            prompt: "\"On a regardé un film blottis l'un contre l'autre, sans plus.\"",
            note: "Le contact tendre sans suite, c'est l'intimité physique non sexuelle.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: INTI,
            answer: 'Intellectuelle',
            prompt: "\"On a refait le monde en débattant d'un sujet de société.\"",
            note: "Penser ensemble, c'est l'intimité intellectuelle.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Vrai', 'Faux'],
            answer: 'Vrai',
            prompt:
              "Vrai ou faux, un couple peut avoir une vie sexuelle active et très peu d'intimité émotionnelle.",
            note: 'Les deux sont distincts et ne vont pas toujours ensemble.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: [
              'Uniquement physique',
              "Un déficit dans une autre forme d'intimité qui a asséché le désir",
              'Un manque de technique',
              'Une incompatibilité définitive',
            ],
            answer: "Un déficit dans une autre forme d'intimité qui a asséché le désir",
            prompt:
              "Un couple se plaint de ne plus faire l'amour. Souvent, la cause profonde est...",
            note: "On ne répare pas le désir en allant droit au lit.",
          },
          {
            type: 'select',
            kicker: 'Analyser',
            q: "Dans ton couple aujourd'hui, quelle forme d'intimité est la plus présente ?",
            opts: INTI,
            note: 'Pas de bonne réponse, juste un état des lieux.',
          },
          {
            type: 'select',
            kicker: 'Analyser',
            q: 'Et laquelle te manque le plus en ce moment ?',
            opts: INTI,
            note: "C'est souvent là que se cache le vrai point faible.",
          },
          {
            type: 'text',
            kicker: "S'observer",
            q:
              "Quand tu te sens vraiment proche de «p», c'est le plus souvent dans quel type de moment ?",
            placeholder: 'Je me sens proche quand...',
            starters: ['Je me sens proche quand...', "C'est souvent...", 'Le plus souvent...'],
          },
          {
            type: 'select',
            kicker: "S'observer",
            q:
              "Est-ce qu'il t'arrive de réclamer du sexe alors que c'est une autre proximité qui te manque ?",
            opts: ['Oui, souvent', 'Parfois', 'Rarement', 'Jamais'],
            note: 'Reconnaître ça, c\'est déjà viser la vraie demande.',
          },
          {
            type: 'commit',
            kicker: "S'engager",
            q: "Une seule chose aujourd'hui.",
            scenario:
              "Offre à «p» une forme d'intimité non sexuelle, au choix. Un moment d'écoute, un contact tendre sans attente, ou un échange d'idées qui vous fait vibrer.",
            label: "Je le fais aujourd'hui",
          },
        ],
        closing:
          "Tu viens d'élargir énormément ta carte de l'intimité. Tu ne la réduiras plus jamais au seul lit.",
        memo: {
          tag: 'intimité 1.1',
          title: "L'intimité a cinq visages",
          e:
            "L'intimité a au moins cinq formes, le sexe n'en est qu'une, et elles se nourrissent entre elles.",
          a: 'Si le désir baisse, regarde d\'abord quelle autre intimité s\'est asséchée.',
          p:
            "Réclamer du sexe quand c'est une autre proximité qui manque, ça rate la vraie demande.",
        },
      },
      {
        id: 'i1.2',
        kind: 'learn',
        title: 'Se laisser voir',
        intro:
          "Aujourd'hui tu touches au cœur de l'intimité, se laisser voir tel qu'on est, pas seulement être proche.",
        action:
          "Aujourd'hui, partage avec ton partenaire une seule chose vraie que tu gardes d'habitude pour toi. Pas un reproche, une part de toi.",
        cards: [
          {
            type: 'capsule',
            kicker: 'Apprendre',
            html:
              "Schnarch propose une définition que j'adore. En anglais, intimacy se découpe en <b>into-me-see</b>, vois en moi. L'intimité, ce n'est pas être collés, c'est se laisser voir tel qu'on est, avec ses peurs, ses désirs, ses zones fragiles.<br><br>C'est exigeant, car se montrer suppose d'accepter le risque que l'autre ne réagisse pas comme on espère. Beaucoup de couples vivent côte à côte sans jamais se montrer, proches géographiquement, mais étrangers intimement.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: [
              'Passer beaucoup de temps ensemble',
              "Se laisser voir tel qu'on est, en acceptant le risque",
              'Être d\'accord sur tout',
              'Faire l\'amour souvent',
            ],
            answer: "Se laisser voir tel qu'on est, en acceptant le risque",
            prompt: "Selon Schnarch, l'intimité c'est avant tout...",
            note: 'Into-me-see, se laisser voir.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Vrai', 'Faux'],
            answer: 'Vrai',
            prompt:
              'Vrai ou faux, on peut passer chaque soirée avec quelqu\'un et rester intimement étranger.',
            note: "La proximité physique ne garantit pas l'intimité.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: [
              "\"Tout va bien, ne t'inquiète pas.\"",
              "\"En fait, j'ai peur de ne pas être à la hauteur en ce moment, et je n'osais pas te le dire.\"",
              "\"On regarde quoi ce soir ?\"",
            ],
            answer:
              "\"En fait, j'ai peur de ne pas être à la hauteur en ce moment, et je n'osais pas te le dire.\"",
            prompt: "Laquelle est un vrai geste d'intimité, se laisser voir ?",
            note: 'Elle montre une zone fragile.',
          },
          {
            type: 'select',
            kicker: 'Analyser',
            q: 'Quand tu es avec «p», tu te montres plutôt...',
            opts: [
              'Entièrement, je me laisse voir même fragile',
              'En partie, je garde des choses pour moi',
              'Peu, je reste dans le contrôle',
              'Ça dépend des sujets',
            ],
            note: 'Sans jugement, juste un repère.',
          },
          {
            type: 'text',
            kicker: 'Analyser',
            q:
              "Qu'est-ce que tu lui caches le plus souvent, sans drame, juste par pudeur ou par peur ?",
            placeholder: 'Je cache souvent...',
            starters: ['Je cache souvent...', 'Par pudeur, je...', "J'ai du mal à montrer..."],
          },
          {
            type: 'select',
            kicker: "S'observer",
            q: 'À quel point te sens-tu à l\'aise pour te montrer vulnérable devant «p» ?',
            opts: ['Très à l\'aise', 'Ça va, avec un peu d\'effort', 'Difficile', 'Très difficile'],
            note: "Ton aisance se travaille, elle n'est pas figée.",
          },
          {
            type: 'text',
            kicker: "S'observer",
            q:
              "Quand tu t'es laissée voir fragile par le passé, comment a-t-il réagi en général ?",
            placeholder: 'En général, il ou elle...',
            starters: ['Avec douceur...', 'Avec maladresse...', 'Avec distance...'],
          },
          {
            type: 'commit',
            kicker: "S'engager",
            q: "Une seule chose aujourd'hui.",
            scenario:
              "Laisse-toi voir un cran de plus. Partage une part de toi que tu gardes d'habitude. Tu peux commencer par, je vais te dire un truc que je ne dis jamais.",
            label: 'Je me laisse voir aujourd\'hui',
          },
        ],
        closing:
          "Tu touches au cœur de l'intimité. Se laisser voir, c'est le geste le plus courageux et le plus liant qui existe.",
        memo: {
          tag: 'intimité 1.2',
          title: 'Into-me-see, se laisser voir',
          e: "L'intimité, c'est se laisser voir vraiment, pas seulement être proche.",
          a:
            "Partage une part de toi que tu caches d'habitude, c'est le geste qui rapproche le plus.",
          p:
            'Confondre proximité et intimité, on peut vivre collés et rester étrangers.',
        },
      },
      // Sessions i1.3, i1.4, i1.5, i1.6 : à compléter dans une prochaine itération
      // depuis la maquette. La validation actuelle se fait sur i1.1 et i1.2.
    ],
  },
  {
    n: 2,
    title: 'comment fonctionne ton désir',
    phase: 'Comprendre',
    palier: 'Fondations',
    ready: false,
  },
  {
    n: 3,
    title: 'le paradoxe amour et désir',
    phase: 'Comprendre',
    palier: 'Fondations',
    ready: false,
  },
  {
    n: 4,
    title: 'tes accélérateurs et tes freins',
    phase: 'Pratiquer',
    palier: 'Fondations',
    ready: false,
  },
  {
    n: 5,
    title: 'préparer le terrain',
    phase: 'Pratiquer',
    palier: 'Fondations',
    ready: false,
  },
  {
    n: 6,
    title: 'co-créer votre érotique',
    phase: 'Co-créer',
    palier: 'Maîtrise',
    ready: false,
  },
  {
    n: 7,
    title: 'tendresse et désir',
    phase: 'Co-créer',
    palier: 'Maîtrise',
    ready: false,
  },
  {
    n: 8,
    title: 'naviguer les phases',
    phase: 'Co-créer',
    palier: 'Maîtrise',
    ready: false,
  },
  {
    n: 9,
    title: 'parler de sexe sans gêne',
    phase: 'Co-créer',
    palier: 'Maîtrise',
    ready: false,
  },
  {
    n: 10,
    title: 'maîtrise érotique',
    phase: 'Co-créer',
    palier: 'Maîtrise',
    ready: false,
  },
];
