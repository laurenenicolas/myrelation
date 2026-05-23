import type { DimensionKey } from '../lib/types';

export type DimensionMeta = {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  cssVar: string;
  color: string;       // deep (use as primary text/accent color)
  primary: string;     // pastel primary (use as dot/track)
  tint: string;        // pastel tint (use as card background)
  description: string;
  startingLevel: number;
  startingPct: number;
};

/**
 * Les 7 dimensions, dans l'ordre et avec la palette pastel v2 du HANDOFF.
 * color = deep (accent), primary = pastel principal, tint = fond très doux.
 */
export const dimensionsMeta: DimensionMeta[] = [
  {
    key: 'communication',
    label: 'Communication et écoute',
    shortLabel: 'Communication',
    cssVar: 'var(--d-communication)',
    color: '#5A8B97',
    primary: '#B5D4DD',
    tint: '#F1F7F9',
    description: "Tu poses les bonnes intentions mais tu évites encore les sujets tendus.",
    startingLevel: 1,
    startingPct: 22,
  },
  {
    key: 'gestion_conflits',
    label: 'Gestion des conflits',
    shortLabel: 'Conflits',
    cssVar: 'var(--d-conflits)',
    color: '#9B6B5C',
    primary: '#DCBAB0',
    tint: '#F8EEE9',
    description: "Les désaccords montent vite, on installe des pauses et des réparations.",
    startingLevel: 1,
    startingPct: 35,
  },
  {
    key: 'intimite_desir',
    label: 'Intimité et désir',
    shortLabel: 'Intimité',
    cssVar: 'var(--d-intimite)',
    color: '#B36180',
    primary: '#F2BAC9',
    tint: '#FBECF1',
    description:
      "L'envie est là mais encore peu nommée, on apprend à en parler sans gêne.",
    startingLevel: 2,
    startingPct: 52,
  },
  {
    key: 'attachement_securite',
    label: 'Attachement et sécurité',
    shortLabel: 'Attachement',
    cssVar: 'var(--d-confiance)',
    color: '#5F8862',
    primary: '#BAD3B8',
    tint: '#EEF5ED',
    description:
      "Tu sais rassurer ton partenaire, on travaille à demander toi-même de la réassurance.",
    startingLevel: 2,
    startingPct: 64,
  },
  {
    key: 'projet_commun',
    label: 'Projet commun',
    shortLabel: 'Projet',
    cssVar: 'var(--d-engagement)',
    color: '#9C7E2A',
    primary: '#ECD9A2',
    tint: '#F9F2DE',
    description: "Une vision claire, on la transforme en projets concrets et réguliers.",
    startingLevel: 3,
    startingPct: 78,
  },
  {
    key: 'langages_amour',
    label: "Langages d'amour",
    shortLabel: "Langages",
    cssVar: 'var(--d-affection)',
    color: '#B87555',
    primary: '#F5C2A0',
    tint: '#FDF2E8',
    description:
      "Tu repères ce qui touche ton partenaire, on l'exprime dans son langage à lui.",
    startingLevel: 3,
    startingPct: 85,
  },
  {
    key: 'confiance',
    label: 'Confiance et soutien',
    shortLabel: 'Confiance',
    cssVar: 'var(--d-soutien)',
    color: '#6E5AA8',
    primary: '#CCBAE5',
    tint: '#F1ECF8',
    description: "Très solide, on consolide la transparence du quotidien.",
    startingLevel: 4,
    startingPct: 94,
  },
];

export function getDimensionMeta(key: DimensionKey): DimensionMeta | undefined {
  return dimensionsMeta.find((d) => d.key === key);
}
