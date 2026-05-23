import quizJson from '../data/quiz.json';
import profilesJson from '../data/profiles.json';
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

const flat: Question[] = [];
for (const block of blocks) {
  for (const q of block.questions) flat.push(q);
}
for (const id of Object.keys(adaptiveBranches)) {
  const b = adaptiveBranches[id];
  flat.push({ ...b, id });
}

const byId: Record<string, Question> = {};
for (const q of flat) byId[q.id] = q;

export function getQuestionById(id: string): Question | undefined {
  return byId[id];
}

export function getProfileById(id: string): ProfileData | undefined {
  return profiles.find((p) => p.id === id);
}

export const dimensionLabels: Record<DimensionId, string> = {
  communication: 'Communication',
  affection_appreciation: 'Affection',
  conflits_reparation: 'Conflits',
  intimite: 'Intimité',
  confiance_attachement: 'Confiance',
  engagement_projet: 'Engagement',
  soutien_coregulation: 'Soutien',
};

export const dimensionFullLabels: Record<DimensionId, string> = {
  communication: 'Communication & écoute',
  affection_appreciation: 'Affection & appréciation',
  conflits_reparation: 'Conflits & réparation',
  intimite: 'Intimité',
  confiance_attachement: 'Confiance & sécurité',
  engagement_projet: 'Engagement & projet',
  soutien_coregulation: 'Soutien & équipe',
};

export const dimensionColors: Record<DimensionId, string> = {
  communication: '#5B7C99',
  affection_appreciation: '#E68D6B',
  conflits_reparation: '#B85C5C',
  intimite: '#A86B8C',
  confiance_attachement: '#6B8E7F',
  engagement_projet: '#C9A86A',
  soutien_coregulation: '#7F77DD',
};

export const dimensionLevelMeta: Record<
  DimensionLevel,
  { label: string; color: string; range: [number, number] }
> = {
  fragile: { label: 'Fragile', color: '#B85C5C', range: [0, 30] },
  a_renforcer: { label: 'À renforcer', color: '#C9A86A', range: [31, 50] },
  solide: { label: 'Solide', color: '#6B8E7F', range: [51, 70] },
  excellent: { label: 'Excellent', color: '#5B9D7C', range: [71, 100] },
};

export function getDimensionLevel(score: number): DimensionLevel {
  if (score <= 30) return 'fragile';
  if (score <= 50) return 'a_renforcer';
  if (score <= 70) return 'solide';
  return 'excellent';
}
