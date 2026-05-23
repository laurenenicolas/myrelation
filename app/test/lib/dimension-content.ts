import type { DimensionId, DimensionLevel } from './types';
import type { RelationshipPhase } from './duration';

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
          'Cette intensité finira par se transformer — commencer déjà à nourrir l’intimité émotionnelle profonde, pas seulement la passion',
        ],
      },
    },
    conflits_reparation: {
      excellent: {
        negatives: [
          'Vous n’avez pas encore travesé d’épreuves majeures — la vraie qualité de votre réparation se révélera dans le temps',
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
          'C’est normal à ce stade que le projet ne soit pas encore tout fixé — l’essentiel est d’oser le mettre sur la table',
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
          'C’est là que la qualité de communication devient le meilleur prédicteur du futur du couple — prioriser ce chantier',
        ],
      },
    },
  },
  etablissement: {
    intimite: {
      solide: {
        negatives: [
          'Une fréquence plus modérée est statistiquement normale à ce stade — ce qui compte, c’est la qualité et la curiosité mutuelle',
        ],
      },
      a_renforcer: {
        negatives: [
          'La routine à ce stade est très courante — sortir l’intimité de l’automatique demande un peu d’intention',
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
          'Les attentes sur la passion se recalibrent naturellement — valoriser l’intimité émotionnelle, la complicité et la tendresse',
        ],
      },
      a_renforcer: {
        negatives: [
          'L’érotique sur le long terme demande une intention partagée — sans pression, mais sans abandon non plus',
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
          'Votre co-régulation est votre vraie force — c’est ce qui distingue les couples qui durent',
        ],
        negatives: ['Continuer à se voir comme deux personnes vivantes, pas seulement comme partenaires de vie'],
      },
    },
  },
};

export function getDimensionContent(
  dim: DimensionId,
  level: DimensionLevel,
  phase: RelationshipPhase,
): LevelContent {
  const base = dimensionContent[dim][level];
  const override = phaseOverrides[phase]?.[dim]?.[level];
  if (!override) return base;
  return {
    positives: override.positives ?? base.positives,
    negatives: override.negatives ?? base.negatives,
  };
}
