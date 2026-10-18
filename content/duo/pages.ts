import type { Locale } from '../../lib/i18n';

/**
 * Textes de la page publique /duo (présentation du Mode Duo) et des pages
 * /compte et /duo/rejoindre. Contenu éditorial : ici, pas dans les composants.
 */
export type DuoPageTexts = {
  title: string;
  description: string;
  kicker: string;
  h1: string;
  lead: string;
  stepsTitle: string;
  steps: { title: string; text: string }[];
  sharedTitle: string;
  shared: string[];
  privateTitle: string;
  privateList: string[];
  whyTitle: string;
  why: string[];
  dataTitle: string;
  data: string[];
  faqTitle: string;
  faq: { q: string; a: string }[];
  ctaTitle: string;
  ctaText: string;
};

export const DUO_PAGE: Record<Locale, DuoPageTexts> = {
  fr: {
    title: 'Mode Duo : deux comptes reliés pour avancer à deux',
    description:
      'Relie ton compte MyLoveLab à celui de ton ou ta partenaire : météo du jour de chacun, question du jour révélée à deux, petites pensées, progression et dates partagées. Gratuit, par code ou QR code.',
    kicker: 'Mode Duo',
    h1: 'Deux comptes, un seul couple',
    lead:
      'Jusqu’ici, MyLoveLab se vivait chacun de son côté. Le **Mode Duo** relie vos deux comptes : vous gardez chacun votre programme, et vous partagez ce qui fait du bien à deux. Rien de plus, rien de moins.',
    stepsTitle: 'Comment ça marche',
    steps: [
      { title: 'Crée ton compte', text: 'Un prénom, un e-mail, un mot de passe. Une minute, gratuit. Le test et le programme restent utilisables sans compte.' },
      { title: 'Invite ton ou ta partenaire', text: 'Tu reçois un code à 6 caractères, un lien et un QR code. Envoie-les comme tu veux. Le code est valable 7 jours.' },
      { title: 'Vous êtes reliés', text: 'Dès que l’autre entre le code, votre espace Duo s’ouvre pour vous deux. Chacun depuis son téléphone, au même moment ou pas.' },
    ],
    sharedTitle: 'Ce que vous partagez',
    shared: [
      '🌤️ **La météo du jour**, chacun la sienne : « serein·e », « ça va », « à plat ». L’autre la voit, sans commentaire.',
      '💬 **La question du jour**, la même pour vous deux. Vous répondez chacun de votre côté ; les réponses s’affichent quand vous avez répondu tous les deux.',
      '❤️ **Les pensées** : un cœur, « tu me manques », « merci pour hier », ou un petit mot. Une seconde pour l’envoyer.',
      '🔥 **Votre progression** : série, niveaux, dernière session. Et si vous l’acceptez, vos scores du test côte à côte, dimension par dimension : « Vos deux regards ».',
      '📅 **Vos dates importantes**, réunies dans un seul calendrier. Chaque date peut rester privée si tu le souhaites.',
    ],
    privateTitle: 'Ce qui reste privé',
    privateList: [
      '🔒 Tes réponses détaillées au test et aux exercices du programme.',
      '🔒 Ton carnet (idées cadeaux, notes, envies).',
      '🔒 Ta photo de profil, qui ne quitte jamais ton appareil.',
      '🔒 Ta météo passée au jour le jour n’est visible que sur les 7 derniers jours.',
    ],
    whyTitle: 'Pourquoi un mode à deux',
    why: [
      'Dans un couple, ce ne sont pas les grandes déclarations qui font la différence, mais les **petits signes réguliers** : savoir comment l’autre se sent aujourd’hui, répondre à une même question, envoyer une pensée au milieu de la journée. Les travaux de John Gottman sur les « tentatives de connexion » montrent que c’est la fréquence de ces micro-gestes qui prédit le mieux la solidité d’une relation.',
      'Le Mode Duo n’ajoute pas de pression : pas de score de couple, pas de classement, pas de notification culpabilisante. Il crée seulement des **occasions de se parler**, que vous saisissez quand vous voulez.',
      'Et vos deux regards sur la relation, mis côte à côte, sont souvent une révélation : là où l’un voit un point fort, l’autre voit parfois un sujet. Ce n’est pas un verdict, c’est **un début de conversation**.',
    ],
    dataTitle: 'Et vos données ?',
    data: [
      'Le compte est **facultatif**. Sans lui, tout reste dans ton navigateur comme aujourd’hui.',
      'Avec un compte, seules les données partagées listées ci-dessus sont enregistrées sur nos serveurs, **hébergés dans l’Union européenne** (Supabase, région Francfort ou Paris). Ton mot de passe est stocké sous forme chiffrée.',
      'Chaque donnée n’est lisible que par vous deux. Tu peux te **délier** à tout moment, ou **supprimer ton compte** en un clic : tout ce qui t’appartient disparaît de nos serveurs.',
      'Une **sauvegarde** quotidienne de ton test et de ton programme est faite sur ton compte, pour les retrouver si tu changes de téléphone. Elle n’est jamais partagée avec ton ou ta partenaire.',
    ],
    faqTitle: 'Questions fréquentes',
    faq: [
      {
        q: 'Est-ce que mon ou ma partenaire voit mes réponses au test ?',
        a: 'Non. Il ou elle voit seulement tes **scores par dimension** (de 0 à 100), et seulement si tu laisses l’option « Partager mes scores du test » activée. Jamais tes réponses question par question, jamais tes exercices.',
      },
      {
        q: 'Faut-il avoir fait le test pour utiliser le Mode Duo ?',
        a: 'Non. La météo, la question du jour et les pensées fonctionnent sans le test. Le test sert à la comparaison « Vos deux regards » et au programme.',
      },
      {
        q: 'On n’est pas sur le même téléphone, ni au même endroit. Ça marche ?',
        a: 'Oui, c’est fait pour. Chacun utilise son propre appareil. Les **jeux à deux** sur un seul téléphone restent accessibles sans compte, et des jeux à distance arriveront plus tard dans le Mode Duo.',
      },
      {
        q: 'Que se passe-t-il si on se sépare ou si l’un de nous veut arrêter ?',
        a: 'Chacun peut se **délier** depuis ses réglages : ses réponses et pensées partagées sont retirées du duo, et chacun garde son compte et ses données personnelles. On peut aussi supprimer complètement son compte.',
      },
      {
        q: 'Est-ce payant ?',
        a: 'Non. MyLoveLab est en bêta et le Mode Duo est **gratuit**, comme le test, le programme et les jeux.',
      },
    ],
    ctaTitle: 'Prêts à relier vos deux comptes ?',
    ctaText: 'Une minute pour créer ton compte, un code à envoyer, et votre espace Duo s’ouvre.',
  },
  en: {
    title: 'Duo mode: two linked accounts to grow together',
    description:
      'Link your MyLoveLab account to your partner’s: each one’s daily weather, a question of the day revealed to both, little thoughts, shared progress and dates. Free, by code or QR code.',
    kicker: 'Duo mode',
    h1: 'Two accounts, one couple',
    lead:
      'Until now, MyLoveLab was something you did on your own. **Duo mode** links your two accounts: you each keep your own program, and you share what feels good to share. Nothing more, nothing less.',
    stepsTitle: 'How it works',
    steps: [
      { title: 'Create your account', text: 'A first name, an email, a password. One minute, free. The test and the program still work without an account.' },
      { title: 'Invite your partner', text: 'You get a 6-character code, a link and a QR code. Send them any way you like. The code is valid for 7 days.' },
      { title: 'You are linked', text: 'As soon as they enter the code, your Duo space opens for both of you. Each from your own phone, at the same time or not.' },
    ],
    sharedTitle: 'What you share',
    shared: [
      '🌤️ **The weather of the day**, each your own: “at peace”, “okay”, “drained”. The other sees it, without comment.',
      '💬 **The question of the day**, the same for both. You each answer on your own; the answers appear once you have both answered.',
      '❤️ **Thoughts**: a heart, “I miss you”, “thank you for yesterday”, or a little note. One second to send.',
      '🔥 **Your progress**: streak, levels, last session. And if you agree, your test scores side by side, dimension by dimension: “Your two perspectives”.',
      '📅 **Your important dates**, gathered in one calendar. Any date can stay private if you wish.',
    ],
    privateTitle: 'What stays private',
    privateList: [
      '🔒 Your detailed answers to the test and to the program exercises.',
      '🔒 Your notebook (gift ideas, notes, wishes).',
      '🔒 Your profile photo, which never leaves your device.',
      '🔒 Your past weather is only visible over the last 7 days.',
    ],
    whyTitle: 'Why a mode for two',
    why: [
      'In a couple, it is not the grand declarations that make the difference, but the **small regular signs**: knowing how the other feels today, answering the same question, sending a thought in the middle of the day. John Gottman’s work on “bids for connection” shows that the frequency of these micro-gestures is the best predictor of a relationship’s strength.',
      'Duo mode adds no pressure: no couple score, no ranking, no guilt-tripping notification. It only creates **opportunities to talk**, which you take whenever you want.',
      'And your two views of the relationship, placed side by side, are often a revelation: where one sees a strength, the other sometimes sees a topic. It is not a verdict, it is **the start of a conversation**.',
    ],
    dataTitle: 'And your data?',
    data: [
      'The account is **optional**. Without it, everything stays in your browser as it does today.',
      'With an account, only the shared data listed above is stored on our servers, **hosted in the European Union** (Supabase, Frankfurt or Paris region). Your password is stored in encrypted form.',
      'Each piece of data can only be read by the two of you. You can **unlink** at any time, or **delete your account** in one click: everything that belongs to you disappears from our servers.',
      'A daily **backup** of your test and program is made on your account, so you can get them back if you change phones. It is never shared with your partner.',
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      {
        q: 'Does my partner see my test answers?',
        a: 'No. They only see your **scores per dimension** (from 0 to 100), and only if you leave the “Share my test scores” option on. Never your question-by-question answers, never your exercises.',
      },
      {
        q: 'Do I need to have taken the test to use Duo mode?',
        a: 'No. The weather, the question of the day and the thoughts work without the test. The test is used for the “Your two perspectives” comparison and for the program.',
      },
      {
        q: 'We are not on the same phone, nor in the same place. Does it work?',
        a: 'Yes, that is the point. Each of you uses your own device. The **games for two** on a single phone remain available without an account, and remote games will come later in Duo mode.',
      },
      {
        q: 'What happens if we break up or one of us wants to stop?',
        a: 'Either of you can **unlink** from your settings: your shared answers and thoughts are removed from the duo, and each of you keeps your account and personal data. You can also delete your account entirely.',
      },
      {
        q: 'Is it paid?',
        a: 'No. MyLoveLab is in beta and Duo mode is **free**, like the test, the program and the games.',
      },
    ],
    ctaTitle: 'Ready to link your two accounts?',
    ctaText: 'One minute to create your account, one code to send, and your Duo space opens.',
  },
};

export const ACCOUNT_PAGE: Record<Locale, { title: string; h1: string; sub: string; back: string }> = {
  fr: {
    title: 'Mon compte',
    h1: 'Mon compte MyLoveLab',
    sub: 'Un compte sert à relier ton programme à celui de ton ou ta partenaire (Mode Duo) et à sauvegarder tes données.',
    back: 'Retour à l’accueil',
  },
  en: {
    title: 'My account',
    h1: 'My MyLoveLab account',
    sub: 'An account is used to link your program to your partner’s (Duo mode) and to back up your data.',
    back: 'Back to home',
  },
};

export const JOIN_PAGE: Record<Locale, { title: string; h1: string; sub: string; back: string; more: string }> = {
  fr: {
    title: 'Rejoindre mon duo',
    h1: 'Rejoindre mon duo',
    sub: 'Ton ou ta partenaire t’a envoyé un code ? Entre-le ici pour relier vos deux comptes.',
    back: 'Retour à l’accueil',
    more: 'Qu’est-ce que le Mode Duo ?',
  },
  en: {
    title: 'Join my duo',
    h1: 'Join my duo',
    sub: 'Did your partner send you a code? Enter it here to link your two accounts.',
    back: 'Back to home',
    more: 'What is Duo mode?',
  },
};
