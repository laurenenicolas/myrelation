import type { DimensionKey } from '../lib/types';

export type DimensionMeta = {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  cssVar: string;
  color: string;       // PASTEL (identité visuelle : dot, fill de jauge, accent latéral)
  deep: string;        // DEEP (texte sur fond clair, contraste fort)
  primary: string;     // alias de color (rétro-compat)
  tint: string;        // fond très doux (card background)
};

/**
 * Les 7 dimensions, palette pastel principale.
 * color = pastel (identité visuelle), deep = pour le texte.
 * Les scores et niveaux de départ viennent du test (quizResults), jamais d'ici.
 */
export const dimensionsMeta: DimensionMeta[] = [
  {
    key: 'communication',
    label: 'Communication et écoute',
    shortLabel: 'Communication',
    cssVar: 'var(--d-communication)',
    color: '#B5D4DD',
    primary: '#B5D4DD',
    deep: '#5A8B97',
    tint: '#F1F7F9',
  },
  {
    key: 'gestion_conflits',
    label: 'Gestion des conflits',
    shortLabel: 'Conflits',
    cssVar: 'var(--d-conflits)',
    color: '#DCBAB0',
    primary: '#DCBAB0',
    deep: '#9B6B5C',
    tint: '#F8EEE9',
  },
  {
    key: 'intimite_desir',
    label: 'Intimité et désir',
    shortLabel: 'Intimité',
    cssVar: 'var(--d-intimite)',
    color: '#F2BAC9',
    primary: '#F2BAC9',
    deep: '#B36180',
    tint: '#FBECF1',
  },
  {
    key: 'attachement_securite',
    label: 'Attachement et sécurité',
    shortLabel: 'Attachement',
    cssVar: 'var(--d-confiance)',
    color: '#BAD3B8',
    primary: '#BAD3B8',
    deep: '#5F8862',
    tint: '#EEF5ED',
  },
  {
    key: 'projet_commun',
    label: 'Projet commun',
    shortLabel: 'Projet',
    cssVar: 'var(--d-engagement)',
    color: '#ECD9A2',
    primary: '#ECD9A2',
    deep: '#9C7E2A',
    tint: '#F9F2DE',
  },
  {
    key: 'langages_amour',
    label: "Langages d'amour",
    shortLabel: "Langages",
    cssVar: 'var(--d-affection)',
    color: '#F5C2A0',
    primary: '#F5C2A0',
    deep: '#B87555',
    tint: '#FDF2E8',
  },
  {
    key: 'confiance',
    label: 'Confiance et soutien',
    shortLabel: 'Confiance',
    cssVar: 'var(--d-soutien)',
    color: '#CCBAE5',
    primary: '#CCBAE5',
    deep: '#6E5AA8',
    tint: '#F1ECF8',
  },
];

export function getDimensionMeta(key: DimensionKey): DimensionMeta | undefined {
  return dimensionsMeta.find((d) => d.key === key);
}
