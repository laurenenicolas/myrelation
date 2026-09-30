import type { DimensionId, DimensionLevel } from './types';
import type { RelationshipPhase } from './duration';
import { isLocale, pick, type Locale } from '../../../../lib/i18n';

type LevelContent = {
  positives: string[];
  negatives: string[];
};

/**
 * Contenu par défaut, neutre vis-à-vis de la phase relationnelle.
 */
export const dimensionContent: Record<DimensionId, Record<DimensionLevel, LevelContent>> = {
  communication: {
    fragile: {
      positives: ['Tu as conscience que la communication est un sujet, c’est déjà un début'],
      negatives: [
        'Les sujets importants restent souvent non abordés',
        'Quand vous en parlez, ça tourne vite en dispute ou en silence',
        'Tu accumules des non-dits qui pèsent',
      ],
    },
    a_renforcer: {
      positives: [
        'Tu sais parfois engager la conversation, même sur ce qui dérange',
        'Vous avez quelques moments d’échange réel',
      ],
      negatives: [
        'Les conversations profondes restent rares',
        'Le ton monte plus vite que vous ne le souhaiteriez',
      ],
    },
    solide: {
      positives: [
        'Vous savez vous parler des sujets importants',
        'Tu prends le temps de formuler ce que tu ressens',
        'Les conversations profondes existent dans votre quotidien',
      ],
      negatives: [
        'Certains sujets sensibles restent un peu en suspens',
        'Vous pouvez gagner en écoute active sans solutionner trop vite',
      ],
    },
    excellent: {
      positives: [
        'Vous communiquez avec une rare qualité d’écoute mutuelle',
        'Les sujets sensibles sont abordés calmement, sans escalade',
        'Tu te sens entendu et tu entends vraiment ton partenaire',
      ],
      negatives: [
        'Continuer à entretenir cette qualité d’écoute dans les périodes chargées',
      ],
    },
  },

  affection_appreciation: {
    fragile: {
      positives: ['Tu sens que quelque chose manque, c’est un signal précieux'],
      negatives: [
        'Les marques d’appréciation circulent rarement entre vous',
        'Le quotidien a pris le dessus sur la chaleur',
        'Tu te sens peu vu, peu valorisé',
      ],
    },
    a_renforcer: {
      positives: [
        'Des gestes d’affection existent, par moments',
        'Tu sais reconnaître ce qui va bien chez ton partenaire',
      ],
      negatives: [
        'Les compliments et merci se font discrets',
        'Le ratio positif/négatif penche un peu trop vers le critique',
      ],
    },
    solide: {
      positives: [
        'Vous savez vous montrer mutuellement de l’appréciation',
        'Les rires et la tendresse ont leur place',
        'Tu te sens reconnu pour ce que tu apportes',
      ],
      negatives: [
        'L’admiration explicite pourrait être encore plus présente',
        'Continuer à nourrir les petits rituels d’affection',
      ],
    },
    excellent: {
      positives: [
        'L’appréciation est un courant constant entre vous',
        'Vous savez célébrer le quotidien autant que les grands moments',
        'Tu te sens profondément vu et valorisé',
      ],
      negatives: ['Veiller à ne jamais tenir cette chaleur pour acquise'],
    },
  },

  conflits_reparation: {
    fragile: {
      positives: ['Le fait de t’interroger là-dessus montre une vraie lucidité'],
      negatives: [
        'Les disputes laissent des traces durables',
        'Les réparations sont rares ou absentes',
        'Les mêmes sujets reviennent sans jamais se résoudre',
      ],
    },
    a_renforcer: {
      positives: [
        'Vous finissez généralement par revenir l’un vers l’autre',
        'Tu cherches à comprendre ce qui se joue dans les disputes',
      ],
      negatives: [
        'La reconnexion après une dispute reste fragile',
        'Certains conflits perpétuels usent la relation',
      ],
    },
    solide: {
      positives: [
        'Vous savez désamorcer, même quand le ton monte',
        'Les réparations existent et restaurent le lien',
        'Tu sais demander une pause sans claquer la porte',
      ],
      negatives: [
        'Quelques sujets restent difficiles à reprendre à froid',
        'L’auto-régulation peut s’affiner encore',
      ],
    },
    excellent: {
      positives: [
        'Vous gérez les désaccords avec un vrai métier',
        'Les ruptures de connexion sont rares et vite réparées',
        'Tu sors souvent renforcé d’une dispute, pas affaibli',
      ],
      negatives: ['Continuer à honorer les vrais désaccords sans les balayer sous le tapis'],
    },
  },

  intimite: {
    fragile: {
      positives: ['Reconnaître le manque d’intimité est un premier pas courageux'],
      negatives: [
        'L’intimité physique ou émotionnelle s’est beaucoup amenuisée',
        'Tu te sens peu désiré, peu cherché',
        'Les moments de vraie proximité sont rares',
      ],
    },
    a_renforcer: {
      positives: [
        'Des moments de tendresse existent encore',
        'Tu sais ce qui te ferait du bien',
      ],
      negatives: [
        'La routine a pris le pas sur le désir',
        'L’intimité émotionnelle reste un peu en surface',
      ],
    },
    solide: {
      positives: [
        'Vous gardez vivante une intimité qui vous nourrit',
        'Tendresse non sexuelle et désir cohabitent bien',
        'Tu peux te montrer vulnérable et accueilli pour ça',
      ],
      negatives: [
        'Continuer à entretenir la curiosité de l’un envers l’autre',
        'Veiller à ce que l’organisation du quotidien ne mange pas ces moments',
      ],
    },
    excellent: {
      positives: [
        'Votre intimité est dense, à la fois charnelle et émotionnelle',
        'Vous savez vous désirer et vous accueillir dans la vulnérabilité',
        'Tu te sens profondément vu et désiré',
      ],
      negatives: ['Continuer à protéger cet espace de toute pression extérieure'],
    },
  },

  confiance_attachement: {
    fragile: {
      positives: ['Identifier ce qui te déstabilise est déjà un acte de soin'],
      negatives: [
        'Tu te sens souvent en insécurité émotionnelle',
        'La confiance a été abîmée et n’est pas réparée',
        'L’instabilité du lien pèse au quotidien',
      ],
    },
    a_renforcer: {
      positives: [
        'Tu sens que ton partenaire peut être là, par moments',
        'Une base de confiance existe, même fragile',
      ],
      negatives: [
        'Certains comportements créent des doutes répétés',
        'Tu hésites encore à compter pleinement sur l’autre',
      ],
    },
    solide: {
      positives: [
        'Tu fais confiance à ton partenaire dans la durée',
        'Vous savez réparer les petites ruptures de sécurité',
        'L’insécurité ne domine pas votre quotidien',
      ],
      negatives: [
        'Quelques moments peuvent encore te faire douter',
        'Apprendre à dire l’insécurité tôt, avant qu’elle ne pèse',
      ],
    },
    excellent: {
      positives: [
        'La confiance est une évidence calme entre vous',
        'Tu te sens accepté tel que tu es, sans peur d’être jugé',
        'Le couple est un refuge fiable',
      ],
      negatives: ['Veiller à ne pas tenir cette sécurité pour définitivement acquise'],
    },
  },

  engagement_projet: {
    fragile: {
      positives: ['Te questionner sur le projet commun est en soi un acte d’engagement'],
      negatives: [
        'La vision long terme manque de clarté ou de partage',
        'Vous parlez peu de votre futur ensemble',
        'Certains désaccords de fond restent évités',
      ],
    },
    a_renforcer: {
      positives: [
        'Quelques projets vous portent',
        'Vous savez vous projeter quand l’occasion se présente',
      ],
      negatives: [
        'L’alignement sur les valeurs profondes pourrait être plus explicite',
        'Les conversations sur le long terme sont rares',
      ],
    },
    solide: {
      positives: [
        'Vous partagez une direction commune assez claire',
        'Vous savez prendre des décisions importantes ensemble',
        'Le projet de couple est vivant',
      ],
      negatives: [
        'Certaines zones de votre futur restent floues',
        'Continuer à actualiser la vision quand la vie change',
      ],
    },
    excellent: {
      positives: [
        'Votre projet commun est lucide, partagé, vivant',
        'Vous savez intégrer vos rêves individuels dans le nous',
        'Tu sens que vous construisez quelque chose de solide',
      ],
      negatives: ['Garder de l’espace pour l’imprévu, sans trop tout planifier'],
    },
  },

  soutien_coregulation: {
    fragile: {
      positives: ['Tu sens que tu mérites mieux comme soutien, c’est juste'],
      negatives: [
        'Tu gères souvent seul tes difficultés',
        'Le partenaire ne sait pas ce dont tu as besoin',
        'Le couple n’est pas encore ton refuge',
      ],
    },
    a_renforcer: {
      positives: [
        'Tu te tournes parfois vers ton partenaire dans les moments durs',
        'Le soutien existe, par à-coups',
      ],
      negatives: [
        'La régulation émotionnelle reste très individuelle',
        'Demander de l’aide te coûte encore',
      ],
    },
    solide: {
      positives: [
        'Vous savez vous porter dans les moments difficiles',
        'Tu peux compter sur ton partenaire la plupart du temps',
        'La charge mentale n’est pas portée seul',
      ],
      negatives: [
        'Quelques inégalités peuvent subsister dans le quotidien',
        'L’anticipation des besoins peut encore s’affiner',
      ],
    },
    excellent: {
      positives: [
        'Vous formez une vraie équipe face à la vie',
        'Tu te sens refuge et tu trouves refuge',
        'La co-régulation est une force quotidienne',
      ],
      negatives: ['Veiller à ne pas s’oublier soi-même en portant l’autre'],
    },
  },
};

/**
 * Version anglaise du contenu par défaut (mêmes clés, même structure).
 */
export const dimensionContentEn: Record<DimensionId, Record<DimensionLevel, LevelContent>> = {
  communication: {
    fragile: {
      positives: ['You’re aware that communication is an issue, and that’s already a start'],
      negatives: [
        'Important topics often go unspoken',
        'When you do talk about them, it quickly turns into a fight or a silence',
        'Unspoken things keep piling up and weigh on you',
      ],
    },
    a_renforcer: {
      positives: [
        'You sometimes start the conversation, even about what’s uncomfortable',
        'You have a few moments of real exchange',
      ],
      negatives: [
        'Deep conversations are still rare',
        'Voices rise faster than you’d like',
      ],
    },
    solide: {
      positives: [
        'You can talk to each other about the things that matter',
        'You take the time to put what you feel into words',
        'Deep conversations are part of your daily life',
      ],
      negatives: [
        'Some sensitive topics are still left a bit hanging',
        'You can get better at active listening without rushing to fix things',
      ],
    },
    excellent: {
      positives: [
        'You communicate with a rare quality of mutual listening',
        'Sensitive topics are raised calmly, without escalating',
        'You feel heard, and you truly hear your partner',
      ],
      negatives: [
        'Keep nurturing this quality of listening through busy periods',
      ],
    },
  },

  affection_appreciation: {
    fragile: {
      positives: ['You feel something is missing, and that’s a valuable signal'],
      negatives: [
        'Signs of appreciation rarely pass between you',
        'Daily life has taken over from warmth',
        'You feel little seen and little valued',
      ],
    },
    a_renforcer: {
      positives: [
        'Gestures of affection are there, at times',
        'You know how to notice what’s going well in your partner',
      ],
      negatives: [
        'Compliments and thank-yous have become rare',
        'The balance of positive to negative leans a bit too far toward criticism',
      ],
    },
    solide: {
      positives: [
        'You know how to show each other appreciation',
        'Laughter and tenderness have their place',
        'You feel recognized for what you bring',
      ],
      negatives: [
        'Open admiration could be even more present',
        'Keep nurturing the small rituals of affection',
      ],
    },
    excellent: {
      positives: [
        'Appreciation is a constant current between you',
        'You know how to celebrate everyday life as much as the big moments',
        'You feel deeply seen and valued',
      ],
      negatives: ['Take care never to take this warmth for granted'],
    },
  },

  conflits_reparation: {
    fragile: {
      positives: ['Asking yourself this question shows real clear-sightedness'],
      negatives: [
        'Arguments leave lasting marks',
        'Repairs are rare or missing',
        'The same subjects keep coming back without ever being settled',
      ],
    },
    a_renforcer: {
      positives: [
        'You usually find your way back to each other',
        'You try to understand what’s going on in your arguments',
      ],
      negatives: [
        'Reconnecting after an argument is still fragile',
        'Some recurring conflicts are wearing the relationship down',
      ],
    },
    solide: {
      positives: [
        'You know how to defuse things, even when voices rise',
        'Repairs happen and they restore the bond',
        'You know how to ask for a pause without slamming the door',
      ],
      negatives: [
        'A few subjects are still hard to pick up again once things have calmed down',
        'Your self-regulation can get even finer',
      ],
    },
    excellent: {
      positives: [
        'You handle disagreements with real skill',
        'Breaks in connection are rare and quickly repaired',
        'You often come out of an argument stronger, not weaker',
      ],
      negatives: ['Keep honoring real disagreements without sweeping them under the rug'],
    },
  },

  intimite: {
    fragile: {
      positives: ['Recognizing the lack of intimacy is a brave first step'],
      negatives: [
        'Physical or emotional intimacy has shrunk a lot',
        'You feel little desired, little sought after',
        'Moments of real closeness are rare',
      ],
    },
    a_renforcer: {
      positives: [
        'Moments of tenderness still exist',
        'You know what would do you good',
      ],
      negatives: [
        'Routine has taken over from desire',
        'Emotional intimacy stays a bit on the surface',
      ],
    },
    solide: {
      positives: [
        'You keep alive an intimacy that nourishes you',
        'Non-sexual tenderness and desire live side by side well',
        'You can be vulnerable and feel welcomed for it',
      ],
      negatives: [
        'Keep nurturing your curiosity about each other',
        'Make sure the logistics of daily life don’t eat into these moments',
      ],
    },
    excellent: {
      positives: [
        'Your intimacy is rich, both physical and emotional',
        'You know how to desire each other and welcome each other in vulnerability',
        'You feel deeply seen and desired',
      ],
      negatives: ['Keep protecting this space from outside pressure'],
    },
  },

  confiance_attachement: {
    fragile: {
      positives: ['Naming what unsettles you is already an act of care'],
      negatives: [
        'You often feel emotionally insecure',
        'Trust has been damaged and hasn’t been repaired',
        'The instability of the bond weighs on you every day',
      ],
    },
    a_renforcer: {
      positives: [
        'You sense your partner can be there, at times',
        'A base of trust exists, even if it’s fragile',
      ],
      negatives: [
        'Some behaviors create repeated doubts',
        'You still hesitate to fully count on the other',
      ],
    },
    solide: {
      positives: [
        'You trust your partner over time',
        'You know how to repair small breaks in security',
        'Insecurity doesn’t dominate your daily life',
      ],
      negatives: [
        'A few moments can still make you doubt',
        'Learn to voice insecurity early, before it weighs on you',
      ],
    },
    excellent: {
      positives: [
        'Trust is a calm certainty between you',
        'You feel accepted as you are, without fear of being judged',
        'Your relationship is a reliable refuge',
      ],
      negatives: ['Take care not to assume this security is permanently guaranteed'],
    },
  },

  engagement_projet: {
    fragile: {
      positives: ['Questioning your shared project is itself an act of commitment'],
      negatives: [
        'The long-term vision lacks clarity or isn’t shared',
        'You rarely talk about your future together',
        'Some deep disagreements are still avoided',
      ],
    },
    a_renforcer: {
      positives: [
        'A few projects carry you forward',
        'You can picture the future together when the occasion comes up',
      ],
      negatives: [
        'Alignment on deep values could be more explicit',
        'Conversations about the long term are rare',
      ],
    },
    solide: {
      positives: [
        'You share a fairly clear common direction',
        'You know how to make important decisions together',
        'Your couple’s project is alive',
      ],
      negatives: [
        'Some areas of your future are still blurry',
        'Keep updating your vision as life changes',
      ],
    },
    excellent: {
      positives: [
        'Your shared project is clear-eyed, shared and alive',
        'You know how to fit your individual dreams into the “us”',
        'You feel you’re building something solid',
      ],
      negatives: ['Keep room for the unexpected, without planning everything'],
    },
  },

  soutien_coregulation: {
    fragile: {
      positives: ['You feel you deserve better support, and you’re right'],
      negatives: [
        'You often deal with your difficulties alone',
        'Your partner doesn’t know what you need',
        'Your relationship isn’t yet your refuge',
      ],
    },
    a_renforcer: {
      positives: [
        'You sometimes turn to your partner in hard moments',
        'Support is there, in fits and starts',
      ],
      negatives: [
        'Emotional regulation stays very individual',
        'Asking for help still costs you',
      ],
    },
    solide: {
      positives: [
        'You know how to carry each other through difficult moments',
        'You can count on your partner most of the time',
        'The mental load isn’t carried alone',
      ],
      negatives: [
        'Some inequalities may remain in daily life',
        'Anticipating each other’s needs can still get sharper',
      ],
    },
    excellent: {
      positives: [
        'You make a real team in the face of life',
        'You feel like a refuge and you find refuge',
        'Co-regulation is a daily strength',
      ],
      negatives: ['Take care not to lose yourself while carrying the other'],
    },
  },
};

/**
 * Sur-couche d'interprétation par phase relationnelle.
 * On ne re-rédige pas tout le contenu : on ajoute des phrases contextuelles
 * et on remplace certains "négatifs" trop alarmants quand la phase relativise
 * (ex : une intimité physique 'régulière mais routinière' en phase établissement
 *  est statistiquement normale, donc on adoucit le ton).
 *
 * Si pour une combinaison (phase, dimension, niveau) on a une variante,
 * elle remplace les négatifs correspondants. Sinon on garde la version par défaut.
 */
type PhaseOverride = Partial<Record<DimensionId, Partial<Record<DimensionLevel, Partial<LevelContent>>>>>;

const phaseOverrides: Partial<Record<RelationshipPhase, PhaseOverride>> = {
  lune_de_miel: {
    intimite: {
      excellent: {
        positives: [
          'L’intensité de la passion est forte, c’est typique de cette phase',
          'Vous savez aussi créer des moments de tendresse en dehors de l’érotique',
        ],
        negatives: [
          'Cette intensité finira par se transformer : commencer déjà à nourrir l’intimité émotionnelle profonde, pas seulement la passion',
        ],
      },
    },
    conflits_reparation: {
      excellent: {
        negatives: [
          'Vous n’avez pas encore traversé d’épreuves majeures, la vraie qualité de votre réparation se révélera dans le temps',
        ],
      },
      solide: {
        negatives: [
          'Tester votre capacité de réparation sur des désaccords plus profonds, en restant alliés',
        ],
      },
    },
    engagement_projet: {
      fragile: {
        negatives: [
          'C’est encore tôt pour avoir une vision long terme verrouillée, mais commencer à en parler n’est pas inutile',
        ],
      },
      a_renforcer: {
        negatives: [
          'C’est normal à ce stade que le projet ne soit pas encore tout fixé, l’essentiel est d’oser le mettre sur la table',
        ],
      },
    },
  },
  consolidation: {
    intimite: {
      solide: {
        negatives: [
          'L’intensité évolue naturellement à ce stade, l’important est qu’elle se transforme en intimité plus profonde',
        ],
      },
      a_renforcer: {
        negatives: [
          'Une baisse d’intensité physique est normale après 18 mois, mais surveille que l’intimité émotionnelle ne suit pas la même courbe',
        ],
      },
    },
    communication: {
      a_renforcer: {
        negatives: [
          'C’est là que la qualité de communication devient le meilleur prédicteur du futur du couple : prioriser ce chantier',
        ],
      },
    },
  },
  etablissement: {
    intimite: {
      solide: {
        negatives: [
          'Une fréquence plus modérée est statistiquement normale à ce stade : ce qui compte, c’est la qualité et la curiosité mutuelle',
        ],
      },
      a_renforcer: {
        negatives: [
          'La routine à ce stade est très courante : sortir l’intimité de l’automatique demande un peu d’intention',
        ],
      },
    },
    engagement_projet: {
      excellent: {
        positives: [
          'Vous avez construit un projet commun lucide et vivant, c’est un vrai capital',
          'Tu sais que vous tirez dans la même direction',
        ],
      },
    },
    soutien_coregulation: {
      solide: {
        positives: [
          'Votre capacité d’équipe est ce qui rend cette phase soutenable à long terme',
        ],
      },
    },
  },
  longue_duree: {
    intimite: {
      solide: {
        negatives: [
          'Les attentes sur la passion se recalibrent naturellement : valoriser l’intimité émotionnelle, la complicité et la tendresse',
        ],
      },
      a_renforcer: {
        negatives: [
          'L’érotique sur le long terme demande une intention partagée, sans pression, mais sans abandon non plus',
        ],
      },
    },
    engagement_projet: {
      excellent: {
        positives: [
          'Vous avez tenu, c’est déjà une réussite que peu de couples atteignent',
        ],
      },
    },
    soutien_coregulation: {
      solide: {
        positives: [
          'Votre co-régulation est votre vraie force, c’est ce qui distingue les couples qui durent',
        ],
        negatives: ['Continuer à se voir comme deux personnes vivantes, pas seulement comme partenaires de vie'],
      },
    },
  },
};

/** Version anglaise de la sur-couche par phase (mêmes combinaisons phase, dimension, niveau). */
const phaseOverridesEn: Partial<Record<RelationshipPhase, PhaseOverride>> = {
  lune_de_miel: {
    intimite: {
      excellent: {
        positives: [
          'The intensity of passion is strong, which is typical of this phase',
          'You also know how to create moments of tenderness outside the erotic',
        ],
        negatives: [
          'This intensity will eventually change: start nurturing deep emotional intimacy now, not just passion',
        ],
      },
    },
    conflits_reparation: {
      excellent: {
        negatives: [
          'You haven’t been through any major tests yet, so the real quality of your repair will show over time',
        ],
      },
      solide: {
        negatives: [
          'Test your ability to repair on deeper disagreements, while staying allies',
        ],
      },
    },
    engagement_projet: {
      fragile: {
        negatives: [
          'It’s still early to have a locked-in long-term vision, but starting to talk about it isn’t pointless',
        ],
      },
      a_renforcer: {
        negatives: [
          'It’s normal at this stage for the project not to be fully set yet. What matters is daring to put it on the table',
        ],
      },
    },
  },
  consolidation: {
    intimite: {
      solide: {
        negatives: [
          'Intensity naturally changes at this stage. What matters is that it turns into deeper intimacy',
        ],
      },
      a_renforcer: {
        negatives: [
          'A drop in physical intensity is normal after 18 months, but watch that emotional intimacy doesn’t follow the same curve',
        ],
      },
    },
    communication: {
      a_renforcer: {
        negatives: [
          'This is where the quality of communication becomes the best predictor of your couple’s future: make it a priority',
        ],
      },
    },
  },
  etablissement: {
    intimite: {
      solide: {
        negatives: [
          'A more moderate frequency is statistically normal at this stage: what counts is quality and mutual curiosity',
        ],
      },
      a_renforcer: {
        negatives: [
          'Routine at this stage is very common: getting intimacy out of autopilot takes a bit of intention',
        ],
      },
    },
    engagement_projet: {
      excellent: {
        positives: [
          'You’ve built a shared project that is clear-eyed and alive, and that’s real capital',
          'You know you’re pulling in the same direction',
        ],
      },
    },
    soutien_coregulation: {
      solide: {
        positives: [
          'Your ability to work as a team is what makes this phase sustainable in the long run',
        ],
      },
    },
  },
  longue_duree: {
    intimite: {
      solide: {
        negatives: [
          'Expectations around passion naturally recalibrate: value emotional intimacy, complicity and tenderness',
        ],
      },
      a_renforcer: {
        negatives: [
          'Desire over the long term takes shared intention, without pressure, but without giving up either',
        ],
      },
    },
    engagement_projet: {
      excellent: {
        positives: [
          'You’ve lasted, and that’s already an achievement few couples reach',
        ],
      },
    },
    soutien_coregulation: {
      solide: {
        positives: [
          'Your co-regulation is your real strength, and it’s what sets lasting couples apart',
        ],
        negatives: ['Keep seeing yourselves as two living people, not only as life partners'],
      },
    },
  },
};

/**
 * Contenu d'une dimension pour un niveau, dans une langue.
 * - `getDimensionContent(dim, level, phase, locale?)` : avec la sur-couche de phase (usage actuel).
 * - `getDimensionContent(dim, level, locale)` : contenu par défaut, sans sur-couche de phase.
 */
export function getDimensionContent(
  dim: DimensionId,
  level: DimensionLevel,
  phase: RelationshipPhase,
  locale?: Locale,
): LevelContent;
export function getDimensionContent(
  dim: DimensionId,
  level: DimensionLevel,
  locale: Locale,
): LevelContent;
export function getDimensionContent(
  dim: DimensionId,
  level: DimensionLevel,
  phaseOrLocale: RelationshipPhase | Locale,
  maybeLocale: Locale = 'fr',
): LevelContent {
  let locale: Locale = maybeLocale;
  let phase: RelationshipPhase | undefined;
  if (isLocale(phaseOrLocale)) locale = phaseOrLocale;
  else phase = phaseOrLocale;

  const contents = pick({ fr: dimensionContent, en: dimensionContentEn }, locale);
  const overrides = pick({ fr: phaseOverrides, en: phaseOverridesEn }, locale);
  const base = contents[dim][level];
  const override = phase ? overrides[phase]?.[dim]?.[level] : undefined;
  if (!override) return base;
  return {
    positives: override.positives ?? base.positives,
    negatives: override.negatives ?? base.negatives,
  };
}
