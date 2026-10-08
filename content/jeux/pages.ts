import type { Locale } from '../../lib/i18n';

/**
 * Textes des pages publiques des jeux (/jeux/<slug>) : titre et description
 * pour le référencement, intro de 150 à 250 mots (paragraphes, **gras**
 * autorisé), FAQ de 3 questions (schema.org FAQPage). Le contenu jouable est
 * dans content/jeux/<slug>.json.
 */
export type GamePageTexts = {
  title: string;
  description: string;
  intro: string[];
  faq: { q: string; a: string }[];
};

export const HUB_TEXTS: Record<Locale, { title: string; description: string; h1: string; lead: string; why: string[]; whyTitle: string; trust: string[] }> = {
  fr: {
    title: 'Jeux de couple à faire à deux : questions, défis, bucket list',
    description:
      'Des jeux de couple gratuits à jouer à deux sur un seul téléphone : Tu préfères, Qui de nous deux, Devine ma réponse, bucket list… Sans compte, avec un niveau léger, profond ou coquin.',
    h1: 'Des jeux de couple à jouer à deux, sur un seul téléphone',
    lead:
      'Un canapé, un téléphone, dix minutes. Chaque jeu se joue **dans la même pièce**, sans compte et sans rien installer : on répond en secret, on passe le téléphone, on découvre les réponses de l’autre.',
    whyTitle: 'Pourquoi jouer ?',
    why: [
      'Les couples qui durent ne sont pas ceux qui ne se disputent jamais : ce sont ceux qui continuent à **se poser des questions**. Un jeu est le moyen le plus simple de le faire sans que ça ressemble à une discussion sérieuse.',
      'Chaque carte est reliée à l’une des [7 dimensions](/dimensions) mesurées par le test MyLoveLab : communication, attachement, langages d’amour, conflits, intimité, confiance, projet commun. Vous riez d’abord, et vous découvrez au passage où vous vous rejoignez et où vous divergez. Pour aller au fond, [le test de couple](/test) prend quinze minutes.',
    ],
    trust: ['🔒 Rien n’est envoyé : prénoms et parties restent sur votre téléphone.', '🙈 La réponse du premier est cachée tant que le téléphone n’a pas changé de mains.', '🌶️ Le niveau Coquin reste suggestif, se refuse sans gêne, et ne s’active qu’après confirmation 18+.'],
  },
  en: {
    title: 'Couple games to play together: questions, dares, bucket list',
    description:
      'Free couple games to play together on a single phone: Would you rather, Which of us, Guess my answer, bucket list… No account, with a light, deep or spicy level.',
    h1: 'Couple games to play together, on a single phone',
    lead:
      'A sofa, one phone, ten minutes. Every game is played **in the same room**, with no account and nothing to install: answer in secret, pass the phone, discover each other’s answers.',
    whyTitle: 'Why play?',
    why: [
      'Couples that last are not the ones who never argue: they are the ones who keep **asking each other questions**. A game is the easiest way to do it without turning it into a serious talk.',
      'Each card is linked to one of the [7 dimensions](/dimensions) measured by the MyLoveLab test: communication, attachment, love languages, conflict, intimacy, trust, shared project. You laugh first, and discover along the way where you meet and where you differ. To go deeper, [the couple test](/test) takes fifteen minutes.',
    ],
    trust: ['🔒 Nothing is sent: names and games stay on your phone.', '🙈 The first answer stays hidden until the phone changes hands.', '🌶️ The Spicy level stays suggestive, can be declined without awkwardness, and only unlocks after an 18+ confirmation.'],
  },
};

export const GAME_PAGES: Record<string, Record<Locale, GamePageTexts>> = {
  'tu-preferes': {
    fr: {
      title: 'Tu préfères en couple : 300 questions pour se découvrir',
      description:
        '300 dilemmes « Tu préfères » à jouer en couple sur un seul téléphone, du plus léger au plus coquin. Chacun choisit en secret, on compare, et les désaccords deviennent des conversations.',
      intro: [
        '« Tu préfères un week-end surprise organisé par l’autre, ou un week-end qu’on planifie ensemble pendant trois semaines ? » Le jeu du **Tu préfères** est le plus vieux jeu de conversation du monde, et il marche encore mieux à deux : derrière chaque dilemme se cache une façon d’aimer, de se reposer, de se disputer ou de rêver.',
        'Ici, il se joue **en mode Duel** : le premier choisit en secret, on passe le téléphone, le second choisit à son tour, puis les deux réponses s’affichent côte à côte. « Pareil ! » ou « Pas pareil », et, quand vous divergez, une question de relance pour comprendre le choix de l’autre. En fin de partie, votre pourcentage d’accord et les trois sujets à creuser ce soir. Pour ceux qui préfèrent parler que voter, le **mode Discussion** affiche une carte à la fois, sans score.',
        'Les 300 dilemmes sont classés en trois niveaux. **Léger** : le quotidien, les vacances, les absurdités. **Profond** : la manière de se réconcilier, les projets, ce qui rassure. **Coquin** : complice et suggestif, jamais explicite, derrière une confirmation 18+. Chaque carte est rattachée à l’une des 7 dimensions du couple mesurées par le test MyLoveLab, et le jeu ne ressort jamais une carte déjà vue sur votre téléphone.',
      ],
      faq: [
        { q: 'Comment jouer à Tu préfères en couple ?', a: 'Sur un seul téléphone, dans la même pièce. Entrez vos deux prénoms, choisissez un niveau et un nombre de cartes. Le premier choisit en secret entre les deux options, passe le téléphone, le second choisit, et les deux réponses apparaissent. Rien n’est envoyé ni enregistré ailleurs que sur votre téléphone.' },
        { q: 'Combien de questions ?', a: '300 dilemmes, répartis en 150 cartes légères, 100 profondes et 50 coquines. Le jeu mémorise les cartes déjà vues sur votre appareil pour ne pas les ressortir : trois parties de 40 cartes d’affilée ne répètent aucun dilemme.' },
        { q: 'Est-ce qu’il y a des questions coquines ?', a: 'Oui, 50 cartes dans le niveau Coquin, qui ne s’active qu’après avoir confirmé que vous avez tous les deux 18 ans ou plus. Elles restent suggestives et complices, jamais explicites, et chaque carte peut être passée sans gêne.' },
      ],
    },
    en: {
      title: 'Would you rather for couples: 300 questions to discover each other',
      description:
        '300 “Would you rather” dilemmas to play as a couple on a single phone, from light to spicy. Each of you picks in secret, you compare, and disagreements become conversations.',
      intro: [
        '“Would you rather a surprise weekend planned by your partner, or a weekend you plan together for three weeks?” **Would you rather** is the oldest conversation game in the world, and it works even better for two: behind every dilemma hides a way of loving, resting, arguing or dreaming.',
        'Here it is played in **Duel mode**: the first player picks in secret, passes the phone, the second picks in turn, then both answers appear side by side. “Same!” or “Not the same”, and, when you differ, a follow-up question to understand your partner’s pick. At the end, your agreement percentage and three topics to dig into tonight. If you would rather talk than vote, **Discussion mode** shows one card at a time, with no score.',
        'The 300 dilemmas come in three levels. **Light**: everyday life, holidays, silly stuff. **Deep**: how you make up, your plans, what reassures you. **Spicy**: playful and suggestive, never explicit, behind an 18+ confirmation. Each card is linked to one of the 7 relationship dimensions measured by the MyLoveLab test, and the game never repeats a card you have already seen on your phone.',
      ],
      faq: [
        { q: 'How do you play Would you rather as a couple?', a: 'On one phone, in the same room. Enter both names, pick a level and a number of cards. The first player chooses between the two options in secret, passes the phone, the second chooses, and both answers appear. Nothing is sent or stored anywhere but your phone.' },
        { q: 'How many questions are there?', a: '300 dilemmas: 150 light, 100 deep and 50 spicy cards. The game remembers the cards already seen on your device so it does not repeat them: three 40-card games in a row never show the same dilemma twice.' },
        { q: 'Are there spicy questions?', a: 'Yes, 50 cards in the Spicy level, which only unlocks after confirming you are both 18 or older. They stay suggestive and playful, never explicit, and any card can be skipped without awkwardness.' },
      ],
    },
  },
  'comme-ci-comme-ca': {
    fr: {
      title: 'Comme ci, comme ça en couple : le jeu des choix instinctifs',
      description:
        '250 paires de mots à trancher en trois secondes, chacun son tour sur le même téléphone, puis la comparaison d’un coup : votre pourcentage de ressemblance et vos désaccords les plus surprenants.',
      intro: [
        'Montagne ou mer ? Grasse matinée ou lever aux aurores ? Régler tout de suite ou laisser retomber ? **Comme ci, comme ça** est la version rafale du Tu préfères : deux mots, **trois secondes**, et un geste du pouce vers la gauche ou la droite. Pas le temps de réfléchir, c’est le but.',
        'Le premier enchaîne toutes les cartes sans jamais voir ses réponses s’afficher. On passe le téléphone, et le second refait **exactement les mêmes cartes, dans le même ordre**. Puis tout se dévoile d’un coup : la liste complète avec les deux réponses, les accords en vert, un bouton pour ne voir que les désaccords, et votre pourcentage de ressemblance. Quarante cartes se jouent en moins de deux minutes par personne.',
        'Les 250 paires couvrent les goûts, les voyages, la maison, la manière d’aimer (mots ou gestes, appel ou message), la manière de se disputer, l’argent sans chiffres, les projets, et, en niveau Coquin, l’ambiance des soirées à deux. C’est le jeu idéal pour commencer une soirée : rapide, drôle, et étonnamment révélateur quand on compare les listes.',
      ],
      faq: [
        { q: 'Comment se joue Comme ci, comme ça ?', a: 'Chaque carte affiche deux options, une à gauche, une à droite. Vous touchez ou faites glisser vers votre choix. Le premier joue toutes les cartes, passe le téléphone, le second joue les mêmes, puis la liste complète des réponses s’affiche avec les accords en vert.' },
        { q: 'À quoi sert le chrono ?', a: 'Il force la réponse instinctive : trois secondes par carte, sinon elle compte comme « sans réponse ». Vous pouvez le désactiver sur l’écran de démarrage si vous préférez prendre votre temps.' },
        { q: 'Est-ce qu’on peut jouer plusieurs fois ?', a: 'Oui : le jeu mémorise les cartes déjà vues sur votre téléphone et en propose d’autres à chaque partie, jusqu’à avoir épuisé les 250 paires, puis il remélange.' },
      ],
    },
    en: {
      title: 'This or that for couples: the gut-choice game',
      description:
        '250 word pairs to settle in three seconds, each in turn on the same phone, then compare everything at once: your similarity score and your most surprising disagreements.',
      intro: [
        'Mountains or sea? Sleeping in or rising at dawn? Sort it out now or let it settle? **This or that** is the rapid-fire version of Would you rather: two words, **three seconds**, and a swipe left or right. No time to think, that is the point.',
        'The first player goes through every card without ever seeing their answers displayed. Pass the phone, and the second player does **exactly the same cards, in the same order**. Then everything is revealed at once: the full list with both answers, agreements in green, a button to see only the disagreements, and your similarity percentage. Forty cards take under two minutes per person.',
        'The 250 pairs cover tastes, travel, home, ways of loving (words or gestures, a call or a message), ways of arguing, money without numbers, plans and, at the Spicy level, the mood of your evenings together. The ideal game to open an evening: fast, funny, and surprisingly revealing once you compare the lists.',
      ],
      faq: [
        { q: 'How is This or that played?', a: 'Each card shows two options, one on the left, one on the right. Tap or swipe towards your pick. The first player plays all the cards, passes the phone, the second plays the same ones, then the full list of answers appears with agreements in green.' },
        { q: 'What is the timer for?', a: 'It forces the gut answer: three seconds per card, otherwise it counts as “no answer”. You can turn it off on the start screen if you would rather take your time.' },
        { q: 'Can we play several times?', a: 'Yes: the game remembers the cards already seen on your phone and offers new ones each time, until the 250 pairs run out, then it reshuffles.' },
      ],
    },
  },
  'qui-de-nous-deux': {
    fr: {
      title: 'Qui de nous deux : 300 questions pour rire de votre couple',
      description:
        '300 affirmations « Qui de nous deux… » à jouer à deux : compte à rebours de trois secondes, chacun pointe du doigt, et le portrait express du couple à la fin.',
      intro: [
        'Qui de nous deux s’endormirait pendant un film qu’il a choisi ? Qui pardonne le plus vite ? Qui a le plus peur qu’on s’éloigne ? **Qui de nous deux** se joue à voix haute et en même temps : une affirmation s’affiche, un compte à rebours de **trois secondes** pour se regarder, puis « Pointez ! ». Chacun désigne du doigt la personne à qui ça ressemble le plus, soi-même ou l’autre.',
        'On enregistre ensuite le verdict sur le téléphone : l’un, l’autre, ou « on s’est pointés tous les deux » quand vous n’êtes pas d’accord. Toutes les cinq cartes, une pause propose une question de relance tirée d’un désaccord récent. En fin de partie : le tableau des points, le pourcentage d’accord, un titre de couple, et le **portrait express** de chacun à partir des affirmations les plus votées.',
        'Les 300 affirmations vont des maladresses et des étourderies aux émotions et aux projets, avec un niveau Coquin suggestif derrière une confirmation 18+. Aucune ne classe une qualité ou un défaut de manière blessante : on rit de ce qu’on est, pas l’un de l’autre.',
      ],
      faq: [
        { q: 'Comment jouer à Qui de nous deux ?', a: 'Posez le téléphone entre vous. Une affirmation apparaît, un compte à rebours de trois secondes démarre, et à zéro chacun pointe du doigt la personne qu’il désigne. Vous notez ensuite le verdict sur l’écran, puis passez à la carte suivante.' },
        { q: 'Que se passe-t-il quand on n’est pas d’accord ?', a: 'Le bouton « On s’est pointés tous les deux » enregistre un désaccord, en précisant si vous vous êtes désignés l’un l’autre ou chacun soi-même. Ces cartes reviennent dans les pauses, avec une question pour en parler.' },
        { q: 'Combien de temps dure une partie ?', a: 'Entre cinq et dix minutes pour vingt cartes. Vous pouvez choisir dix, vingt ou quarante cartes, et le jeu ne ressort jamais une affirmation déjà vue sur votre téléphone.' },
      ],
    },
    en: {
      title: 'Which of us: 300 questions to laugh about your relationship',
      description:
        '300 “Which of us…” statements to play together: a three-second countdown, each of you points, and an express portrait of the couple at the end.',
      intro: [
        'Which of us would fall asleep during a film they chose? Which of us forgives fastest? Which of us is most afraid of drifting apart? **Which of us** is played out loud and at the same time: a statement appears, a **three-second** countdown to look at each other, then “Point!”. Each of you points at the person it fits best, yourself or your partner.',
        'Then you record the verdict on the phone: one, the other, or “we both pointed” when you disagree. Every five cards, a pause offers a follow-up question drawn from a recent disagreement. At the end: the points table, the agreement percentage, a couple title, and each person’s **express portrait** from the most-voted statements.',
        'The 300 statements range from clumsiness and forgetfulness to feelings and plans, with a suggestive Spicy level behind an 18+ confirmation. None of them ranks a quality or a flaw in a hurtful way: you laugh at who you are, not at each other.',
      ],
      faq: [
        { q: 'How do you play Which of us?', a: 'Put the phone between you. A statement appears, a three-second countdown starts, and at zero each of you points at the person you mean. Then you record the verdict on the screen and move to the next card.' },
        { q: 'What happens when we disagree?', a: 'The “We both pointed” button records a disagreement, specifying whether you pointed at each other or each at yourselves. Those cards come back in the pauses, with a question to talk about them.' },
        { q: 'How long is a game?', a: 'Five to ten minutes for twenty cards. You can choose ten, twenty or forty cards, and the game never repeats a statement already seen on your phone.' },
      ],
    },
  },
  'devine-ma-reponse': {
    fr: {
      title: 'Devine ma réponse : le quiz qui mesure à quel point vous vous connaissez',
      description:
        '250 questions à quatre réponses : l’un répond pour lui en secret, l’autre devine. Deux manches, un score de connaissance mutuelle, et les trois choses à retenir sur l’autre.',
      intro: [
        '« Si je gagne une journée libre demain, je fais quoi ? » Quatre réponses possibles, toutes plausibles. Le premier choisit **pour lui-même**, en secret. On passe le téléphone, et le second doit deviner ce qui a été répondu. **Devine ma réponse** est le jeu « tu connais ton partenaire à combien de pour cent », et c’est celui qui ressemble le plus à ce que fait MyLoveLab.',
        'La partie se joue en **deux manches** : d’abord l’un répond et l’autre devine, puis on inverse. À chaque carte, la bonne réponse s’affiche en vert, la supposition en vert si elle est juste, en orange sinon, avec un bouton « Pourquoi ? » qui ouvre une question pour en parler. Une question sur cinq est un bonus qui vaut double. En fin de partie, les deux scores côte à côte, un titre, et « trois choses à retenir » sur chacun.',
        'Les 250 questions couvrent les goûts, les habitudes, les réactions au stress ou aux mauvaises nouvelles, la manière de se sentir aimé, de se disputer et de se réconcilier, l’enfance, les peurs, les rêves, et ce que chacun pense du couple. Le niveau Coquin, derrière une confirmation 18+, parle d’ambiance et de gestes préférés, jamais de façon explicite.',
      ],
      faq: [
        { q: 'Comment se joue Devine ma réponse ?', a: 'Entrez vos prénoms et choisissez un niveau. À chaque question, le premier répond pour lui en secret, passe le téléphone, et le second devine sa réponse parmi les quatre. La partie se joue en deux manches, chacun répond puis devine.' },
        { q: 'Comment est calculé le score ?', a: 'Chaque bonne devinette rapporte un point, deux pour les questions bonus (une sur cinq). Le score de chaque manche est converti en pourcentage : « Léa connaît Max à 80 % ». Le score global est la moyenne des deux manches.' },
        { q: 'Et si on se trompe beaucoup ?', a: 'C’est le but : chaque erreur est une chose que vous ne saviez pas sur l’autre. La fin de partie liste les trois questions ratées pour chacun. Pour comprendre pourquoi vous vous connaissez si bien, ou pas encore, le test de couple MyLoveLab mesure vos 7 dimensions.' },
      ],
    },
    en: {
      title: 'Guess my answer: the quiz that measures how well you know each other',
      description:
        '250 four-answer questions: one answers for themselves in secret, the other guesses. Two rounds, a mutual-knowledge score, and the three things to remember about your partner.',
      intro: [
        '“If I win a free day tomorrow, what do I do?” Four possible answers, all plausible. The first player picks **for themselves**, in secret. Pass the phone, and the second player has to guess what was answered. **Guess my answer** is the “how well do you know your partner” game, and the one closest to what MyLoveLab does.',
        'A game has **two rounds**: first one answers and the other guesses, then you swap. On each card, the right answer shows in green, the guess in green if correct, orange otherwise, with a “Why?” button that opens a question to talk about it. One question in five is a bonus worth double. At the end, both scores side by side, a title, and “three things to remember” about each of you.',
        'The 250 questions cover tastes, habits, reactions to stress or bad news, how you feel loved, how you argue and make up, childhood, fears, dreams, and what each of you thinks about the relationship. The Spicy level, behind an 18+ confirmation, is about mood and favourite gestures, never explicit.',
      ],
      faq: [
        { q: 'How is Guess my answer played?', a: 'Enter your names and pick a level. On each question, the first player answers for themselves in secret, passes the phone, and the second guesses the answer among the four. A game has two rounds, each of you answers then guesses.' },
        { q: 'How is the score calculated?', a: 'Each correct guess is worth one point, two for bonus questions (one in five). Each round’s score becomes a percentage: “Lea knows Max 80%”. The overall score is the average of both rounds.' },
        { q: 'What if we get a lot wrong?', a: 'That is the point: every mistake is something you did not know about your partner. The end screen lists the three missed questions for each of you. To understand why you know each other so well, or not yet, the MyLoveLab couple test measures your 7 dimensions.' },
      ],
    },
  },
  'tu-preferes-pour-toi': {
    fr: {
      title: 'Tu préfères, à la place de ton partenaire : le jeu qui teste si tu connais ses goûts',
      description:
        'Les dilemmes de Tu préfères, mais cette fois on répond à la place de l’autre. Deux manches, un score de connaissance des goûts, et les préférences que vous ignoriez.',
      intro: [
        'Même principe que **Tu préfères**, avec un renversement : le premier choisit sa réponse en secret, et le second doit **deviner ce qu’il a choisi**. Cadeau utile ou cadeau inutile mais drôle ? Qu’on le laisse tranquille quand il est de mauvaise humeur, ou qu’on insiste gentiment ? Quand on se trompe, une question relance la discussion : « Et toi, tu aurais cru quoi ? »',
        'La partie se joue en deux manches, rôles inversés, et se termine par un score de chaque côté : « Léa connaît les goûts de Max à 70 %, Max ceux de Léa à 85 % », un titre, et les trois préférences de l’autre que vous ignoriez. Le jeu puise dans les 300 dilemmes de Tu préfères, complétés par **100 cartes spécifiques** où le « bon » choix pour l’autre est vraiment incertain, ce qui rend la devinette intéressante.',
        'Les deux jeux gardent chacun leur mémoire des cartes vues : jouer ici ne retire aucune carte de vos prochaines parties de Tu préfères, et inversement. Trois niveaux, Léger, Profond, Coquin, le dernier derrière une confirmation 18+.',
      ],
      faq: [
        { q: 'Quelle différence avec Tu préfères ?', a: 'Dans Tu préfères, chacun répond pour soi et on compare. Ici, l’un répond pour soi et l’autre doit deviner sa réponse : on mesure à quel point vous connaissez les goûts de votre partenaire, en deux manches.' },
        { q: 'Est-ce que ce sont les mêmes cartes ?', a: 'Le jeu utilise les 300 dilemmes de Tu préfères plus 100 cartes qui lui sont propres. Les cartes déjà vues sont mémorisées séparément pour chaque jeu, pour que l’un ne vide pas l’autre.' },
        { q: 'Comment est calculé le score ?', a: 'Un point par bonne devinette, converti en pourcentage pour chaque manche, et la moyenne des deux en score global. Pas de bonus ici : toutes les cartes valent pareil.' },
      ],
    },
    en: {
      title: 'Would you rather, on behalf of your partner: the game that tests if you know their tastes',
      description:
        'The Would you rather dilemmas, but this time you answer on behalf of your partner. Two rounds, a taste-knowledge score, and the preferences you did not know about.',
      intro: [
        'Same idea as **Would you rather**, with a twist: the first player picks their answer in secret, and the second has to **guess what they picked**. A useful gift or a useless but funny one? Being left alone in a bad mood, or gently nudged? When you get it wrong, a question restarts the conversation: “And you, what would you have guessed?”',
        'A game has two rounds, roles swapped, and ends with a score on each side: “Lea knows Max’s tastes 70%, Max knows Lea’s 85%”, a title, and the three preferences of your partner you did not know. The game draws on the 300 dilemmas of Would you rather, plus **100 specific cards** where the “right” pick for the other is genuinely uncertain, which makes the guessing interesting.',
        'Both games keep their own memory of seen cards: playing here removes nothing from your next Would you rather games, and vice versa. Three levels, Light, Deep, Spicy, the last behind an 18+ confirmation.',
      ],
      faq: [
        { q: 'How is it different from Would you rather?', a: 'In Would you rather, each of you answers for yourselves and you compare. Here, one answers for themselves and the other has to guess that answer: it measures how well you know your partner’s tastes, over two rounds.' },
        { q: 'Are these the same cards?', a: 'The game uses the 300 dilemmas of Would you rather plus 100 cards of its own. Seen cards are remembered separately for each game, so one does not empty the other.' },
        { q: 'How is the score calculated?', a: 'One point per correct guess, turned into a percentage for each round, and the average of both as the overall score. No bonus here: every card counts the same.' },
      ],
    },
  },
  'bucket-list': {
    fr: {
      title: 'Bucket list de couple : 250 envies à trier, seules les communes s’affichent',
      description:
        'Chacun trie 250 envies à deux en secret : envie, pas pour moi, ou envie et vite. Seules les envies communes apparaissent, et deviennent votre bucket list, avec des cases à cocher.',
      intro: [
        'Dormir une nuit dans un endroit insolite. Passer une journée entière sans écran. Écrire chacun une lettre à ouvrir dans dix ans. La **Bucket list à deux** fonctionne comme une application de rencontre, mais pour les projets : chacun fait défiler les mêmes envies en secret, à droite pour « Envie », à gauche pour « Pas pour moi », vers le haut pour « Envie, et vite ! ».',
        'Puis vient la règle qui change tout : **seules les envies en commun s’affichent**. Les refus de l’un ne sont jamais montrés à l’autre, ni même leur nombre. Personne ne se sent jugé, et chaque match est une vraie bonne nouvelle. Les envies communes rejoignent votre liste, triée par horizon (ce mois-ci, cette année, un jour), avec des cases « Fait » et un champ « Souvenir » pour garder une trace.',
        'Les 250 envies couvrent les expériences, les voyages sans lieu précis, la maison, ce qu’on aimerait apprendre ou créer, les rituels de couple à instaurer, quelques idées un peu folles, et, en niveau Coquin derrière une confirmation 18+, des envies suggestives qui restent dans une section repliée. Aucune n’est coûteuse sans alternative, aucune ne met en danger.',
      ],
      faq: [
        { q: 'Est-ce que mon partenaire voit ce que j’ai refusé ?', a: 'Non. Seules les envies que vous avez toutes les deux choisies s’affichent. Ni les refus, ni leur nombre, n’apparaissent nulle part, pas même dans l’image de partage.' },
        { q: 'Comment on garde la liste ?', a: 'Chaque envie commune va dans « Notre bucket list », sur la page du jeu, avec son horizon. Vous pouvez cocher « Fait » et écrire un souvenir en quelques mots. La liste reste sur votre téléphone, rien n’est envoyé.' },
        { q: 'Et si on n’a aucune envie en commun ?', a: 'Ça arrive sur une petite partie : l’écran propose de recommencer avec d’autres cartes. Avec trente ou cinquante envies, il y a presque toujours plusieurs matchs.' },
      ],
    },
    en: {
      title: 'Couple bucket list: 250 wishes to sort, only the shared ones show up',
      description:
        'Each of you sorts 250 wishes in secret: yes, not for me, or yes and soon. Only the shared wishes appear and become your bucket list, with checkboxes.',
      intro: [
        'Sleep a night somewhere unusual. Spend a whole day with no screens. Each write a letter to open in ten years. The **Bucket list for two** works like a dating app, but for plans: each of you goes through the same wishes in secret, right for “Yes”, left for “Not for me”, up for “Yes, and soon!”.',
        'Then comes the rule that changes everything: **only the shared wishes appear**. One person’s refusals are never shown to the other, not even how many. Nobody feels judged, and every match is genuinely good news. Shared wishes join your list, sorted by horizon (this month, this year, one day), with “Done” boxes and a “Memory” field to keep a trace.',
        'The 250 wishes cover experiences, travel without specific places, home, things to learn or create, couple rituals to start, a few slightly crazy ideas and, at the Spicy level behind an 18+ confirmation, suggestive wishes that stay in a collapsed section. None is expensive without an alternative, none is dangerous.',
      ],
      faq: [
        { q: 'Does my partner see what I refused?', a: 'No. Only the wishes you both chose appear. Neither the refusals nor their number appear anywhere, not even in the share image.' },
        { q: 'How do we keep the list?', a: 'Each shared wish goes into “Our bucket list”, on the game page, with its horizon. You can tick “Done” and write a memory in a few words. The list stays on your phone, nothing is sent.' },
        { q: 'What if we have no shared wish?', a: 'It happens in a short game: the screen offers to start again with other cards. With thirty or fifty wishes, there are almost always several matches.' },
      ],
    },
  },
};

export function getGamePage(slug: string, locale: Locale): GamePageTexts | undefined {
  const p = GAME_PAGES[slug];
  return p ? p[locale] ?? p.fr : undefined;
}
