export type DimensionId =
  | 'communication'
  | 'affection_appreciation'
  | 'conflits_reparation'
  | 'intimite'
  | 'confiance_attachement'
  | 'engagement_projet'
  | 'soutien_coregulation';

export type AttachmentStyle = 'secure' | 'anxious' | 'avoidant' | 'disorganized';

export type RelationalPattern =
  | 'giver'
  | 'protector'
  | 'adventurer'
  | 'fusional'
  | 'independent'
  | 'builder';

export type RedFlagLevel = 'green' | 'amber' | 'red' | 'critical';

export type GenderIdentity = 'woman' | 'man' | 'non_binary' | 'other';
export type CoupleConfiguration =
  | 'different_gender'
  | 'same_gender'
  | 'non_binary_couple'
  | 'prefer_not_say';

export type DimensionLevel = 'fragile' | 'a_renforcer' | 'solide' | 'excellent';

export type QuestionType =
  | 'choice'
  | 'slider'
  | 'multi_select'
  | 'multi_select_scenario'
  | 'scenario'
  | 'rank_priorities'
  | 'date_picker'
  | 'text_input';

export type Option = {
  key: string;
  label: string;
  score?: number;
  cavalier?: string;
  attachment?: string;
  cycle?: string;
  pattern?: string;
  weight?: string;
  flag_weight?: number;
};

export type Question = {
  id: string;
  type: QuestionType;
  label: string;
  subtitle?: string;
  intro?: string;
  placeholder?: string;
  options?: Option[];
  items?: Option[];
  min?: number;
  max?: number;
  default?: number;
  initial_visual_position?: number;
  requires_interaction?: boolean;
  min_label?: string;
  max_label?: string;
  max_select?: number;
  required?: boolean;
  scoring?: string;
  scoring_dimension?: DimensionId;
  scoring_secondary?: Partial<Record<DimensionId, number>>;
  scoring_weight?: number;
  scoring_inverse?: boolean;
  scoring_method?: 'average' | 'negativity_weighted_average';
  scoring_logic?: string;
  ecr_axis?: string;
  ecr_weight?: number;
  store_as?: string;
  source?: string;
  purpose?: string;
  branching_logic?: Record<string, string>;
  safety_critical?: boolean;
};

export type Block = {
  id: string;
  block_index: number;
  label: string;
  color_ref: string;
  transition_text?: string;
  dimension?: DimensionId | 'red_flags_index';
  questions_count: number;
  questions: Question[];
  block_logic?: string;
  block_purpose?: string;
  safety_note?: string;
};

export type AdaptiveBranch = Question & {
  trigger: string;
  insert_after: string;
};

export type Answer = {
  questionId: string;
  key?: string;
  value?: number | string;
  selected?: string[];
  ranked?: string[];
  score?: number;
  touched?: boolean;
  answeredAt: number;
};

export type DimensionScores = Record<DimensionId, number>;

export type AttachmentScores = {
  anxiety: number;
  avoidance: number;
  style: AttachmentStyle;
};

export type RedFlags = {
  index: number;
  level: RedFlagLevel;
  showResources: boolean;
  fearFlag: boolean;
};

export type PatternResult = {
  pattern: RelationalPattern;
  percentage: number;
};

export type Profile24Result = {
  profileId: string;
  pattern: RelationalPattern;
  percentage: number;
};

export type RelationshipPhaseKey =
  | 'lune_de_miel'
  | 'consolidation'
  | 'etablissement'
  | 'longue_duree';

/**
 * Contexte de cohabitation, dérivé de Q2 + Q2_BIS_distance_frequency.
 * Cf. lib/scoring-context.ts pour la définition complète et l'usage.
 */
export type DistanceContextKey =
  | 'cohab'
  | 'distance_frequent'
  | 'distance_regular'
  | 'distance_monthly'
  | 'distance_rare';

/**
 * Indications de tonalité pour adapter la narration du portrait selon
 * l'âge / l'écart d'âge / la phase / le contexte distance.
 * NE MODIFIE JAMAIS LE SCORE. Cf. lib/portrait-tone.ts.
 */
export type PortraitToneHintsData = {
  userBracket: 'young_adult' | 'adult' | 'mid_life' | 'mature' | 'senior' | 'unknown';
  partnerBracket: 'young_adult' | 'adult' | 'mid_life' | 'mature' | 'senior' | 'unknown';
  ageGap: {
    years: number | undefined;
    category: 'none' | 'small' | 'notable' | 'large' | 'unknown';
    userIsOlder: boolean | undefined;
  };
  phase: RelationshipPhaseKey;
  distanceContext: DistanceContextKey;
  shouldMentionAgeGap: boolean;
  toneRegister: 'casual_warm' | 'grounded' | 'mature_warm';
};

export type QuizResults = {
  dimensionScores: DimensionScores;
  attachment: AttachmentScores;
  redFlags: RedFlags;
  patternTop3: PatternResult[];
  profileTop3: Profile24Result[];
  primaryProfileId: string;
  satisfactionGlobale: number;
  genderIdentity: GenderIdentity;
  coupleConfiguration: CoupleConfiguration;
  userFirstName?: string;
  partnerFirstName?: string;
  userAge?: number;
  partnerAge?: number;
  relationshipDurationMonths?: number;
  relationshipPhase: RelationshipPhaseKey;
  /** Contexte de cohabitation (cohab par défaut, sinon une nuance de distance) */
  distanceContext: DistanceContextKey;
  /** Hints pour la tonalité du portrait. JAMAIS exposés tels quels à l'UI. */
  toneHints: PortraitToneHintsData;
  metadata: {
    completedAt: number;
    durationSeconds: number;
    questionsAnswered: number;
    branchesTriggered: string[];
  };
};

export type ProfileData = {
  id: string;
  name: string;
  tagline: string;
  signature_quote: string;
  population_pct: number;
  compatibility_top_3: string[];
  compatibility_difficult: string[];
  icon: string;
  color_primary: string;
  strengths: string[];
  watchpoints: string[];
  typical_couple_dynamic: string;
  growth_path: string;
};
