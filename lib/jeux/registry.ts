import type { Category, Duration, GameMeta, Level } from './types';
import type { Locale } from '../i18n';

/**
 * Le registre des jeux : ce que le hub /jeux affiche et ce que la page d'un
 * jeu lit. Les jeux « soon » sont annoncés (carte grisée « Bientôt ») mais
 * n'ont ni composant ni banque. Chaque nouveau jeu ajoute une entrée ici, un
 * composant dans components/jeux/games/ et une banque dans content/jeux/.
 */
const ALL: Level[] = ['leger', 'profond', 'coquin'];
const SOFT: Level[] = ['leger', 'profond'];

export const GAMES: GameMeta[] = [
  {
    slug: 'tu-preferes',
    status: 'live',
    category: 'classiques',
    duration: 'court',
    levels: ALL,
    bankSize: 300,
    emoji: '🤔',
    tint: '#F1F7F9',
    deep: '#5A8B97',
    fr: {
      name: 'Tu préfères',
      tagline: 'Deux options, un choix secret chacun, puis on compare.',
      howTo: [
        'Une carte « Tu préfères… » avec deux options. Le premier choisit en secret.',
        'On passe le téléphone, l’autre choisit à son tour.',
        'On découvre les deux réponses : pareil ou pas pareil, et on en parle.',
      ],
    },
    en: {
      name: 'Would you rather',
      tagline: 'Two options, a secret pick each, then compare.',
      howTo: [
        'A “Would you rather…” card with two options. The first player picks in secret.',
        'Pass the phone, the other player picks.',
        'See both answers: same or different, and talk about it.',
      ],
    },
  },
  {
    slug: 'comme-ci-comme-ca',
    status: 'live',
    category: 'classiques',
    duration: 'court',
    levels: ALL,
    bankSize: 250,
    emoji: '⚡',
    tint: '#F9F2DE',
    deep: '#9C7E2A',
    fr: {
      name: 'Comme ci, comme ça',
      tagline: 'Deux mots, trois secondes, réponse instinctive.',
      howTo: [
        'Le premier enchaîne toutes les cartes : un geste vers la gauche ou la droite.',
        'On passe le téléphone, l’autre refait exactement les mêmes cartes.',
        'On compare tout d’un coup : votre pourcentage de ressemblance.',
      ],
    },
    en: {
      name: 'This or that',
      tagline: 'Two words, three seconds, gut answer.',
      howTo: [
        'The first player goes through every card: swipe left or right.',
        'Pass the phone, the other player does the exact same cards.',
        'Compare everything at once: your similarity score.',
      ],
    },
  },
  {
    slug: 'qui-de-nous-deux',
    status: 'live',
    category: 'classiques',
    duration: 'court',
    levels: ALL,
    bankSize: 300,
    emoji: '👉',
    tint: '#FDF2E8',
    deep: '#B87555',
    fr: {
      name: 'Qui de nous deux',
      tagline: 'Compte à rebours, et chacun pointe du doigt.',
      howTo: [
        'Une affirmation « Qui de nous deux… » et trois secondes pour se regarder.',
        'À zéro, chacun pointe la personne qu’il désigne.',
        'On note le verdict, et le portrait express arrive à la fin.',
      ],
    },
    en: {
      name: 'Which of us',
      tagline: 'Countdown, then everyone points.',
      howTo: [
        'A “Which of us…” statement and three seconds to look at each other.',
        'At zero, each of you points at the person you mean.',
        'Record the verdict, and get your express portrait at the end.',
      ],
    },
  },
  {
    slug: 'devine-ma-reponse',
    status: 'live',
    category: 'connaissance',
    duration: 'moyen',
    levels: ALL,
    bankSize: 250,
    emoji: '🎯',
    tint: '#EEF5ED',
    deep: '#5F8862',
    fr: {
      name: 'Devine ma réponse',
      tagline: 'Tu connais ton partenaire à combien de pour cent ?',
      howTo: [
        'Une question, quatre réponses. Le premier répond pour lui en secret.',
        'On passe le téléphone : l’autre devine ce qui a été répondu.',
        'Deux manches, rôles inversés, et un score de connaissance mutuelle.',
      ],
    },
    en: {
      name: 'Guess my answer',
      tagline: 'How well do you really know your partner?',
      howTo: [
        'One question, four answers. The first player answers for themselves in secret.',
        'Pass the phone: the other player guesses what was answered.',
        'Two rounds, roles swapped, and a mutual-knowledge score.',
      ],
    },
  },
  {
    slug: 'tu-preferes-pour-toi',
    status: 'live',
    category: 'connaissance',
    duration: 'court',
    levels: ALL,
    bankSize: 100,
    sharesBankWith: 'tu-preferes',
    emoji: '🔁',
    tint: '#F1ECF8',
    deep: '#6E5AA8',
    fr: {
      name: 'Tu préfères, pour l’autre',
      tagline: 'Les mêmes dilemmes, mais tu réponds à la place de l’autre.',
      howTo: [
        'Le premier choisit sa réponse en secret.',
        'On passe le téléphone : l’autre doit deviner ce choix.',
        'Deux manches, rôles inversés : qui connaît le mieux les goûts de l’autre ?',
      ],
    },
    en: {
      name: 'Would you rather, for them',
      tagline: 'Same dilemmas, but you answer on behalf of your partner.',
      howTo: [
        'The first player picks their answer in secret.',
        'Pass the phone: the other player has to guess that pick.',
        'Two rounds, roles swapped: who knows the other’s tastes best?',
      ],
    },
  },
  {
    slug: 'bucket-list',
    status: 'live',
    category: 'action',
    duration: 'moyen',
    levels: ALL,
    bankSize: 250,
    emoji: '🗺️',
    tint: '#FBECF1',
    deep: '#B36180',
    fr: {
      name: 'Bucket list à deux',
      tagline: 'Chacun trie des envies en secret. Seules les envies communes s’affichent.',
      howTo: [
        'Le premier fait défiler des envies : envie, pas pour moi, ou envie et vite.',
        'On passe le téléphone, l’autre trie les mêmes envies.',
        'Seules les envies en commun apparaissent, et vont dans votre liste.',
      ],
    },
    en: {
      name: 'Bucket list for two',
      tagline: 'Each of you sorts wishes in secret. Only the shared ones show up.',
      howTo: [
        'The first player goes through wishes: yes, not for me, or yes and soon.',
        'Pass the phone, the other player sorts the same wishes.',
        'Only the wishes you both want appear, and go into your list.',
      ],
    },
  },
  /* ---------- Annoncés, pas encore jouables ---------- */
  {
    slug: 'jamais-je-nai',
    status: 'soon',
    category: 'classiques',
    duration: 'moyen',
    levels: ALL,
    bankSize: 0,
    emoji: '🙊',
    tint: '#F8EEE9',
    deep: '#9B6B5C',
    fr: { name: 'Jamais je n’ai', tagline: 'Édition couple : la vie en général, et « nous ».', howTo: ['', '', ''] },
    en: { name: 'Never have I ever', tagline: 'Couple edition: life in general, and “us”.', howTo: ['', '', ''] },
  },
  {
    slug: 'action-ou-verite',
    status: 'soon',
    category: 'classiques',
    duration: 'long',
    levels: ALL,
    bankSize: 0,
    emoji: '🎲',
    tint: '#FBECF1',
    deep: '#B36180',
    fr: { name: 'Action ou Vérité', tagline: 'Tour par tour, avec trois jokers chacun.', howTo: ['', '', ''] },
    en: { name: 'Truth or Dare', tagline: 'Turn by turn, with three jokers each.', howTo: ['', '', ''] },
  },
  {
    slug: 'mr-et-mrs',
    status: 'soon',
    category: 'connaissance',
    duration: 'moyen',
    levels: SOFT,
    bankSize: 0,
    emoji: '💍',
    tint: '#F9F2DE',
    deep: '#9C7E2A',
    fr: { name: 'Mr & Mrs', tagline: 'Le quiz des faits : plat réconfort, première fierté, surnom détesté.', howTo: ['', '', ''] },
    en: { name: 'Mr & Mrs', tagline: 'The facts quiz: comfort food, first pride, hated nickname.', howTo: ['', '', ''] },
  },
  {
    slug: 'le-classement',
    status: 'soon',
    category: 'connaissance',
    duration: 'moyen',
    levels: ALL,
    bankSize: 0,
    emoji: '🏆',
    tint: '#F1F7F9',
    deep: '#5A8B97',
    fr: { name: 'Le classement', tagline: 'Classe cinq envies, l’autre retrouve ton ordre.', howTo: ['', '', ''] },
    en: { name: 'The ranking', tagline: 'Rank five things, your partner guesses your order.', howTo: ['', '', ''] },
  },
  {
    slug: 'echelle-1-10',
    status: 'soon',
    category: 'connaissance',
    duration: 'court',
    levels: SOFT,
    bankSize: 0,
    emoji: '📏',
    tint: '#EEF5ED',
    deep: '#5F8862',
    fr: { name: 'L’échelle de 1 à 10', tagline: 'Un check-in de couple en dix minutes, tout en douceur.', howTo: ['', '', ''] },
    en: { name: 'The 1 to 10 scale', tagline: 'A gentle ten-minute couple check-in.', howTo: ['', '', ''] },
  },
  {
    slug: 'loterie-rendez-vous',
    status: 'soon',
    category: 'action',
    duration: 'court',
    levels: ALL,
    bankSize: 0,
    emoji: '🎟️',
    tint: '#FDF2E8',
    deep: '#B87555',
    fr: { name: 'Loterie de rendez-vous', tagline: 'Une idée de rendez-vous tirée au sort, et une liste à garder.', howTo: ['', '', ''] },
    en: { name: 'Date lottery', tagline: 'A random date idea, and a list to keep.', howTo: ['', '', ''] },
  },
  {
    slug: 'roue-des-defis',
    status: 'soon',
    category: 'action',
    duration: 'court',
    levels: ALL,
    bankSize: 0,
    emoji: '🎡',
    tint: '#F1ECF8',
    deep: '#6E5AA8',
    fr: { name: 'Roue des défis', tagline: 'Un défi, une échéance, une validation par l’autre.', howTo: ['', '', ''] },
    en: { name: 'Challenge wheel', tagline: 'A challenge, a deadline, validated by your partner.', howTo: ['', '', ''] },
  },
  {
    slug: 'mime-ou-dessin',
    status: 'soon',
    category: 'action',
    duration: 'moyen',
    levels: SOFT,
    bankSize: 0,
    emoji: '🎨',
    tint: '#F8EEE9',
    deep: '#9B6B5C',
    fr: { name: 'Mime ou dessin', tagline: 'Des mots à faire deviner, dont quarante rien que sur vous.', howTo: ['', '', ''] },
    en: { name: 'Mime or draw', tagline: 'Words to act out or draw, including forty just about you.', howTo: ['', '', ''] },
  },
  {
    slug: 'cinq-secondes',
    status: 'soon',
    category: 'action',
    duration: 'court',
    levels: ALL,
    bankSize: 0,
    emoji: '⏱️',
    tint: '#F9F2DE',
    deep: '#9C7E2A',
    fr: { name: '5 secondes', tagline: '« Cite 3 choses… » en cinq secondes, et on rit de la panique.', howTo: ['', '', ''] },
    en: { name: '5 seconds', tagline: '“Name 3 things…” in five seconds, and laugh at the panic.', howTo: ['', '', ''] },
  },
];

export const LIVE_GAMES = GAMES.filter((g) => g.status === 'live');

export function getGame(slug: string): GameMeta | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export function gameTexts(g: GameMeta, locale: Locale) {
  return locale === 'en' ? g.en : g.fr;
}

export const CATEGORY_LABELS: Record<Locale, Record<Category, string>> = {
  fr: { classiques: 'Classiques', connaissance: 'Connaissance mutuelle', action: 'Action' },
  en: { classiques: 'Classics', connaissance: 'Mutual knowledge', action: 'Action' },
};

export const DURATION_LABELS: Record<Locale, Record<Duration, string>> = {
  fr: { court: '5 à 10 min', moyen: '15 à 20 min', long: '30 min et plus' },
  en: { court: '5-10 min', moyen: '15-20 min', long: '30+ min' },
};

export const LEVEL_LABELS: Record<Locale, Record<Level, string>> = {
  fr: { leger: 'Léger', profond: 'Profond', coquin: 'Coquin' },
  en: { leger: 'Light', profond: 'Deep', coquin: 'Spicy' },
};
