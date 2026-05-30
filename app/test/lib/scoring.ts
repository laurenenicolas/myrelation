import type {
  Answer,
  AttachmentScores,
  CoupleConfiguration,
  DimensionId,
  DimensionScores,
  GenderIdentity,
  PatternResult,
  Profile24Result,
  ProfileData,
  QuizResults,
  RedFlagLevel,
  RedFlags,
  RelationalPattern,
} from './types';
import { getQuestionById } from './quiz-data';
import { ageFromDate } from './genderize';
import { monthsSince, getPhase } from './duration';
import {
  applyPhaseCoefficients,
  getDistanceContext,
  getDistanceWeightFactor,
  type DistanceContext,
} from './scoring-context';
import { computePortraitToneHints } from './portrait-tone';

const DIM_KEYS: DimensionId[] = [
  'communication',
  'affection_appreciation',
  'conflits_reparation',
  'intimite',
  'confiance_attachement',
  'engagement_projet',
  'soutien_coregulation',
];

const PATTERN_KEYS: RelationalPattern[] = [
  'giver',
  'protector',
  'adventurer',
  'fusional',
  'independent',
  'builder',
];

/** Multi-select scenario : "bad is stronger than good" (Baumeister 2001). */
export function negativityWeightedAverage(scores: number[]): number {
  if (scores.length === 0) return 5;
  if (scores.length === 1) return scores[0];
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const min = Math.min(...scores);
  return 0.6 * mean + 0.4 * min;
}

function getNumericValue(a: Answer | undefined): number | undefined {
  if (!a) return undefined;
  if (typeof a.score === 'number') return a.score;
  if (typeof a.value === 'number') return a.value;
  return undefined;
}

function emptyAcc() {
  const acc: Record<DimensionId, { total: number; weight: number }> = {} as never;
  for (const k of DIM_KEYS) acc[k] = { total: 0, weight: 0 };
  return acc;
}

/**
 * Calcule les scores bruts par dimension à partir des réponses.
 *
 * @param answers          Réponses indexées par questionId
 * @param distanceContext  Contexte de cohabitation (cohab par défaut).
 *                         Si fourni, certaines questions cohab-dépendantes
 *                         (Q15, Q25, Q26, Q27, Q39) voient leur poids
 *                         réduit ou annulé pour les couples à distance.
 *                         Cf. scoring-context.ts.
 */
export function calculateDimensionScores(
  answers: Record<string, Answer>,
  distanceContext: DistanceContext = 'cohab',
): DimensionScores {
  const acc = emptyAcc();

  for (const [qid, ans] of Object.entries(answers)) {
    const q = getQuestionById(qid);
    if (!q) continue;

    // Modificateur distance : 1 si la question n'est pas cohab-dépendante,
    // sinon coefficient entre 0 (neutralisée) et 1 (pleinement comptée).
    const distFactor = getDistanceWeightFactor(qid, distanceContext);
    // Si la question est totalement neutralisée par la distance, on saute.
    if (distFactor === 0) continue;

    let s = getNumericValue(ans);
    if (s !== undefined) {
      if (q.scoring_inverse) s = 10 - s;
      const weight = (q.scoring_weight ?? 1) * distFactor;
      if (q.scoring_dimension) {
        acc[q.scoring_dimension].total += s * weight;
        acc[q.scoring_dimension].weight += weight;
      }
      if (q.scoring_secondary) {
        for (const [dim, w] of Object.entries(q.scoring_secondary)) {
          const d = dim as DimensionId;
          const wAdj = (w as number) * distFactor;
          acc[d].total += s * wAdj;
          acc[d].weight += wAdj;
        }
      }
    }

    // Q13 : Gottman cavaliers (penalty / bonus)
    if (qid === 'Q13' && ans.selected) {
      const penalties: Record<string, number> = {
        criticism: -2,
        contempt: -3,
        defensive: -1.5,
        withdraw: -1.5,
      };
      let bonus = 0;
      let penalty = 0;
      for (const k of ans.selected) {
        if (k in penalties) penalty += penalties[k];
        if (k === 'soft_assertive' || k === 'none_recognized') bonus += 5;
      }
      const cavScore = Math.max(0, Math.min(10, 7 + bonus + penalty));
      acc.communication.total += cavScore;
      acc.communication.weight += 1;
    }

    // Q22 : recurring conflict topics
    if (qid === 'Q22' && ans.selected) {
      const sel = ans.selected;
      let s2 = 5;
      if (sel.includes('no_recurring') && sel.length === 1) {
        s2 = 9;
        acc.engagement_projet.total += 9 * 0.3;
        acc.engagement_projet.weight += 0.3;
      } else if (sel.length <= 2) s2 = 7;
      else if (sel.length <= 5) s2 = 5;
      else s2 = 3;
      acc.conflits_reparation.total += s2;
      acc.conflits_reparation.weight += 1;
    }
  }

  // Q6_BIS_trust_crisis_depth
  if (answers.Q6_BIS_trust_crisis_depth?.key) {
    const map: Record<string, { conflits: number; conf: number }> = {
      open_wound: { conflits: -2, conf: -3 },
      ongoing_repair: { conflits: 0, conf: -1 },
      mostly_healed: { conflits: 1, conf: 0 },
      fully_healed: { conflits: 2, conf: 1 },
    };
    const m = map[answers.Q6_BIS_trust_crisis_depth.key];
    if (m) {
      acc.conflits_reparation.total += (5 + m.conflits) * 0.5;
      acc.conflits_reparation.weight += 0.5;
      acc.confiance_attachement.total += (5 + m.conf) * 0.5;
      acc.confiance_attachement.weight += 0.5;
    }
  }

  // Q6_BIS_new_baby
  if (answers.Q6_BIS_new_baby?.key) {
    const map: Record<string, { intim: number; sout: number }> = {
      closer: { intim: 0, sout: 1 },
      stable: { intim: 0, sout: 0 },
      distant: { intim: -1, sout: -0.5 },
      struggling: { intim: -1.5, sout: -1 },
    };
    const m = map[answers.Q6_BIS_new_baby.key];
    if (m) {
      acc.intimite.total += (5 + m.intim) * 0.3;
      acc.intimite.weight += 0.3;
      acc.soutien_coregulation.total += (5 + m.sout) * 0.3;
      acc.soutien_coregulation.weight += 0.3;
    }
  }

  // Q6_BIS_loss
  if (answers.Q6_BIS_loss?.key) {
    const map: Record<string, number> = {
      strong_support: 1.5,
      some_support: 0,
      each_alone: -1,
      created_distance: -1.5,
    };
    const v = map[answers.Q6_BIS_loss.key];
    if (v !== undefined) {
      acc.soutien_coregulation.total += (5 + v) * 0.4;
      acc.soutien_coregulation.weight += 0.4;
    }
  }

  // Q6_BIS_financial
  if (answers.Q6_BIS_financial?.key) {
    const map: Record<string, number> = {
      no_tension: 0.5,
      some_tension: -0.5,
      frequent: -1.5,
    };
    const v = map[answers.Q6_BIS_financial.key];
    if (v !== undefined) {
      acc.conflits_reparation.total += (5 + v) * 0.3;
      acc.conflits_reparation.weight += 0.3;
    }
  }

  // Q6_BIS_work
  if (answers.Q6_BIS_work?.key) {
    const map: Record<string, { aff: number; intim: number }> = {
      more_time: { aff: 0.5, intim: 0 },
      no_change: { aff: 0, intim: 0 },
      less_time: { aff: -0.5, intim: -0.5 },
    };
    const m = map[answers.Q6_BIS_work.key];
    if (m) {
      acc.affection_appreciation.total += (5 + m.aff) * 0.2;
      acc.affection_appreciation.weight += 0.2;
      acc.intimite.total += (5 + m.intim) * 0.2;
      acc.intimite.weight += 0.2;
    }
  }

  // Q7B betrayal status (moved early in v9, contributes -1.5 to confiance_attachement)
  if (answers.Q7B?.key) {
    const map: Record<string, number> = {
      never: 9,
      past_healed: 7,
      past_unhealed: 4,
      recent: 2,
      ongoing: 1,
    };
    const v = map[answers.Q7B.key];
    if (v !== undefined) {
      acc.confiance_attachement.total += v * 1.5;
      acc.confiance_attachement.weight += 1.5;
    }
  }

  const out: DimensionScores = {} as never;
  for (const k of DIM_KEYS) {
    if (acc[k].weight === 0) out[k] = 50;
    else out[k] = Math.max(0, Math.min(100, Math.round((acc[k].total / acc[k].weight) * 10)));
  }
  return out;
}

/* --------- ATTACHMENT (ECR-R, v9 IDs) --------- */

export function calculateAttachment(answers: Record<string, Answer>): AttachmentScores {
  let aT = 0;
  let aW = 0;
  let vT = 0;
  let vW = 0;

  // Q29 trust (anxiety inverse)
  if (answers.Q29 && typeof answers.Q29.value === 'number') {
    aT += (10 - answers.Q29.value) * 10;
    aW += 1;
  }
  // Q30 worry about losing (anxiety direct)
  if (answers.Q30 && typeof answers.Q30.value === 'number') {
    aT += answers.Q30.value * 10;
    aW += 1;
  }
  // Q31 v9 : value haute = la personne s'appuie sur le partenaire (anti-évitement).
  // Donc Q31 basse contribue à l'évitement.
  if (answers.Q31 && typeof answers.Q31.value === 'number') {
    vT += (10 - answers.Q31.value) * 10 * 0.7;
    vW += 0.7;
  }
  // Q31_BIS : si la personne s'appuie mais que c'est difficile → évitement
  if (
    answers.Q31_BIS_dependency_comfort &&
    typeof answers.Q31_BIS_dependency_comfort.value === 'number'
  ) {
    vT += answers.Q31_BIS_dependency_comfort.value * 10 * 0.8;
    vW += 0.8;
  }
  // Q32 distance reaction (compound)
  if (answers.Q32?.key) {
    switch (answers.Q32.key) {
      case 'panic':
        aT += 80;
        aW += 1;
        break;
      case 'anxious':
        aT += 65;
        aW += 1;
        break;
      case 'neutral_curious':
        aT += 25;
        vT += 25;
        aW += 0.5;
        vW += 0.5;
        break;
      case 'relief':
        vT += 65;
        vW += 1;
        break;
      case 'indifferent':
        vT += 80;
        vW += 1;
        break;
    }
  }
  // Q33 closeness reaction (avoidance, weight 1.2)
  if (answers.Q33?.key) {
    const map: Record<string, number> = {
      happy_welcome: 10,
      happy_some_caution: 30,
      neutral: 50,
      uncomfortable: 75,
      very_uncomfortable: 90,
    };
    vT += (map[answers.Q33.key] ?? 50) * 1.2;
    vW += 1.2;
  }
  // Q34 emotional safety (anxiety inverse, weight 1.5)
  if (answers.Q34 && typeof answers.Q34.value === 'number') {
    aT += (10 - answers.Q34.value) * 10 * 1.5;
    aW += 1.5;
  }
  // Adaptive Q32_BIS anxiety
  if (
    answers.Q32_BIS_anxiety_confirm &&
    typeof answers.Q32_BIS_anxiety_confirm.value === 'number'
  ) {
    aT += answers.Q32_BIS_anxiety_confirm.value * 10 * 0.8;
    aW += 0.8;
  }
  // Adaptive Q33_BIS avoidance
  if (answers.Q33_BIS_avoidance_confirm?.key) {
    const map: Record<string, number> = {
      communicate: 25,
      shut_down: 70,
      leave_physically: 80,
      fake_busy: 70,
    };
    vT += (map[answers.Q33_BIS_avoidance_confirm.key] ?? 50) * 0.8;
    vW += 0.8;
  }

  const anxiety = aW > 0 ? Math.round(aT / aW) : 50;
  const avoidance = vW > 0 ? Math.round(vT / vW) : 50;

  const anxH = anxiety >= 40;
  const avoH = avoidance >= 40;
  let style: AttachmentScores['style'];
  if (!anxH && !avoH) style = 'secure';
  else if (anxH && !avoH) style = 'anxious';
  else if (!anxH && avoH) style = 'avoidant';
  else style = 'disorganized';

  if (Math.abs(anxiety - 40) <= 5 && Math.abs(avoidance - 40) <= 5) {
    style = anxiety > avoidance ? 'anxious' : 'avoidant';
  }

  return { anxiety, avoidance, style };
}

/* --------- RED FLAGS INDEX --------- */

function getRedFlagLevel(index: number, fearFlag: boolean): RedFlagLevel {
  if (fearFlag) return 'critical';
  if (index <= 20) return 'green';
  if (index <= 45) return 'amber';
  if (index <= 70) return 'red';
  return 'critical';
}

export function calculateRedFlags(answers: Record<string, Answer>): RedFlags {
  let raw = 0;
  let fearFlag = false;

  // Q43 multi_select with flag_weight
  if (answers.Q43?.selected) {
    const w: Record<string, number> = {
      checks_phone: 2,
      controls_outings: 3,
      isolation: 3,
      jealousy_scenes: 2,
      walking_eggshells: 3,
      none: 0,
    };
    for (const k of answers.Q43.selected) raw += w[k] ?? 0;
  }

  // Q7B betrayal status (formerly Q44 — moved to context block in v9)
  if (answers.Q7B?.key) {
    const w: Record<string, number> = {
      never: 0,
      past_healed: 1,
      past_unhealed: 3,
      recent: 4,
      ongoing: 5,
    };
    raw += w[answers.Q7B.key] ?? 0;
  }

  // Q45 safety in conflict
  if (answers.Q45?.key) {
    const w: Record<string, number> = {
      never: 0,
      rarely_emotional: 2,
      sometimes: 3,
      often: 4,
      fear: 5,
    };
    raw += w[answers.Q45.key] ?? 0;
    if (answers.Q45.key === 'fear') fearFlag = true;
  }

  // Q46 respect (inverse, slider 0-10)
  if (answers.Q46 && typeof answers.Q46.value === 'number') {
    raw += (10 - answers.Q46.value) * 0.5;
  }

  // Q22 jealousy soft flag
  if (answers.Q22?.selected?.includes('jealousy')) raw += 1;

  const index = Math.min(100, Math.max(0, Math.round((raw / 26) * 100)));
  const level = getRedFlagLevel(index, fearFlag);
  return { index, level, showResources: level === 'red' || level === 'critical', fearFlag };
}

/* --------- TOP 3 PATTERNS --------- */

export function calculatePatternTop3(answers: Record<string, Answer>): PatternResult[] {
  const s: Record<RelationalPattern, number> = {
    giver: 0,
    protector: 0,
    adventurer: 0,
    fusional: 0,
    independent: 0,
    builder: 0,
  };

  if (answers.Q47?.selected) {
    const map: Record<string, RelationalPattern> = {
      complicit: 'adventurer',
      stable_secure: 'builder',
      respect_independent: 'independent',
      fused_inseparable: 'fusional',
      i_take_care: 'giver',
      protective: 'protector',
      passionate_intense: 'adventurer',
    };
    const w = [1, 0.7, 0.4];
    answers.Q47.selected.forEach((k, i) => {
      if (map[k] && i < w.length) s[map[k]] += w[i] * 55;
    });
  }

  if (answers.Q17?.ranked && answers.Q17.ranked.length > 0) {
    const langMap: Record<string, RelationalPattern> = {
      acts_service: 'giver',
      words_affirmation: 'giver',
      quality_time: 'fusional',
      physical_touch: 'fusional',
      gifts: 'giver',
    };
    const top = answers.Q17.ranked[0];
    if (langMap[top]) s[langMap[top]] += 20;
    const second = answers.Q17.ranked[1];
    if (second && langMap[second]) s[langMap[second]] += 10;
  }

  const q36 = getNumericValue(answers.Q36) ?? 5;
  const q38 = getNumericValue(answers.Q38) ?? 5;
  if (q36 + q38 >= 14) s.builder += 12;

  const q26 = getNumericValue(answers.Q26) ?? 5;
  const q28 = getNumericValue(answers.Q28) ?? 5;
  if (q26 + q28 >= 14) s.fusional += 8;

  const q42 = getNumericValue(answers.Q42) ?? 5;
  if (q42 >= 7) {
    s.protector += 2.5;
    s.builder += 2.5;
  }

  const total = Object.values(s).reduce((a, b) => a + b, 0) || 1;
  const pct = (Object.entries(s) as [RelationalPattern, number][])
    .map(([pattern, score]) => ({ pattern, percentage: Math.round((score / total) * 100) }))
    .sort((a, b) => b.percentage - a.percentage);

  const top = pct.filter((p) => p.percentage >= 10).slice(0, 3);
  return top.length >= 2 ? top : pct.slice(0, 2);
}

export function calculateProfile24Top3(
  style: AttachmentScores['style'],
  patternTop3: PatternResult[],
): Profile24Result[] {
  return patternTop3.map((p) => ({
    profileId: `${style}_${p.pattern}`,
    pattern: p.pattern,
    percentage: p.percentage,
  }));
}

/* --------- ORCHESTRATOR --------- */

export function calculateQuizResults(
  answers: Record<string, Answer>,
  metadata: { startedAt: number; branchesTriggered: string[] },
): QuizResults {
  // -----------------------------------------------------------------------
  // 1. Contexte : durée, phase, distance.
  //    Ces trois éléments conditionnent la suite. Aucun n'est exposé à l'UI
  //    tel quel (sauf relationshipDurationMonths/Phase qui sont utilisés
  //    pour adapter le texte narratif, pas les bandes de score).
  // -----------------------------------------------------------------------
  const relationshipDurationMonths = monthsSince(answers.Q0?.value as string);
  const relationshipPhase = getPhase(relationshipDurationMonths);
  const distanceContext = getDistanceContext(answers);

  // -----------------------------------------------------------------------
  // 2. Scores bruts par dimension, avec pondération DISTANCE appliquée
  //    au niveau des questions (Q15/Q26 neutralisées si distance régulière,
  //    Q25/Q27/Q39 poids réduit selon fréquence). Cf. scoring-context.ts.
  // -----------------------------------------------------------------------
  const rawDimensionScores = calculateDimensionScores(answers, distanceContext);

  // -----------------------------------------------------------------------
  // 3. Pondération PHASE de durée appliquée au niveau dimension
  //    (multiplicateur 0.90-1.10 selon dimension × phase, borné 0-100).
  //    Cf. PHASE_DIMENSION_COEFFICIENTS dans scoring-context.ts.
  // -----------------------------------------------------------------------
  const dimensionScores = applyPhaseCoefficients(rawDimensionScores, relationshipPhase);

  // -----------------------------------------------------------------------
  // 4. Calculs annexes (attachement, red flags, patterns) inchangés.
  //    Ils sont sur des échelles séparées et ne sont pas affectés par
  //    les pondérations contextuelles (par décision : ECR-R doit rester
  //    comparable à la littérature, et l'index red flags est un signal
  //    de sécurité qui ne doit pas être adouci par la phase).
  // -----------------------------------------------------------------------
  const attachment = calculateAttachment(answers);
  const redFlags = calculateRedFlags(answers);
  const patternTop3 = calculatePatternTop3(answers);
  const profileTop3 = calculateProfile24Top3(attachment.style, patternTop3);
  const primaryProfileId = profileTop3[0]?.profileId ?? `${attachment.style}_builder`;

  // Q8 is now a choice question with `score` field
  const q8score = getNumericValue(answers.Q8);
  const satisfactionGlobale = q8score ?? 5;

  // -----------------------------------------------------------------------
  // 5. Métadonnées démographiques. RÈGLE : âge et écart d'âge ne touchent
  //    PAS le score (cf. portrait-tone.ts). Ils alimentent uniquement les
  //    `toneHints` pour adapter la formulation du portrait.
  // -----------------------------------------------------------------------
  const genderIdentity = (answers.Q3?.key ?? 'other') as GenderIdentity;
  const coupleConfiguration = (answers.Q4?.key ?? 'prefer_not_say') as CoupleConfiguration;
  const userAge = ageFromDate(answers.Q1?.value as string);
  const partnerAge = ageFromDate(answers.Q1B?.value as string);
  const userFirstName =
    typeof answers.Q1A?.value === 'string' ? (answers.Q1A.value as string).trim() : undefined;
  const partnerFirstName =
    typeof answers.Q1C?.value === 'string' ? (answers.Q1C.value as string).trim() : undefined;

  // Tone hints : pour le portrait UNIQUEMENT, jamais pour le score.
  const toneHints = computePortraitToneHints({
    userAge,
    partnerAge,
    phase: relationshipPhase,
    distanceContext,
  });

  return {
    dimensionScores,
    attachment,
    redFlags,
    patternTop3,
    profileTop3,
    primaryProfileId,
    satisfactionGlobale,
    genderIdentity,
    coupleConfiguration,
    userAge,
    partnerAge,
    userFirstName,
    partnerFirstName,
    relationshipDurationMonths,
    relationshipPhase,
    distanceContext,
    toneHints,
    metadata: {
      completedAt: Date.now(),
      durationSeconds: (Date.now() - metadata.startedAt) / 1000,
      questionsAnswered: Object.keys(answers).length,
      branchesTriggered: metadata.branchesTriggered,
    },
  };
}

export function fallbackProfile(profile24Id: string, profiles: ProfileData[]): ProfileData {
  const found = profiles.find((p) => p.id === profile24Id);
  if (found) return found;
  const [style] = profile24Id.split('_');
  const sameStyle = profiles.find((p) => p.id.startsWith(`${style}_`));
  return sameStyle ?? profiles[0];
}
