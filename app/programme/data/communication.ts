import type { LevelData } from '../lib/types';

const CAV = ['Critique', 'Mépris', 'Défensive', 'Repli'];

/**
 * Dimension Communication et écoute — 10 niveaux.
 * Niveau 1 entièrement rédigé, niveaux 2-10 indexés (à compléter ultérieurement).
 * Contenu extrait verbatim de la maquette myrelation_webapp 5.html.
 */
export const communicationLevels: LevelData[] = [
  {
    n: 1,
    title: 'repérer tes 4 cavaliers',
    phase: 'Comprendre',
    palier: 'Fondations',
    ready: true,
    recap: [
      'Les 4 cavaliers de Gottman et leur fonction',
      "Ton cavalier dominant et ce qu'il protège",
      'La distinction critique et reproche',
      'Les formes subtiles du mépris',
    ],
    sessions: [
      {
        id: '1.1',
        kind: 'learn',
        title: 'Découvrir les 4 cavaliers',
        intro:
          "Aujourd'hui tu apprends à reconnaître les 4 comportements qui abîment un couple, et à repérer le tien.",
        action:
          "Aujourd'hui, repère une seule fois où un des 4 cavaliers passe dans une conversation, et nomme-le dans ta tête.",
        cards: [
          {
            type: 'capsule',
            kicker: 'Apprendre',
            html:
              "Il y a 50 ans, John et Julie Gottman ont filmé des milliers de couples. Après 5 minutes d'observation d'une dispute, ils prédisaient à <b>93 pour cent</b> si le couple allait se séparer.<ul><li><b>La critique</b>, attaquer la personne plutôt que le comportement</li><li><b>Le mépris</b>, ridiculiser, sarcasme, lever les yeux</li><li><b>La défensive</b>, se justifier, retourner la faute</li><li><b>Le repli</b>, se taire, sortir, se déconnecter</li></ul>",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: CAV,
            answer: 'Critique',
            prompt: '"Tu es vraiment égoïste, tu ne penses qu\'à toi."',
            note: 'Une critique attaque la personne entière.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: CAV,
            answer: 'Mépris',
            prompt:
              '(lève les yeux au ciel) "Mais bien sûr, comme d\'habitude c\'est encore toi qui as raison."',
            note: 'Sarcasme et non-verbal méprisant.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: CAV,
            answer: 'Défensive',
            prompt: '"Mais c\'est pas ma faute, c\'est toi qui avais oublié de me dire."',
            note: 'Refus de responsabilité, contre-attaque.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: CAV,
            answer: 'Repli',
            prompt: '(sort de la pièce sans répondre, met ses écouteurs)',
            note: 'Déconnexion totale, le repli.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: CAV,
            answer: 'Critique',
            prompt: '"Tu ne fais jamais rien dans cette maison, c\'est dingue."',
            note: 'Le jamais généralise et attaque la personne entière.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: CAV,
            answer: 'Mépris',
            prompt: '(petit rire) "Toi, gérer un budget ? Laisse tomber."',
            note: 'Rabaissement et sentiment de supériorité.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: [
              "Lever les yeux quand l'autre parle",
              "Dire calmement, quand tu rentres tard je m'inquiète",
              'Se justifier en boucle sans écouter',
              'Sortir en claquant la porte',
            ],
            answer: "Dire calmement, quand tu rentres tard je m'inquiète",
            prompt: "Lequel n'est pas un cavalier ?",
            note:
              "Exprimer un besoin posément, c'est la voie de sortie, pas un cavalier.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Vrai', 'Faux'],
            answer: 'Vrai',
            prompt:
              "Vrai ou faux, tout couple a des cavaliers qui passent, c'est leur fréquence et l'absence de réparation qui prédisent la rupture.",
            note:
              "C'est l'installation chronique sans réparation qui fait la différence.",
          },
          {
            type: 'select',
            kicker: "S'observer",
            q: "La dernière fois que «p» t'a ⟨frustrée|frustré⟩, quel cavalier as-tu fait ?",
            opts: [
              "J'ai critiqué, attaqué sa personne",
              "J'ai eu un comportement méprisant",
              "Je me suis ⟨défendue|défendu⟩, j'ai retourné la faute",
              "Je me suis ⟨repliée|replié⟩, silence, sortie",
              'Plusieurs à la fois',
              'Aucun, une autre réaction',
            ],
            note:
              "Pas de jugement, c'est de l'observation. Tout le monde a son cavalier favori.",
          },
          {
            type: 'commit',
            kicker: "S'engager",
            q: "Ta mission d'aujourd'hui.",
            scenario:
              "Ta seule mission, c'est d'observer. Repère les moments où un des 4 cavaliers passe, avec «p» mais aussi au travail, en famille. Rien d'autre à faire que remarquer.",
            label: "Je vais observer aujourd'hui",
          },
        ],
        closing:
          "Avant aujourd'hui, ces 4 cavaliers étaient peut-être invisibles. Maintenant ils sont nommés. C'est la première étape pour s'en libérer.",
        memo: {
          tag: 'communication 1.1',
          title: 'Les 4 cavaliers, prédicteurs du divorce',
          e:
            "Gottman a identifié 4 comportements qui prédisent à 93 pour cent la séparation, après 5 min d'observation.",
          a:
            "Nomme-les dans ta tête quand ils passent. Critique, mépris, défensive, repli.",
          p:
            "Penser que c'est seulement ton partenaire qui les fait. Tout le monde a son cavalier favori.",
        },
      },
      {
        id: '1.2',
        kind: 'learn',
        title: 'Mon cavalier dominant',
        intro:
          "On creuse ton cavalier dominant et ce qu'il protège chez toi.",
        action:
          "Aujourd'hui, quand tu sens monter ton cavalier dominant, nomme-le dans ta tête, sans rien changer d'autre.",
        cards: [
          {
            type: 'capsule',
            kicker: 'Apprendre',
            html:
              "Avoir un cavalier ne fait pas de toi quelqu'un de mauvais, tout le monde en a au moins un.<br><br>Ce qui prédit la rupture, ce n'est pas l'apparition occasionnelle d'un cavalier. C'est sa <b>présence régulière</b>, surtout le mépris, et l'absence de réparation après.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['1', '2', '3', '4'],
            answer: '4',
            scenario:
              "Lui : tu pourrais ranger tes affaires de temps en temps ? Elle : tu es vraiment chiant, c'est toujours toi qui me fais des reproches. Lui : (soupire, lève les yeux) on ne peut rien te dire. Elle : OK, je sors. (claque la porte)",
            prompt: 'Combien de cavaliers dans cet échange ?',
            note: 'Critique, défensive, mépris, repli. Les 4 en 30 secondes.',
          },
          {
            type: 'qcm',
            kicker: 'Analyser',
            opts: [
              'Un besoin non dit et de la déception',
              'De la méchanceté pure',
              'Rien, juste un caractère',
              "De l'indifférence",
            ],
            answer: 'Un besoin non dit et de la déception',
            prompt:
              "Derrière une critique, qu'est-ce qui se cache le plus souvent ?",
            note: 'Sous le cavalier, presque toujours un besoin ou une peur.',
          },
          {
            type: 'qcm',
            kicker: 'Analyser',
            opts: [
              'De se sentir submergé, débordé émotionnellement',
              'De gagner la dispute',
              "De faire plaisir à l'autre",
              'De montrer sa joie',
            ],
            answer: 'De se sentir submergé, débordé émotionnellement',
            prompt: 'Le repli protège surtout de quoi ?',
            note: 'Le repli, souvent une protection contre la surcharge.',
          },
          {
            type: 'select',
            kicker: 'Analyser',
            q:
              'Dans une dispute qui revient souvent, tu te reconnais dans quel rôle ?',
            opts: [
              'La personne qui critique, qui pointe les défauts',
              'La personne qui méprise, qui blesse par le ton',
              'La personne qui se défend, qui retourne la faute',
              'La personne qui se replie, se ferme, sort',
            ],
            note: 'Ton rôle au moment où ça monte.',
          },
          {
            type: 'text',
            kicker: "S'observer",
            q: "Quand tu fais ton cavalier, qu'est-ce que tu essaies de protéger en toi ?",
            placeholder: "J'essaie de protéger...",
            starters: ["J'essaie de protéger...", "J'ai peur que...", 'Je me sens...'],
          },
          {
            type: 'slider',
            kicker: "S'observer",
            q: 'En ce moment, à quel point ton cavalier dominant revient souvent ?',
            note: "Plus c'est haut, plus ce niveau te sera utile.",
          },
          {
            type: 'commit',
            kicker: "S'engager",
            q: "Une seule chose aujourd'hui.",
            scenario:
              "Quand tu sens monter ton cavalier dominant, ne change rien à ton comportement. Juste, dans ta tête, dis : tiens, voilà mon cavalier. Juste nommer.",
            label: 'Je vais le nommer dans ma tête',
          },
        ],
        closing:
          "Beaucoup de gens passent des années à blâmer leur partenaire sans jamais regarder leur propre cavalier. Toi, tu viens de le faire.",
        memo: {
          tag: 'communication 1.2',
          title: 'Mon cavalier protège quelque chose',
          e: "Ton cavalier dominant n'est pas un défaut, c'est une protection.",
          a: "Quand il monte, demande-toi 3 secondes : qu'est-ce que je protège là ?",
          p: "Vouloir l'éliminer sans comprendre ce qu'il protège. Il reviendra plus fort.",
        },
      },
      {
        id: '1.3',
        kind: 'learn',
        title: 'Critique ou reproche',
        intro:
          "Une distinction que beaucoup de couples mettent des années à comprendre.",
        action:
          "Aujourd'hui, repère une fois où tu allais lancer une critique, et choisis de ne rien dire dans le moment pour y revenir mieux préparée.",
        cards: [
          {
            type: 'capsule',
            kicker: 'Apprendre',
            html:
              "Le problème, ce n'est pas d'exprimer une insatisfaction, c'est la manière.<br><br><b>Une critique</b> attaque la personne : tu es égoïste, tu ne fais jamais rien.<br><b>Un reproche</b> parle d'un comportement et de ton ressenti : quand tu prends le dernier yaourt sans demander, je me sens invisible.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Critique', 'Reproche'],
            answer: 'Critique',
            prompt: '"Tu n\'as aucune empathie."',
            note: "Attaque de l'être.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Critique', 'Reproche'],
            answer: 'Reproche',
            prompt: '"Quand tu rentres tard sans prévenir, je me sens mise de côté."',
            note: 'Comportement précis plus ressenti.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Critique', 'Reproche'],
            answer: 'Critique',
            prompt: '"Tu es toujours en retard, c\'est insupportable."',
            note: "Toujours généralise, insupportable attaque l'être.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Critique', 'Reproche'],
            answer: 'Reproche',
            prompt:
              '"Je suis ⟨frustrée|frustré⟩ que la vaisselle ne soit pas faite alors qu\'on en avait parlé hier."',
            note: 'Fait précis plus ressenti.',
          },
          {
            type: 'qcm',
            kicker: 'Analyser',
            opts: [
              'Je trouve que tu travailles trop, tu es accro.',
              "Cette semaine, on n'a pas eu un dîner sans que tu regardes ton téléphone, j'ai eu le sentiment d'être seule.",
              'Ton travail passe avant moi.',
            ],
            answer:
              "Cette semaine, on n'a pas eu un dîner sans que tu regardes ton téléphone, j'ai eu le sentiment d'être seule.",
            prompt:
              'Meilleure reformulation de "tu es complètement obsédé par ton boulot" en reproche ?',
            note:
              "Comportement précis, période, ressenti, aucune attaque de l'être.",
          },
          {
            type: 'qcm',
            kicker: 'Analyser',
            opts: [
              'Comportement précis plus mon ressenti',
              'Jugement sur sa personne plus un exemple',
              'Tout ce que je lui reproche depuis 6 mois',
              'Un silence puis une pique',
            ],
            answer: 'Comportement précis plus mon ressenti',
            prompt: "Quelle est la bonne structure d'un reproche ?",
            note: 'Quand tu fais X, je me sens Y.',
          },
          {
            type: 'text',
            kicker: "S'observer",
            q:
              'Une critique récente sur sa personne, comment la reformuler en reproche ? Ta frustration reste valide.',
            placeholder: 'Quand tu... je me sens...',
            starters: ['Quand tu...', 'Je me sens...', "J'ai eu le sentiment de..."],
          },
          {
            type: 'commit',
            kicker: "S'engager",
            q: "Aujourd'hui.",
            scenario:
              "Repère une fois où tu allais lancer une critique. Pas besoin de la reformuler. Juste te dire : là j'allais critiquer, et choisir de ne rien dire dans le moment. Tu reviendras sur le sujet plus tard, mieux préparée.",
            label: 'Je repère et je désamorce une fois',
          },
        ],
        closing:
          "C'est ce qui fait qu'une conversation difficile nourrit ton couple ou le mine.",
        memo: {
          tag: 'communication 1.3',
          title: "Critique ou reproche, l'écart est immense",
          e:
            "Une critique attaque la personne. Un reproche pointe un comportement et un ressenti.",
          a: "Avant une frustration : j'attaque qui il est, ou ce qu'il a fait ?",
          p:
            "Croire que c'est qu'une question de mots. La critique blesse l'identité.",
        },
      },
      {
        id: '1.4',
        kind: 'learn',
        title: 'Reconnaître le mépris',
        intro:
          'Le mépris est le cavalier le plus prédictif du divorce. On apprend à le voir, même subtil.',
        action:
          "Aujourd'hui, si tu sens monter du mépris, soupir, levée d'yeux, sarcasme, prends 3 secondes pour respirer avant de répondre.",
        cards: [
          {
            type: 'capsule',
            kicker: 'Apprendre',
            html:
              "Le mépris, c'est traiter son partenaire avec un sentiment de supériorité.<br><br>Ses formes : sarcasme, lever les yeux, imiter avec dérision, ton condescendant, insultes même légères, comparaisons défavorables.<br><br>Un couple où le mépris est régulier a <b>81 pour cent</b> de risque de divorce dans les 6 ans. Il n'est jamais bénin.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Oui, du mépris', 'Non'],
            answer: 'Oui, du mépris',
            prompt:
              "Tu regardes ton téléphone et tu soupires pendant qu'il parle.",
            note: 'Désintérêt non verbal plus soupir.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Oui, du mépris', 'Non'],
            answer: 'Non',
            prompt:
              "Tu n'as pas répondu à son message parce que tu étais occupée.",
            note: "C'est de l'indisponibilité, pas du mépris.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Oui, du mépris', 'Non'],
            answer: 'Oui, du mépris',
            prompt: '"Tu sais, ton meilleur ami, lui, il aurait jamais fait ça."',
            note: 'Comparaison défavorable.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: ['Oui, du mépris', 'Non'],
            answer: 'Oui, du mépris',
            prompt:
              "Tu l'imites avec une voix ridicule quand tu racontes ce qu'il a dit.",
            note: 'Imitation moqueuse, du mépris.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: [
              "Il communique du dégoût et de la supériorité, il détruit l'estime",
              'Il fait juste plus de bruit',
              'Il est plus rare que les autres',
              'Il ne concerne que les hommes',
            ],
            answer:
              "Il communique du dégoût et de la supériorité, il détruit l'estime",
            prompt: 'Pourquoi le mépris est-il le plus dangereux ?',
            note: '81 pour cent de risque de divorce dans les 6 ans.',
          },
          {
            type: 'multi',
            kicker: 'Analyser',
            q: 'Sur les 30 derniers jours, lesquels t\'ont traversée ?',
            opts: [
              "Soupir, levée d'yeux quand il parle",
              'Sarcasme ou ironie blessante',
              'Imitation moqueuse',
              'Ton condescendant',
              'Comparaison défavorable',
              'Aucun',
            ],
            note: 'Observation, sans jugement. Le mépris peut être très subtil.',
          },
          {
            type: 'multi',
            kicker: 'Analyser',
            q: 'Et de la part de «p», sur 30 jours ?',
            opts: [
              "Soupir, levée d'yeux quand je parle",
              'Sarcasme ou ironie blessante',
              'Imitation moqueuse',
              'Ton condescendant',
              'Comparaison défavorable',
              'Aucun',
            ],
            note: 'Pas pour blâmer. Pour voir ce qui circule, dans les deux sens.',
          },
          {
            type: 'commit',
            kicker: "S'engager",
            q: "Aujourd'hui.",
            scenario:
              "Si tu sens monter du mépris, soupir, levée d'yeux, sarcasme, prends 3 secondes pour respirer avant de répondre. Pas obligée de changer ta réaction. Juste, ralentir.",
            label: 'Je prends 3 secondes avant de répondre',
          },
        ],
        closing:
          "Le mépris se glisse dans des gestes minuscules. En l'identifiant, tu fais 80 pour cent du travail pour le faire reculer.",
        memo: {
          tag: 'communication 1.4',
          title: 'Le mépris, le plus dangereux des cavaliers',
          e: 'Le mépris régulier prédit le divorce à 81 pour cent dans les 6 ans.',
          a:
            "Repère les formes subtiles. Soupir, levée d'yeux, ton condescendant, comparaisons.",
          p:
            "Croire qu'un sarcasme bon enfant ne compte pas. Il érode l'estime de l'autre.",
        },
      },
      {
        id: '1.5',
        kind: 'learn',
        title: 'Bilan et engagement',
        intro: 'On consolide tout le niveau avant le quiz de validation.',
        action:
          'Cette semaine, garde une seule micro-habitude, celle que tu as choisie, jusqu\'au quiz et au-delà.',
        cards: [
          {
            type: 'capsule',
            kicker: 'Apprendre',
            html:
              "Ce que tu sais maintenant et que tu ne savais pas il y a 5 jours : les 4 cavaliers, ton cavalier dominant, sa fonction protectrice, la distinction critique et reproche, les visages du mépris.",
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: [
              'Critique, défensive, mépris, repli',
              'Mépris, repli, critique, défensive',
              'Critique, mépris, défensive, repli',
              'Repli, critique, mépris, défensive',
            ],
            answer: 'Critique, défensive, mépris, repli',
            scenario:
              "Marc : tu m'as encore laissé tout faire, tu penses qu'à toi. Sophie : je t'avais prévenu, tu ne m'écoutes jamais. Marc : (soupire, lève les yeux) c'est moi qui n'écoute pas. Sophie : (va dans la chambre, ferme la porte)",
            prompt: "Identifie l'escalade des cavaliers dans l'ordre.",
            note: 'Une escalade classique des 4 cavaliers en 4 répliques.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: CAV,
            answer: 'Mépris',
            prompt: 'Rappel, quel cavalier est le plus prédictif du divorce ?',
            note: 'Le mépris, 81 pour cent dans les 6 ans.',
          },
          {
            type: 'qcm',
            kicker: 'Reconnaître',
            opts: [
              'La reconnaître et ne rien dire dans le moment, pour y revenir mieux préparée',
              'La lancer, il faut dire les choses',
              'Se taire pour toujours',
              'Faire comme si de rien n\'était',
            ],
            answer:
              'La reconnaître et ne rien dire dans le moment, pour y revenir mieux préparée',
            prompt:
              'Au niveau 1, la meilleure attitude quand une critique monte ?',
            note: 'Voir et désamorcer. La reformulation viendra plus tard.',
          },
          {
            type: 'multi',
            kicker: "S'observer",
            q: "Qu'est-ce que tu retiens le plus ? (3 max)",
            opts: [
              'Je vois ce que je fais en conflit',
              'Je comprends mieux nos patterns toxiques',
              'Je me sens moins coupable, c\'est commun',
              'J\'ai envie d\'apprendre à les changer',
              'Je vois le cavalier que je fais en boucle',
              'C\'est plus sérieux que je pensais',
            ],
          },
          {
            type: 'select',
            kicker: "S'engager",
            q: 'Choisis une micro-habitude à garder cette semaine.',
            opts: [
              'Repérer mes cavaliers, sans rien changer encore',
              'Quand une critique monte, 3 secondes pour respirer',
              'Une fois par jour, exprimer une frustration en reproche',
              'Observer le mépris dans le couple, des deux côtés',
            ],
            note: 'Cette habitude active un rappel quotidien pendant 7 jours.',
          },
          {
            type: 'slider',
            kicker: "S'observer",
            q: 'À quel point tu te sens à l\'aise avec ce qui a été vu ?',
            note:
              'En dessous de 6, relis tes mémos ce soir. Pas de pression, juste de la préparation.',
          },
        ],
        closing:
          'Tu as terminé les 5 sessions d\'apprentissage du niveau 1. Demain, le quiz de validation marque le passage au niveau 2.',
        memo: {
          tag: 'communication 1.5',
          title: 'La conscience précède le changement',
          e:
            'Tu ne peux pas changer ce que tu ne vois pas. Voir tes patterns est déjà la moitié du travail.',
          a: 'Garde une micro-habitude facile. Une seule, qui devient automatique.',
          p:
            "Vouloir tout changer d'un coup. Le meilleur moyen d'abandonner en 10 jours.",
        },
      },
      {
        id: '1.6',
        kind: 'quiz',
        title: 'Quiz de validation du niveau 1',
        intro:
          "Tu as terminé les 5 sessions du niveau 1. 10 questions pour t'assurer que tout est bien ancré. Si tu rates, on revoit ensemble, sans pression.",
        cards: [
          {
            type: 'qcm',
            score: 1,
            opts: ['3', '4', '5', '6'],
            answer: '4',
            prompt: 'Combien de cavaliers Gottman a-t-il identifiés ?',
            note: '4 : critique, mépris, défensive, repli.',
          },
          {
            type: 'qcm',
            score: 1,
            opts: CAV,
            answer: 'Mépris',
            prompt: 'Quel cavalier est le plus prédictif du divorce ?',
            note: 'Le mépris, 81 pour cent de risque dans les 6 ans.',
          },
          {
            type: 'qcm',
            score: 1,
            opts: CAV,
            answer: 'Défensive',
            scenario:
              "Anna : tu as encore oublié de sortir les poubelles. Léo : mais bien sûr, comme d'habitude c'est moi qui oublie tout selon toi.",
            prompt: 'Quel cavalier joue Léo ?',
            note: 'La défensive, il se défend en contre-attaquant.',
          },
          {
            type: 'qcm',
            score: 1,
            opts: [
              'Tu es vraiment insensible.',
              'Quand tu pars sans dire au revoir le matin, je me sens triste.',
              'Tu ne penses qu\'à toi.',
              'Tu n\'as aucune empathie.',
            ],
            answer:
              'Quand tu pars sans dire au revoir le matin, je me sens triste.',
            prompt: 'Laquelle est un reproche, et non une critique ?',
            note: 'Comportement plus ressenti.',
          },
          {
            type: 'qcm',
            score: 1,
            opts: CAV,
            answer: 'Repli',
            scenario:
              "Émilie ne dit rien quand Théo rentre, va sur le canapé, ne le regarde pas, répond en monosyllabes pendant 2 jours.",
            prompt: 'Quel cavalier ?',
            note: 'Le repli, déconnexion par le silence.',
          },
          {
            type: 'qcm',
            score: 1,
            opts: [
              'Lever les yeux au ciel quand l\'autre parle',
              'Ne pas répondre à un message car on est occupée',
              'Imiter sa façon de parler avec ironie',
              'Dire : ton frère lui ferait jamais ça',
            ],
            answer: 'Ne pas répondre à un message car on est occupée',
            prompt: "Lequel n'est pas du mépris ?",
            note: "L'indisponibilité n'est pas du mépris.",
          },
          {
            type: 'select',
            q: 'Quel est ton cavalier dominant ?',
            opts: [
              'Critique',
              'Mépris',
              'Défensive',
              'Repli',
              'Plusieurs à égalité',
              "Je n'arrive pas à l'identifier",
            ],
            note: 'Le système vérifie la cohérence avec la session 1.2.',
          },
          {
            type: 'qcm',
            score: 1,
            opts: ['Vrai', 'Faux'],
            answer: 'Vrai',
            prompt:
              "Vrai ou faux : ce qui prédit la séparation, ce n'est pas la présence occasionnelle d'un cavalier, mais sa fréquence et l'absence de réparation.",
            note: "Vrai. C'est l'installation chronique sans réparation.",
          },
          {
            type: 'qcm',
            score: 1,
            opts: [
              "Lancer la critique, c'est important de dire les choses",
              "Te taire complètement, ça évite le conflit",
              'Reconnaître que tu vas critiquer, ne rien dire dans le moment, revenir plus tard mieux préparée',
              "Aller faire autre chose pour ne plus y penser",
            ],
            answer:
              'Reconnaître que tu vas critiquer, ne rien dire dans le moment, revenir plus tard mieux préparée',
            prompt:
              'Tu sens une critique monter. La meilleure attitude au niveau 1 ?',
            note:
              'Voir et désamorcer, sans encore reformuler. La reformulation viendra au niveau 4.',
          },
          {
            type: 'text',
            q:
              "En une phrase, qu'est-ce que tu as compris de plus important dans ce niveau 1 ?",
            placeholder: "J'ai compris que...",
            starters: [
              "J'ai compris que...",
              "Le plus marquant, c'est...",
              'Maintenant je vois que...',
            ],
          },
        ],
      },
    ],
  },
  {
    n: 2,
    title: "sous la colère, qu'est-ce qu'il y a vraiment",
    phase: 'Comprendre',
    palier: 'Fondations',
    ready: false,
  },
  {
    n: 3,
    title: 'notre cycle de couple',
    phase: 'Comprendre',
    palier: 'Fondations',
    ready: false,
  },
  {
    n: 4,
    title: 'le soft startup',
    phase: 'Pratiquer',
    palier: 'Fondations',
    ready: false,
  },
  {
    n: 5,
    title: "l'écoute active",
    phase: 'Pratiquer',
    palier: 'Fondations',
    ready: false,
  },
  {
    n: 6,
    title: "l'auto-régulation",
    phase: 'Pratiquer',
    palier: 'Maîtrise',
    ready: false,
  },
  {
    n: 7,
    title: 'la réparation',
    phase: 'Pratiquer',
    palier: 'Maîtrise',
    ready: false,
  },
  {
    n: 8,
    title: 'co-créer votre langage',
    phase: 'Co-créer',
    palier: 'Maîtrise',
    ready: false,
  },
  {
    n: 9,
    title: 'la communication sous stress',
    phase: 'Co-créer',
    palier: 'Maîtrise',
    ready: false,
  },
  {
    n: 10,
    title: 'maîtrise relationnelle',
    phase: 'Co-créer',
    palier: 'Maîtrise',
    ready: false,
  },
];
