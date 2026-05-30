/* ============================================================================
 * narrative.ts
 * ----------------------------------------------------------------------------
 * Variations narratives du portrait à partir des `toneHints` (cf.
 * portrait-tone.ts). Ce module est strictement TEXTUEL — il ne touche jamais
 * au calcul des scores.
 *
 * Il sert à :
 *   - varier la phrase d'intro selon le registre (jeune / mid-life / mature)
 *   - évoquer l'écart d'âge SEULEMENT s'il est notable ou large
 *   - ajouter une nuance contextuelle pour les couples à distance
 *   - approfondir la lecture de la phase de durée avec un ton adapté
 *
 * Chaque helper retourne soit une string (à afficher), soit null
 * (rien à afficher dans ce cas — la section disparaît silencieusement).
 * ==========================================================================*/

import type { PortraitToneHintsData } from './types';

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
export function getIntroSubtitle(toneHints: PortraitToneHintsData | undefined): string {
  if (!toneHints) {
    return "Tu n'es pas qu'un seul portrait. Tu es un mélange unique. Voici tes portraits dominants, clique sur chacun pour le découvrir en détail.";
  }
  switch (toneHints.toneRegister) {
    case 'casual_warm':
      return "T'es pas qu'un seul portrait, t'es un mélange unique. Voilà tes portraits dominants — clique sur chacun pour voir ce qu'il révèle de toi.";
    case 'mature_warm':
      return "Vous n'êtes pas réductible à un seul portrait. C'est un mélange singulier qui vous décrit. Voici vos portraits dominants, à explorer un par un.";
    case 'grounded':
    default:
      return "Tu n'es pas qu'un seul portrait, tu es un mélange unique. Voici tes portraits dominants — clique sur chacun pour le découvrir en détail.";
  }
}

/* ---------------------------------------------------------------------------
 * 2. Bannière écart d'âge — n'apparaît que si pertinent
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
): AgeGapBanner | null {
  if (!toneHints || !toneHints.shouldMentionAgeGap) return null;
  const gap = toneHints.ageGap;
  if (gap.years === undefined) return null;

  const partner = partnerFirstName?.trim() || 'ton partenaire';
  const olderOne = gap.userIsOlder ? 'toi' : partner;
  const youngerOne = gap.userIsOlder ? partner : 'toi';

  if (gap.category === 'notable') {
    return {
      title: `Vous avez ${gap.years} ans d'écart`,
      body: `Un écart significatif sans être majeur. Ça apporte souvent une complémentarité : ${olderOne} a une longueur d'avance sur certaines étapes de vie, ${youngerOne} une fraîcheur de regard. Le risque classique : que chacun parle depuis son rythme sans réaliser que l'autre n'est pas au même point. À surveiller surtout sur les projections à 5-10 ans (enfants, carrière, rythme social), qui peuvent ne pas s'aligner spontanément.`,
    };
  }
  // large
  return {
    title: `Vous avez ${gap.years} ans d'écart`,
    body: `Un écart important qui marque la dynamique du couple. Ce n'est ni un atout ni un défaut en soi : c'est une donnée structurelle. Vos étapes de vie sont décalées (vie pro, énergie quotidienne, projets long terme), et les références culturelles ne sont pas toujours partagées. Les couples qui tiennent durablement avec ce profil ont en commun de nommer cet écart au lieu de le minimiser, et de construire des projets qui font sens depuis les deux côtés.`,
  };
}

/* ---------------------------------------------------------------------------
 * 3. Bannière distance — nuance contextuelle pour les couples à distance
 * -------------------------------------------------------------------------*/

export type DistanceBanner = {
  title: string;
  body: string;
};

export function getDistanceBanner(
  toneHints: PortraitToneHintsData | undefined,
  partnerFirstName: string | undefined,
): DistanceBanner | null {
  if (!toneHints) return null;
  const ctx = toneHints.distanceContext;
  if (ctx === 'cohab') return null;

  const partner = partnerFirstName?.trim() || 'ton partenaire';

  switch (ctx) {
    case 'distance_frequent':
      return {
        title: 'Vous êtes à distance mais vous vous voyez souvent',
        body: `Plusieurs fois par semaine, vous arrivez à passer du temps ensemble en vrai. C'est presque une cohabitation en pointillé. Ton analyse a été calibrée en conséquence : les questions qui supposent une vie quotidienne commune ont été légèrement pondérées, mais l'essentiel des indicateurs reste pleinement valide pour ${partner} et toi.`,
      };
    case 'distance_regular':
      return {
        title: 'Couple à distance, contact régulier',
        body: `Vous vous voyez environ une fois par semaine. Les questions qui supposent une vie quotidienne partagée (tendresse physique au jour le jour, rituels du soir) ont été neutralisées ou pondérées dans le calcul, parce qu'elles ne reflètent pas la réalité de votre couple. Ce qui ressort de ton analyse, c'est ce qui se joue VRAIMENT entre ${partner} et toi, pas une projection biaisée.`,
      };
    case 'distance_monthly':
      return {
        title: 'Couple à distance, rencontres mensuelles',
        body: `Vous vous retrouvez une à deux fois par mois en vrai. À ce rythme, beaucoup de questions classiques sur la vie quotidienne perdent leur pertinence — elles ont été retirées ou très allégées dans ton calcul. Les dimensions qui comptent pour vous : la qualité de la communication à distance, la confiance, l'engagement, la capacité à se sentir reliés malgré l'éloignement.`,
      };
    case 'distance_rare':
      return {
        title: 'Couple à distance, rencontres rares',
        body: `Vous vous voyez moins d'une fois par mois en vrai. C'est une configuration exigeante qui demande beaucoup de communication et de confiance. Plusieurs questions du test ont été neutralisées parce qu'elles supposaient une présence physique régulière. Lis ton analyse en gardant en tête que ce qui te porte au quotidien, c'est ce qui circule à distance avec ${partner} : la qualité d'écoute, la stabilité, l'engagement projeté.`,
      };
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
): string | null {
  if (!toneHints) return null;
  const { phase, toneRegister } = toneHints;

  // On ne rajoute la touche que pour les extrêmes de phase (lune de miel
  // et longue durée) où l'effet contextuel est le plus parlant.
  if (phase === 'consolidation' || phase === 'etablissement') return null;

  if (phase === 'lune_de_miel') {
    if (toneRegister === 'casual_warm') {
      return "C'est l'âge d'or des fondations. Ce que vous installez maintenant — façon de communiquer, de se respecter, de réparer — va vraiment compter pour la suite.";
    }
    return "Cette phase est précieuse : c'est celle où se posent les fondations. Ce qui s'installe maintenant — façon de dialoguer, de réparer, de respecter — devient le terreau des années suivantes.";
  }

  // longue_duree
  if (toneRegister === 'mature_warm') {
    return "Un couple qui dure à ce stade a déjà traversé beaucoup. Ce qui compte ici n'est plus l'intensité, c'est la profondeur. Ton analyse en tient compte.";
  }
  if (toneRegister === 'casual_warm') {
    return "Vous êtes ensemble depuis longtemps. Ce qui rend un couple solide à ce stade, c'est plus la profondeur que l'intensité — et ton test en tient compte dans la lecture.";
  }
  return "À ce stade de la relation, ce qui compte le plus n'est plus l'intensité passionnelle mais la profondeur du compagnonnage. Ton analyse est calibrée en conséquence.";
}

/* ---------------------------------------------------------------------------
 * 5. Helper portrait — note d'âge spécifique pour la page portrait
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
): string | null {
  if (!toneHints) return null;
  switch (toneHints.userBracket) {
    case 'young_adult':
      return "À ton âge, ce portrait se vit souvent dans les premiers vrais engagements. Les schémas qu'il décrit ne sont pas figés — c'est précisément le moment où tu peux décider lesquels garder et lesquels transformer.";
    case 'adult':
      return "Tu es dans une phase où la vie pro, les projets concrets et le couple s'imbriquent. Ce portrait éclaire ta manière d'arbitrer entre les trois — et où tu peux gagner en clarté.";
    case 'mid_life':
      return "À ce stade de vie, ce portrait prend souvent une couleur particulière : la charge logistique, les enfants éventuels, les questions de sens. Garde en tête que les patterns décrits peuvent se rejouer différemment dans cette saison.";
    case 'mature':
      return "Avec l'expérience accumulée, ce portrait se lit avec plus de recul. Beaucoup de ses points de vigilance, vous les avez probablement déjà traversés une fois. Ce qui compte maintenant : ce que vous choisissez d'en faire pour les années à venir.";
    case 'senior':
      return "Ce portrait, vous l'incarnez depuis longtemps. Le lire à ce stade de vie n'est pas un diagnostic mais un miroir : qu'est-ce qui résonne encore, qu'est-ce qui a changé, qu'est-ce que vous voulez transmettre.";
    case 'unknown':
    default:
      return null;
  }
}
