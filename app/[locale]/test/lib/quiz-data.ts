import quizJson from '../data/quiz.json';
import profilesJson from '../data/profiles.json';
import quizEnJson from '../data/quiz.en.json';
import profilesEnJson from '../data/profiles.en.json';
import type { Locale } from '../../../../lib/i18n';
import type {
  AdaptiveBranch,
  Block,
  DimensionId,
  DimensionLevel,
  ProfileData,
  Question,
} from './types';

export const blocks = quizJson.blocks as unknown as Block[];

export const adaptiveBranches = quizJson.adaptive_branches as unknown as Record<
  string,
  AdaptiveBranch
>;

export const designSystem = quizJson.design_system as {
  base_bg: string;
  accent_primary: string;
  accent_secondary: string;
  text_primary: string;
  text_secondary: string;
  border_subtle: string;
  warning_soft?: string;
  block_colors: Record<string, string>;
};

export const profiles = profilesJson.profiles_24 as unknown as ProfileData[];

export const attachmentStyles = profilesJson.attachment_styles as Record<
  string,
  { name: string; description: string; population_pct: number; core_strength: string }
>;

export const relationalPatternsMeta = profilesJson.relational_patterns as Record<
  string,
  { name: string; description: string; core_strength: string }
>;

/** Index id → question (questions des blocs + branches adaptatives). */
function indexQuestions(
  blockList: Block[],
  branches: Record<string, AdaptiveBranch>,
): Record<string, Question> {
  const flat: Question[] = [];
  for (const block of blockList) {
    for (const q of block.questions) flat.push(q);
  }
  for (const id of Object.keys(branches)) {
    const b = branches[id];
    flat.push({ ...b, id });
  }
  const index: Record<string, Question> = {};
  for (const q of flat) index[q.id] = q;
  return index;
}

const byId = indexQuestions(blocks, adaptiveBranches);

export function getQuestionById(id: string): Question | undefined {
  return byId[id];
}

export function getProfileById(id: string): ProfileData | undefined {
  return profiles.find((p) => p.id === id);
}

/**
 * Libellés des 7 dimensions du test. Ils sont volontairement IDENTIQUES aux
 * noms des 7 dimensions du programme (app/programme/data/dimensions.ts et
 * content/dimensions/*.ts), selon le mapping test → programme :
 *   affection_appreciation → langages_amour, conflits_reparation → gestion_conflits,
 *   confiance_attachement → attachement_securite, engagement_projet → projet_commun,
 *   soutien_coregulation → confiance.
 * Les identifiants techniques (clés) ne changent pas.
 */
export const dimensionLabels: Record<DimensionId, string> = {
  communication: 'Communication',
  affection_appreciation: 'Langages',
  conflits_reparation: 'Conflits',
  intimite: 'Intimité',
  confiance_attachement: 'Attachement',
  engagement_projet: 'Projet',
  soutien_coregulation: 'Confiance',
};

export const dimensionFullLabels: Record<DimensionId, string> = {
  communication: 'Communication et écoute',
  affection_appreciation: 'Langages d’amour',
  conflits_reparation: 'Gestion des conflits',
  intimite: 'Intimité et désir',
  confiance_attachement: 'Attachement et sécurité',
  engagement_projet: 'Projet commun',
  soutien_coregulation: 'Confiance et soutien',
};

// Couleur principale par dimension (pastel), identité visuelle (dots, accents, jauges)
export const dimensionColors: Record<DimensionId, string> = {
  communication: '#B5D4DD',
  affection_appreciation: '#F5C2A0',
  conflits_reparation: '#DCBAB0',
  intimite: '#F2BAC9',
  confiance_attachement: '#BAD3B8',
  engagement_projet: '#ECD9A2',
  soutien_coregulation: '#CCBAE5',
};

// Alias pour rétro-compat
export const dimensionColorsPrimary = dimensionColors;

// Couleurs deep par dimension, utilisées UNIQUEMENT pour le texte (contraste)
export const dimensionColorsDeep: Record<DimensionId, string> = {
  communication: '#5A8B97',
  affection_appreciation: '#B87555',
  conflits_reparation: '#9B6B5C',
  intimite: '#B36180',
  confiance_attachement: '#5F8862',
  engagement_projet: '#9C7E2A',
  soutien_coregulation: '#6E5AA8',
};

// Couleurs tint (fonds très doux) par dimension
export const dimensionColorsTint: Record<DimensionId, string> = {
  communication: '#F1F7F9',
  affection_appreciation: '#FDF2E8',
  conflits_reparation: '#F8EEE9',
  intimite: '#FBECF1',
  confiance_attachement: '#EEF5ED',
  engagement_projet: '#F9F2DE',
  soutien_coregulation: '#F1ECF8',
};

// Pills de niveau sémantiques (rouge → vert pastel)
export const dimensionLevelMeta: Record<
  DimensionLevel,
  { label: string; color: string; bg: string; range: [number, number] }
> = {
  // Mêmes seuils et mêmes mots que dans le programme (accueil, parcours).
  fragile:     { label: 'fragile', color: '#9C3F3F', bg: '#F8D7D7', range: [0, 30] },
  a_renforcer: { label: 'à renforcer', color: '#9C3F3F', bg: '#F8D7D7', range: [31, 50] },
  solide:      { label: 'solide', color: '#8E6E20', bg: '#F5E3B8', range: [51, 70] },
  excellent:   { label: 'excellent', color: '#386B33', bg: '#C2E0BD', range: [71, 100] },
};

export function getDimensionLevel(score: number): DimensionLevel {
  if (score <= 30) return 'fragile';
  if (score <= 50) return 'a_renforcer';
  if (score <= 70) return 'solide';
  return 'excellent';
}

/* ---------------------------------------------------------------------------
 * Version anglaise (mêmes identifiants, seuls les textes affichés changent)
 * -------------------------------------------------------------------------*/

export const dimensionLabelsEn: Record<DimensionId, string> = {
  communication: 'Communication',
  affection_appreciation: 'Languages',
  conflits_reparation: 'Conflict',
  intimite: 'Intimacy',
  confiance_attachement: 'Attachment',
  engagement_projet: 'Project',
  soutien_coregulation: 'Trust',
};

export const dimensionFullLabelsEn: Record<DimensionId, string> = {
  communication: 'Communication and listening',
  affection_appreciation: 'Love languages',
  conflits_reparation: 'Conflict management',
  intimite: 'Intimacy and desire',
  confiance_attachement: 'Attachment and security',
  engagement_projet: 'Shared project',
  soutien_coregulation: 'Trust and support',
};

// Mêmes couleurs et mêmes seuils que la version française, libellés anglais.
export const dimensionLevelMetaEn: typeof dimensionLevelMeta = {
  fragile: { ...dimensionLevelMeta.fragile, label: 'fragile' },
  a_renforcer: { ...dimensionLevelMeta.a_renforcer, label: 'to strengthen' },
  solide: { ...dimensionLevelMeta.solide, label: 'solid' },
  excellent: { ...dimensionLevelMeta.excellent, label: 'excellent' },
};

/**
 * Toutes les données du questionnaire et des portraits dans une langue.
 * Les identifiants sont identiques en français et en anglais.
 */
export type QuizData = {
  blocks: Block[];
  adaptiveBranches: Record<string, AdaptiveBranch>;
  profiles: ProfileData[];
  attachmentStyles: typeof attachmentStyles;
  relationalPatternsMeta: typeof relationalPatternsMeta;
  dimensionLabels: Record<DimensionId, string>;
  dimensionFullLabels: Record<DimensionId, string>;
  dimensionLevelMeta: typeof dimensionLevelMeta;
  getQuestionById: (id: string) => Question | undefined;
  getProfileById: (id: string) => ProfileData | undefined;
};

const QUIZ_DATA_FR: QuizData = {
  blocks,
  adaptiveBranches,
  profiles,
  attachmentStyles,
  relationalPatternsMeta,
  dimensionLabels,
  dimensionFullLabels,
  dimensionLevelMeta,
  getQuestionById,
  getProfileById,
};

const blocksEn = quizEnJson.blocks as unknown as Block[];
const adaptiveBranchesEn = quizEnJson.adaptive_branches as unknown as Record<
  string,
  AdaptiveBranch
>;
const profilesListEn = profilesEnJson.profiles_24 as unknown as ProfileData[];
const byIdEn = indexQuestions(blocksEn, adaptiveBranchesEn);

// Construit une seule fois (constante de module).
const QUIZ_DATA_EN: QuizData = {
  blocks: blocksEn,
  adaptiveBranches: adaptiveBranchesEn,
  profiles: profilesListEn,
  attachmentStyles: profilesEnJson.attachment_styles as typeof attachmentStyles,
  relationalPatternsMeta: profilesEnJson.relational_patterns as typeof relationalPatternsMeta,
  dimensionLabels: dimensionLabelsEn,
  dimensionFullLabels: dimensionFullLabelsEn,
  dimensionLevelMeta: dimensionLevelMetaEn,
  getQuestionById: (id) => byIdEn[id],
  getProfileById: (id) => profilesListEn.find((p) => p.id === id),
};

export function getQuizData(locale: Locale): QuizData {
  return locale === 'en' ? QUIZ_DATA_EN : QUIZ_DATA_FR;
}
