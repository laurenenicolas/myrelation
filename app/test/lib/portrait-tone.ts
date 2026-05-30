/* ============================================================================
 * portrait-tone.ts
 * ----------------------------------------------------------------------------
 * Module d'adaptation NARRATIVE du portrait selon l'âge et l'écart d'âge.
 *
 * RÈGLE ABSOLUE : ce module n'a AUCUN impact sur le calcul des scores.
 * À réponses identiques, le score est identique quel que soit l'âge.
 * Cette garantie protège la crédibilité scientifique du test.
 *
 * Ce module produit des "tone hints" : des indications structurées qui
 * permettent aux composants d'affichage du portrait (ResultsScreen,
 * portrait/[profileId]/page.tsx) d'adapter :
 *   - la tonalité (jeune adulte vs adulte mûr vs senior)
 *   - les exemples cités (références culturelles, étapes de vie)
 *   - le vocabulaire (familier vs posé)
 *   - la mention éventuelle de l'écart d'âge (s'il est significatif)
 *
 * Les composants utilisent ces hints comme bon leur semble : ils peuvent
 * sélectionner une variante de phrase, adapter un exemple, ou simplement
 * les ignorer. Aucune logique de scoring ne dépend de ce fichier.
 * ==========================================================================*/

import type { RelationshipPhase } from './duration';
import type { DistanceContext } from './scoring-context';

/* ---------------------------------------------------------------------------
 * Tranches d'âge
 * -------------------------------------------------------------------------*/

/**
 * Tranches d'âge utilisées pour adapter la tonalité du portrait.
 *
 *  - young_adult  : 18-25 ans (étudiant, début vie pro, peu d'engagements)
 *  - adult        : 26-35 ans (vie pro installée, parfois cohab, premiers projets)
 *  - mid_life     : 36-50 ans (souvent enfants, mid-life concerns, charge)
 *  - mature       : 51-65 ans (enfants grands, transitions, recalibrage)
 *  - senior       : 66+ ans   (retraite, compagnonnage long, sens)
 *  - unknown      : âge non renseigné (rare, on tombe sur une tonalité neutre)
 */
export type AgeBracket =
  | 'young_adult'
  | 'adult'
  | 'mid_life'
  | 'mature'
  | 'senior'
  | 'unknown';

export function getAgeBracket(age: number | undefined): AgeBracket {
  if (age === undefined || isNaN(age)) return 'unknown';
  if (age < 26) return 'young_adult';
  if (age < 36) return 'adult';
  if (age < 51) return 'mid_life';
  if (age < 66) return 'mature';
  return 'senior';
}

/* ---------------------------------------------------------------------------
 * Écart d'âge
 * -------------------------------------------------------------------------*/

/**
 * Catégorisation de l'écart d'âge entre les deux partenaires.
 *
 *  - none        : moins de 3 ans d'écart, pair classique
 *  - small       : 3-7 ans, écart léger non remarquable
 *  - notable     : 8-14 ans, écart significatif à évoquer avec délicatesse
 *  - large       : 15+ ans, écart majeur qui peut influencer la dynamique
 *                  (rythmes de vie, étapes de vie décalées, attentes)
 *  - unknown     : âge d'un des deux partenaires non renseigné
 */
export type AgeGapCategory = 'none' | 'small' | 'notable' | 'large' | 'unknown';

export type AgeGap = {
  years: number | undefined; // valeur absolue en années, undefined si inconnu
  category: AgeGapCategory;
  /** True si l'utilisateur est le plus âgé des deux */
  userIsOlder: boolean | undefined;
};

export function computeAgeGap(
  userAge: number | undefined,
  partnerAge: number | undefined,
): AgeGap {
  if (
    userAge === undefined ||
    partnerAge === undefined ||
    isNaN(userAge) ||
    isNaN(partnerAge)
  ) {
    return { years: undefined, category: 'unknown', userIsOlder: undefined };
  }
  const years = Math.abs(userAge - partnerAge);
  const userIsOlder = userAge > partnerAge;
  let category: AgeGapCategory;
  if (years < 3) category = 'none';
  else if (years < 8) category = 'small';
  else if (years < 15) category = 'notable';
  else category = 'large';
  return { years, category, userIsOlder };
}

/* ---------------------------------------------------------------------------
 * Tone hints (sortie du module)
 * -------------------------------------------------------------------------*/

export type PortraitToneHints = {
  /** Tranche d'âge de l'utilisateur */
  userBracket: AgeBracket;
  /** Tranche d'âge du partenaire */
  partnerBracket: AgeBracket;
  /** Écart d'âge structuré */
  ageGap: AgeGap;
  /** Phase de durée (réexposée ici pour faciliter la composition côté UI) */
  phase: RelationshipPhase;
  /** Contexte distance (réexposé ici pour la même raison) */
  distanceContext: DistanceContext;
  /**
   * Si true, le portrait peut mentionner explicitement l'écart d'âge
   * (parce qu'il est notable ou large). Si false, ne pas en parler.
   */
  shouldMentionAgeGap: boolean;
  /**
   * Registre conseillé pour la narration :
   *  - 'casual_warm'   : pour young_adult / adult (familier, chaleureux, tutoiement marqué)
   *  - 'grounded'      : pour mid_life (posé, ancré, références concrètes)
   *  - 'mature_warm'   : pour mature / senior (respectueux, élégant, sens)
   */
  toneRegister: 'casual_warm' | 'grounded' | 'mature_warm';
};

/**
 * Calcule l'ensemble des tone hints à partir des données contextuelles.
 * Appelé une fois par calculateQuizResults().
 *
 * Cette fonction est PURE et n'a aucun effet sur les scores.
 */
export function computePortraitToneHints(input: {
  userAge: number | undefined;
  partnerAge: number | undefined;
  phase: RelationshipPhase;
  distanceContext: DistanceContext;
}): PortraitToneHints {
  const { userAge, partnerAge, phase, distanceContext } = input;
  const userBracket = getAgeBracket(userAge);
  const partnerBracket = getAgeBracket(partnerAge);
  const ageGap = computeAgeGap(userAge, partnerAge);

  // Registre : on s'aligne sur la tranche de l'utilisateur, plus parlante
  // pour la lecture du portrait.
  let toneRegister: PortraitToneHints['toneRegister'];
  switch (userBracket) {
    case 'young_adult':
    case 'adult':
      toneRegister = 'casual_warm';
      break;
    case 'mid_life':
      toneRegister = 'grounded';
      break;
    case 'mature':
    case 'senior':
      toneRegister = 'mature_warm';
      break;
    default:
      toneRegister = 'grounded';
  }

  // On ne mentionne l'écart que s'il est notable (8+) ou large (15+).
  const shouldMentionAgeGap =
    ageGap.category === 'notable' || ageGap.category === 'large';

  return {
    userBracket,
    partnerBracket,
    ageGap,
    phase,
    distanceContext,
    shouldMentionAgeGap,
    toneRegister,
  };
}
