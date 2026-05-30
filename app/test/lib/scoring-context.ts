/* ============================================================================
 * scoring-context.ts
 * ----------------------------------------------------------------------------
 * Module central de pondération CONTEXTUELLE du scoring.
 *
 * Deux familles d'ajustements, qui agissent à des étages différents et se
 * cumulent SANS interaction aberrante :
 *
 *   1. CONFIGURATION DE DISTANCE (au niveau QUESTION, avant agrégation)
 *      -> Certaines questions supposent une vie commune ou un contact quotidien
 *         physique. Pour les couples à distance, on les neutralise ou on
 *         réduit leur poids dans l'agrégation de la dimension.
 *      -> Plus la fréquence des rencontres est basse, plus l'effet est marqué.
 *
 *   2. PHASE DE DURÉE DE LA RELATION (au niveau DIMENSION, post-agrégation)
 *      -> Les normes statistiques évoluent avec la durée du couple
 *         (Perel 2006, Gottman, Sternberg). Une intensité passionnelle moindre
 *         est normale en phase longue durée et ne doit pas faire chuter le
 *         score comme elle le ferait en lune de miel.
 *      -> On applique un coefficient multiplicateur par dimension, borné 0-100.
 *
 * RÈGLE ABSOLUE : ces coefficients ne sont JAMAIS exposés à l'utilisateur.
 * L'utilisateur voit son portrait et ses 7 dimensions, pas la mécanique.
 *
 * RÈGLE SCIENTIFIQUE : âge et écart d'âge ne modifient PAS le score
 * (cf. portrait-tone.ts pour leur usage strictement narratif).
 * ==========================================================================*/

import type { Answer, DimensionId } from './types';
import type { RelationshipPhase } from './duration';

/* ---------------------------------------------------------------------------
 * 1. DISTANCE — contexte de cohabitation
 * -------------------------------------------------------------------------*/

/**
 * Contexte de cohabitation, dérivé de Q2 (relationship_status) +
 * Q2_BIS_distance_frequency (optionnelle, déclenchée si Q2 == long_distance).
 *
 * - cohab           : le couple vit ensemble (ou se voit quotidiennement)
 *                     → aucune pondération distance, tout est compté normalement.
 * - dating_no_cohab : "On se voit, sans habiter ensemble". Cas classique
 *                     du couple urbain non cohabitant, contact régulier.
 *                     → traité comme cohab (les questions cohab restent valides).
 * - distance_frequent : à distance MAIS se voient plusieurs fois par semaine.
 *                       Proche d'une cohabitation. Pas d'ajustement majeur.
 * - distance_regular  : à distance, se voient ~1 fois par semaine.
 *                       Quelques questions perdent un peu de pertinence.
 * - distance_monthly  : à distance, se voient 1-2 fois par mois.
 *                       Plusieurs questions cohab deviennent inadaptées.
 * - distance_rare     : à distance, moins d'une fois par mois.
 *                       Beaucoup de questions cohab sont inapplicables.
 */
export type DistanceContext =
  | 'cohab'
  | 'distance_frequent'
  | 'distance_regular'
  | 'distance_monthly'
  | 'distance_rare';

/**
 * Détermine le contexte de distance à partir des réponses Q2 et Q2_BIS.
 * Si Q2 n'est pas répondue, on retombe sur 'cohab' (référence neutre).
 */
export function getDistanceContext(
  answers: Record<string, Answer>,
): DistanceContext {
  const q2 = answers.Q2?.key;
  if (q2 !== 'long_distance') return 'cohab';

  // Q2 == long_distance : on regarde la fréquence des rencontres
  const freq = answers.Q2_BIS_distance_frequency?.key;
  switch (freq) {
    case 'see_often':
      return 'distance_frequent';
    case 'see_regular':
      return 'distance_regular';
    case 'see_monthly':
      return 'distance_monthly';
    case 'see_rarely':
      return 'distance_rare';
    default:
      // Fréquence non renseignée mais long_distance signalé :
      // on prend une posture intermédiaire (cas le plus fréquent).
      return 'distance_regular';
  }
}

/**
 * Table des modificateurs de poids par question, selon le contexte distance.
 *
 * Coefficient entre 0 et 1 appliqué au poids de la question lors de
 * l'agrégation de la dimension.
 *   - 0      = question neutralisée (retirée du calcul)
 *   - 0.5    = poids divisé par deux
 *   - 0.7    = poids légèrement réduit
 *   - 1      = poids normal (défaut implicite, non listé)
 *
 * Recensement complet (cohabitation-dépendantes) :
 *   - Q15  "Ton partenaire termine sa journée et vous échangez" (accueil le soir)
 *   - Q26  "Fréquence des moments de tendresse non sexuelle (câlins...)"
 *   - Q25  "Qualité de votre intimité physique en ce moment"
 *   - Q27  "Journée difficile, comment il te réconforte (câlin, présence)"
 *   - Q39  "Tu sors bouleversé, comment il réagit"
 *
 * Les autres questions (Q11 conversations profondes, Q14 expressions
 * d'appréciation, Q16 rire ensemble...) restent valides à distance car
 * réalisables par téléphone/visio.
 */
const COHAB_QUESTION_MODIFIERS: Record<
  string,
  Partial<Record<DistanceContext, number>>
> = {
  // Q15 : scène d'accueil le soir à la maison → entièrement cohab
  Q15: {
    distance_frequent: 0.5, // se voient souvent, scène applicable parfois
    distance_regular: 0,
    distance_monthly: 0,
    distance_rare: 0,
  },
  // Q26 : tendresse physique quotidienne (câlins, caresses, baisers tendres)
  Q26: {
    distance_frequent: 0.5,
    distance_regular: 0,
    distance_monthly: 0,
    distance_rare: 0,
  },
  // Q25 : qualité intimité physique — reste pertinente à distance,
  // mais forcément moins fréquente. Poids réduit mais non nul.
  Q25: {
    distance_frequent: 0.8,
    distance_regular: 0.6,
    distance_monthly: 0.5,
    distance_rare: 0.4,
  },
  // Q27 : réconfort journée difficile (câlin, présence physique)
  Q27: {
    distance_frequent: 0.9,
    distance_regular: 0.7,
    distance_monthly: 0.6,
    distance_rare: 0.5,
  },
  // Q39 : réaction quand bouleversé (occupé/téléphone…)
  Q39: {
    distance_frequent: 0.9,
    distance_regular: 0.7,
    distance_monthly: 0.6,
    distance_rare: 0.5,
  },
};

/**
 * Retourne le multiplicateur de poids à appliquer à une question donnée
 * pour un contexte distance donné. Renvoie 1 si la question n'est pas
 * cohab-dépendante (cas par défaut, aucune pondération).
 */
export function getDistanceWeightFactor(
  questionId: string,
  context: DistanceContext,
): number {
  if (context === 'cohab') return 1;
  const entry = COHAB_QUESTION_MODIFIERS[questionId];
  if (!entry) return 1;
  return entry[context] ?? 1;
}

/* ---------------------------------------------------------------------------
 * 2. PHASE — coefficients de durée par dimension
 * -------------------------------------------------------------------------*/

/**
 * Tableau des coefficients par phase × dimension.
 * Appliqué au score AGRÉGÉ de chaque dimension (0-100), borné après calcul.
 *
 * Logique de calibration (toutes valeurs entre 0.90 et 1.10, max ±10 %) :
 *
 *  - LUNE DE MIEL (0-18 mois) :
 *      Intimité/affection/engagement sont l'évidence biologique de la
 *      limerence ; on ne récompense pas un état initial obligatoire.
 *      Communication / conflits prennent plus de poids car bien
 *      communiquer si tôt est le vrai prédicteur (Gottman).
 *
 *  - CONSOLIDATION (18 m - 5 ans) :
 *      Phase de référence. Tous les coefficients à 1.00.
 *
 *  - ÉTABLISSEMENT (5-15 ans) :
 *      La baisse d'intensité physique est statistiquement normale
 *      (Perel 2006) → indulgence sur intimité/affection.
 *      Exigence accrue sur la réparation de conflits (5 ans pour apprendre).
 *
 *  - LONGUE DURÉE (15+ ans) :
 *      Le compagnonnage profond domine sur l'intensité.
 *      Indulgence maximale sur intimité/affection. Exigence maximale
 *      sur la réparation des conflits.
 *
 * Bornes appliquées : tout score reste dans [0, 100] après ajustement.
 */
const PHASE_DIMENSION_COEFFICIENTS: Record<
  DimensionId,
  Record<RelationshipPhase, number>
> = {
  intimite: {
    lune_de_miel: 0.95,
    consolidation: 1.00,
    etablissement: 1.05,
    longue_duree: 1.10,
  },
  affection_appreciation: {
    lune_de_miel: 0.95,
    consolidation: 1.00,
    etablissement: 1.05,
    longue_duree: 1.08,
  },
  communication: {
    lune_de_miel: 1.05,
    consolidation: 1.00,
    etablissement: 1.00,
    longue_duree: 1.00,
  },
  conflits_reparation: {
    lune_de_miel: 1.05,
    consolidation: 1.00,
    etablissement: 0.95,
    longue_duree: 0.92,
  },
  confiance_attachement: {
    lune_de_miel: 1.00,
    consolidation: 1.00,
    etablissement: 1.00,
    longue_duree: 1.00,
  },
  engagement_projet: {
    lune_de_miel: 0.90,
    consolidation: 1.00,
    etablissement: 1.05,
    longue_duree: 1.05,
  },
  soutien_coregulation: {
    lune_de_miel: 0.95,
    consolidation: 1.00,
    etablissement: 1.02,
    longue_duree: 1.05,
  },
};

/**
 * Applique les coefficients de phase à un jeu de scores bruts par dimension.
 * Le résultat est borné [0, 100] et arrondi.
 *
 * @param rawScores  Scores 0-100 issus de l'agrégation par dimension
 * @param phase      Phase de durée de la relation (calculée depuis Q0)
 * @returns          Nouveau jeu de scores ajustés, bornés 0-100
 */
export function applyPhaseCoefficients(
  rawScores: Record<DimensionId, number>,
  phase: RelationshipPhase,
): Record<DimensionId, number> {
  const out = {} as Record<DimensionId, number>;
  for (const dim of Object.keys(rawScores) as DimensionId[]) {
    const coef = PHASE_DIMENSION_COEFFICIENTS[dim]?.[phase] ?? 1;
    const adjusted = Math.round(rawScores[dim] * coef);
    out[dim] = Math.max(0, Math.min(100, adjusted));
  }
  return out;
}

/* ---------------------------------------------------------------------------
 * 3. EXPORTS de debug (utilisés UNIQUEMENT par les tests, jamais l'UI)
 * -------------------------------------------------------------------------*/

export const __internals = {
  COHAB_QUESTION_MODIFIERS,
  PHASE_DIMENSION_COEFFICIENTS,
};
