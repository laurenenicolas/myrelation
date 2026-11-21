/* ============================================================================
 * narrative.ts
 * ----------------------------------------------------------------------------
 * Variations narratives du portrait à partir des `toneHints` (cf.
 * portrait-tone.ts). Ce module est strictement TEXTUEL, il ne touche jamais
 * au calcul des scores.
 *
 * Il sert à :
 *   - varier la phrase d'intro selon le registre (jeune / mid-life / mature)
 *   - évoquer l'écart d'âge SEULEMENT s'il est notable ou large
 *   - ajouter une nuance contextuelle pour les couples à distance
 *   - approfondir la lecture de la phase de durée avec un ton adapté
 *
 * Chaque helper retourne soit une string (à afficher), soit null
 * (rien à afficher dans ce cas, la section disparaît silencieusement).
 *
 * Chaque helper reçoit en dernier paramètre optionnel la langue (`fr` par
 * défaut) ; les textes vivent dans le dictionnaire STR ci-dessous.
 * ==========================================================================*/

import type { PortraitToneHintsData } from './types';
import { pick, type Locale } from '../../../../lib/i18n';

/* ---------------------------------------------------------------------------
 * Textes par langue (le français est repris à l'identique)
 * -------------------------------------------------------------------------*/

type Register = 'casual_warm' | 'mature_warm' | 'grounded';

type DistanceKey = 'distance_frequent' | 'distance_regular' | 'distance_monthly' | 'distance_rare';

type NarrativeStrings = {
  defaultPartner: string;
  introDefault: string;
  intro: Record<Register, string>;
  ageGapTitle: (years: number) => string;
  ageGapNotable: (older: string, younger: string) => string;
  ageGapLarge: string;
  youWord: string;
  distance: Record<DistanceKey, { title: string; body: (partner: string) => string }>;
  phase: {
    honeymoonCasual: string;
    honeymoonOther: string;
    longTermMature: string;
    longTermCasual: string;
    longTermOther: string;
  };
  ageAdapt: {
    young_adult: string;
    adult: string;
    mid_life: string;
    mature: string;
    senior: string;
  };
};

const STR: Record<Locale, NarrativeStrings> = {
  fr: {
    defaultPartner: 'ton partenaire',
    introDefault:
      "Tu n'es pas qu'un seul portrait. Tu es un mélange unique. Voici tes portraits dominants, clique sur chacun pour le découvrir en détail.",
    intro: {
      casual_warm:
        "Tu n'es pas qu'un seul portrait, tu es un mélange unique. Voilà tes portraits dominants : clique sur chacun pour voir ce qu'il révèle de toi.",
      mature_warm:
        "Tu n'es pas réductible à un seul portrait. C'est un mélange singulier qui te décrit. Voici tes portraits dominants, à explorer un par un.",
      grounded:
        "Tu n'es pas qu'un seul portrait, tu es un mélange unique. Voici tes portraits dominants, clique sur chacun pour le découvrir en détail.",
    },
    ageGapTitle: (years) => `Vous avez ${years} ans d'écart`,
    ageGapNotable: (olderOne, youngerOne) =>
      `Un écart significatif sans être majeur. Ça apporte souvent une complémentarité : ${olderOne} a une longueur d'avance sur certaines étapes de vie, ${youngerOne} une fraîcheur de regard. Le risque classique : que chacun parle depuis son rythme sans réaliser que l'autre n'est pas au même point. À surveiller surtout sur les projections à 5-10 ans (enfants, carrière, rythme social), qui peuvent ne pas s'aligner spontanément.`,
    ageGapLarge:
      "Un écart important qui marque la dynamique du couple. Ce n'est ni un atout ni un défaut en soi : c'est une donnée structurelle. Vos étapes de vie sont décalées (vie pro, énergie quotidienne, projets long terme), et les références culturelles ne sont pas toujours partagées. Les couples qui tiennent durablement avec ce profil ont en commun de nommer cet écart au lieu de le minimiser, et de construire des projets qui font sens depuis les deux côtés.",
    youWord: 'toi',
    distance: {
      distance_frequent: {
        title: 'Vous êtes à distance mais vous vous voyez souvent',
        body: (partner) =>
          `Plusieurs fois par semaine, vous arrivez à passer du temps ensemble en vrai. C'est presque une cohabitation en pointillé. Ton analyse a été calibrée en conséquence : les questions qui supposent une vie quotidienne commune ont été légèrement pondérées, mais l'essentiel des indicateurs reste pleinement valide pour ${partner} et toi.`,
      },
      distance_regular: {
        title: 'Couple à distance, contact régulier',
        body: (partner) =>
          `Vous vous voyez environ une fois par semaine. Les questions qui supposent une vie quotidienne partagée (tendresse physique au jour le jour, rituels du soir) ont été neutralisées ou pondérées dans le calcul, parce qu'elles ne reflètent pas la réalité de votre couple. Ce qui ressort de ton analyse, c'est ce qui se joue VRAIMENT entre ${partner} et toi, pas une projection biaisée.`,
      },
      distance_monthly: {
        title: 'Couple à distance, rencontres mensuelles',
        body: () =>
          "Vous vous retrouvez une à deux fois par mois en vrai. À ce rythme, beaucoup de questions classiques sur la vie quotidienne perdent leur pertinence, elles ont été retirées ou très allégées dans ton calcul. Les dimensions qui comptent pour vous : la qualité de la communication à distance, la confiance, l'engagement, la capacité à se sentir reliés malgré l'éloignement.",
      },
      distance_rare: {
        title: 'Couple à distance, rencontres rares',
        body: (partner) =>
          `Vous vous voyez moins d'une fois par mois en vrai. C'est une configuration exigeante qui demande beaucoup de communication et de confiance. Plusieurs questions du test ont été neutralisées parce qu'elles supposaient une présence physique régulière. Lis ton analyse en gardant en tête que ce qui te porte au quotidien, c'est ce qui circule à distance avec ${partner} : la qualité d'écoute, la stabilité, l'engagement projeté.`,
      },
    },
    phase: {
      honeymoonCasual:
        "C'est l'âge d'or des fondations. Ce que vous installez maintenant, façon de communiquer, de se respecter, de réparer, va vraiment compter pour la suite.",
      honeymoonOther:
        "Cette phase est précieuse : c'est celle où se posent les fondations. Ce qui s'installe maintenant, façon de dialoguer, de réparer, de respecter, devient le terreau des années suivantes.",
      longTermMature:
        "Un couple qui dure à ce stade a déjà traversé beaucoup. Ce qui compte ici n'est plus l'intensité, c'est la profondeur. Ton analyse en tient compte.",
      longTermCasual:
        "Vous êtes ensemble depuis longtemps. Ce qui rend un couple solide à ce stade, c'est plus la profondeur que l'intensité, et ton test en tient compte dans la lecture.",
      longTermOther:
        "À ce stade de la relation, ce qui compte le plus n'est plus l'intensité passionnelle mais la profondeur du compagnonnage. Ton analyse est calibrée en conséquence.",
    },
    ageAdapt: {
      young_adult:
        "À ton âge, ce portrait se vit souvent dans les premiers vrais engagements. Les schémas qu'il décrit ne sont pas figés, c'est précisément le moment où tu peux décider lesquels garder et lesquels transformer.",
      adult:
        "Tu es dans une phase où la vie pro, les projets concrets et le couple s'imbriquent. Ce portrait éclaire ta manière d'arbitrer entre les trois, et où tu peux gagner en clarté.",
      mid_life:
        'À ce stade de vie, ce portrait prend souvent une couleur particulière : la charge logistique, les enfants éventuels, les questions de sens. Garde en tête que les patterns décrits peuvent se rejouer différemment dans cette saison.',
      mature:
        "Avec l'expérience accumulée, ce portrait se lit avec plus de recul. Beaucoup de ses points de vigilance, tu les as probablement déjà traversés une fois. Ce qui compte maintenant : ce que tu choisis d'en faire pour les années à venir.",
      senior:
        "Ce portrait, tu l'incarnes depuis longtemps. Le lire à ce stade de vie n'est pas un diagnostic mais un miroir : qu'est-ce qui résonne encore, qu'est-ce qui a changé, qu'est-ce que tu as envie de transmettre.",
    },
  },
  en: {
    defaultPartner: 'your partner',
    introDefault:
      "You're more than a single profile. You're a unique blend. Here are your dominant profiles. Open each one to explore it in detail.",
    intro: {
      casual_warm:
        "You're not just one profile, you're a unique mix. Here are your dominant profiles. Open each one to see what it says about you.",
      mature_warm:
        "You can't be reduced to a single profile. It's a singular blend that describes you. Here are your dominant profiles, to explore one at a time.",
      grounded:
        "You're more than a single profile, you're a unique blend. Here are your dominant profiles. Open each one to explore it in detail.",
    },
    ageGapTitle: (years) => `You are ${years} years apart in age`,
    ageGapNotable: (olderOne, youngerOne) =>
      `A significant gap, though not a major one. It often brings complementarity: ${olderOne} may be a step ahead on some life stages, and ${youngerOne} may bring a fresh way of seeing things. The classic risk is that each of you speaks from your own pace without realizing the other is not at the same point. Keep an eye on it especially when you look 5 to 10 years ahead (children, career, social rhythm), which may not line up on their own.`,
    ageGapLarge:
      "A large gap that shapes the dynamic of your couple. It is neither an asset nor a flaw in itself. It is a structural fact. Your life stages are out of step (work life, daily energy, long-term plans), and you don't always share the same cultural references. Couples who last with this profile have one thing in common: they name the gap instead of playing it down, and they build plans that make sense from both sides.",
    youWord: 'you',
    distance: {
      distance_frequent: {
        title: 'You are long-distance, but you see each other often',
        body: (partner) =>
          `Several times a week, you manage to spend real time together. It's almost living together on and off. Your analysis has been calibrated accordingly: questions that assume a shared daily life were weighted slightly less, but most of the indicators remain fully valid for ${partner} and you.`,
      },
      distance_regular: {
        title: 'Long-distance couple, regular contact',
        body: (partner) =>
          `You see each other about once a week. Questions that assume a shared daily life (everyday physical affection, evening rituals) were set aside or weighted down in the calculation, because they don't reflect the reality of your couple. What comes out of your analysis is what is REALLY going on between ${partner} and you, not a skewed projection.`,
      },
      distance_monthly: {
        title: 'Long-distance couple, monthly visits',
        body: () =>
          "You meet in person once or twice a month. At that pace, many classic questions about daily life lose their relevance, so they were removed or strongly reduced in your calculation. The dimensions that matter most for you: the quality of communication from a distance, trust, commitment, and the ability to feel connected despite the miles.",
      },
      distance_rare: {
        title: 'Long-distance couple, rare visits',
        body: (partner) =>
          `You see each other in person less than once a month. It's a demanding setup that takes a lot of communication and trust. Several questions in the test were set aside because they assumed regular physical presence. Read your analysis keeping in mind that what carries you day to day is what passes between you and ${partner} from a distance: how well you listen, how steady you are, the commitment you look ahead to.`,
      },
    },
    phase: {
      honeymoonCasual:
        "This is the golden age of foundations. What you put in place now, how you communicate, how you respect each other, how you repair, will really matter for what comes next.",
      honeymoonOther:
        "This phase is precious: it's when the foundations are laid. What settles in now, how you talk, repair and respect each other, becomes the soil for the years ahead.",
      longTermMature:
        "A couple that lasts to this stage has already been through a lot. What matters here is no longer intensity, it's depth. Your analysis takes that into account.",
      longTermCasual:
        "You've been together for a long time. What makes a couple solid at this stage is depth more than intensity, and your test takes that into account in how it reads your results.",
      longTermOther:
        "At this stage of a relationship, what matters most is no longer passionate intensity but the depth of your companionship. Your analysis is calibrated accordingly.",
    },
    ageAdapt: {
      young_adult:
        "At your age, this profile is often lived through your first real commitments. The patterns it describes are not fixed. This is exactly the moment when you can decide which ones to keep and which ones to change.",
      adult:
        "You're at a stage where work, concrete plans and your relationship are all intertwined. This profile sheds light on how you balance the three, and where you can gain clarity.",
      mid_life:
        "At this stage of life, this profile often takes on a particular color: the logistical load, children if you have them, questions of meaning. Keep in mind that the patterns it describes can play out differently in this season.",
      mature:
        "With the experience you've built up, this profile can be read with more perspective. You have probably already been through many of its watchpoints once. What matters now is what you choose to do with them for the years ahead.",
      senior:
        "You have embodied this profile for a long time. Reading it at this stage of life is not a diagnosis but a mirror: what still resonates, what has changed, and what you want to pass on.",
    },
  },
};

/* ---------------------------------------------------------------------------
 * 1. Phrase d'intro variée selon registre
 * -------------------------------------------------------------------------*/

/**
 * Sous-titre principal de la page de résultats.
 * On varie la formulation selon le registre tonal (déduit de l'âge de
 * l'utilisateur) sans jamais changer le SENS.
 *
 * Fallback générique si toneHints absents.
 */
export function getIntroSubtitle(
  toneHints: PortraitToneHintsData | undefined,
  locale: Locale = 'fr',
): string {
  const s = pick(STR, locale);
  if (!toneHints) return s.introDefault;
  switch (toneHints.toneRegister) {
    case 'casual_warm':
      return s.intro.casual_warm;
    case 'mature_warm':
      return s.intro.mature_warm;
    case 'grounded':
    default:
      return s.intro.grounded;
  }
}

/* ---------------------------------------------------------------------------
 * 2. Bannière écart d'âge, n'apparaît que si pertinent
 * -------------------------------------------------------------------------*/

export type AgeGapBanner = {
  title: string;
  body: string;
};

/**
 * Construit une mini-section sur l'écart d'âge SI et seulement SI
 * `shouldMentionAgeGap` est true (catégorie notable ou large).
 * Sinon retourne null (la section n'est pas rendue).
 *
 * Le ton est descriptif et bienveillant, jamais alarmiste : un écart d'âge
 * est une caractéristique du couple, pas un problème.
 */
export function getAgeGapBanner(
  toneHints: PortraitToneHintsData | undefined,
  partnerFirstName: string | undefined,
  locale: Locale = 'fr',
): AgeGapBanner | null {
  if (!toneHints || !toneHints.shouldMentionAgeGap) return null;
  const gap = toneHints.ageGap;
  if (gap.years === undefined) return null;

  const s = pick(STR, locale);
  const partner = partnerFirstName?.trim() || s.defaultPartner;
  const olderOne = gap.userIsOlder ? s.youWord : partner;
  const youngerOne = gap.userIsOlder ? partner : s.youWord;

  if (gap.category === 'notable') {
    return {
      title: s.ageGapTitle(gap.years),
      body: s.ageGapNotable(olderOne, youngerOne),
    };
  }
  // large
  return {
    title: s.ageGapTitle(gap.years),
    body: s.ageGapLarge,
  };
}

/* ---------------------------------------------------------------------------
 * 3. Bannière distance, nuance contextuelle pour les couples à distance
 * -------------------------------------------------------------------------*/

export type DistanceBanner = {
  title: string;
  body: string;
};

export function getDistanceBanner(
  toneHints: PortraitToneHintsData | undefined,
  partnerFirstName: string | undefined,
  locale: Locale = 'fr',
): DistanceBanner | null {
  if (!toneHints) return null;
  const ctx = toneHints.distanceContext;
  if (ctx === 'cohab') return null;

  const s = pick(STR, locale);
  const partner = partnerFirstName?.trim() || s.defaultPartner;

  switch (ctx) {
    case 'distance_frequent':
    case 'distance_regular':
    case 'distance_monthly':
    case 'distance_rare': {
      const entry = s.distance[ctx];
      return { title: entry.title, body: entry.body(partner) };
    }
    default:
      return null;
  }
}

/* ---------------------------------------------------------------------------
 * 4. Approfondissement de phase, teinté par le registre
 * -------------------------------------------------------------------------*/

/**
 * Petite phrase complémentaire au PhaseBanner, qui adapte le ton selon
 * le registre. Retourne null si on ne souhaite rien ajouter (cas neutre).
 */
export function getPhaseToneSuffix(
  toneHints: PortraitToneHintsData | undefined,
  locale: Locale = 'fr',
): string | null {
  if (!toneHints) return null;
  const { phase, toneRegister } = toneHints;
  const s = pick(STR, locale);

  // On ne rajoute la touche que pour les extrêmes de phase (lune de miel
  // et longue durée) où l'effet contextuel est le plus parlant.
  if (phase === 'consolidation' || phase === 'etablissement') return null;

  if (phase === 'lune_de_miel') {
    if (toneRegister === 'casual_warm') return s.phase.honeymoonCasual;
    return s.phase.honeymoonOther;
  }

  // longue_duree
  if (toneRegister === 'mature_warm') return s.phase.longTermMature;
  if (toneRegister === 'casual_warm') return s.phase.longTermCasual;
  return s.phase.longTermOther;
}

/* ---------------------------------------------------------------------------
 * 5. Helper portrait, note d'âge spécifique pour la page portrait
 * -------------------------------------------------------------------------*/

/**
 * Petit paragraphe contextuel à afficher sur la page portrait individuelle,
 * tenant compte de la tranche d'âge de l'utilisateur. Sert à ce que le
 * portrait sonne plus juste (références adaptées).
 *
 * Retourne null si rien de pertinent à dire.
 */
export function getPortraitAgeAdaptation(
  toneHints: PortraitToneHintsData | undefined,
  locale: Locale = 'fr',
): string | null {
  if (!toneHints) return null;
  const s = pick(STR, locale);
  switch (toneHints.userBracket) {
    case 'young_adult':
      return s.ageAdapt.young_adult;
    case 'adult':
      return s.ageAdapt.adult;
    case 'mid_life':
      return s.ageAdapt.mid_life;
    case 'mature':
      return s.ageAdapt.mature;
    case 'senior':
      return s.ageAdapt.senior;
    case 'unknown':
    default:
      return null;
  }
}
