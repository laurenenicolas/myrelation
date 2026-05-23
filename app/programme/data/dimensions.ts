import type { DimensionKey } from '../lib/types';

export type DimensionMeta = {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  cssVar: string;
  color: string;
  description: string;
  startingLevel: number;
  startingPct: number;
};

/**
 * Les 7 dimensions, dans l'ordre et avec les couleurs de la maquette.
 * Données démo de la page d'accueil reprises telles quelles.
 */
export const dimensionsMeta: DimensionMeta[] = [
  {
    key: 'communication',
    label: 'Communication et écoute',
    shortLabel: 'Communication',
    cssVar: 'var(--d1)',
    color: '#C2683F',
    description: "Tu poses les bonnes intentions mais tu évites encore les sujets tendus.",
    startingLevel: 1,
    startingPct: 22,
  },
  {
    key: 'gestion_conflits',
    label: 'Gestion des conflits',
    shortLabel: 'Conflits',
    cssVar: 'var(--d4)',
    color: '#7E9A6F',
    description: "Les désaccords montent vite, on installe des pauses et des réparations.",
    startingLevel: 1,
    startingPct: 35,
  },
  {
    key: 'intimite_desir',
    label: 'Intimité et désir',
    shortLabel: 'Intimité',
    cssVar: 'var(--d5)',
    color: '#B5677E',
    description:
      "L'envie est là mais encore peu nommée, on apprend à en parler sans gêne.",
    startingLevel: 2,
    startingPct: 52,
  },
  {
    key: 'attachement_securite',
    label: 'Attachement et sécurité',
    shortLabel: 'Attachement',
    cssVar: 'var(--d2)',
    color: '#5E7E9B',
    description:
      "Tu sais rassurer ton partenaire, on travaille à demander toi-même de la réassurance.",
    startingLevel: 2,
    startingPct: 64,
  },
  {
    key: 'projet_commun',
    label: 'Projet commun',
    shortLabel: 'Projet',
    cssVar: 'var(--d7)',
    color: '#8A6BA1',
    description: "Une vision claire, on la transforme en projets concrets et réguliers.",
    startingLevel: 3,
    startingPct: 78,
  },
  {
    key: 'langages_amour',
    label: "Langages d'amour",
    shortLabel: "Langages",
    cssVar: 'var(--d3)',
    color: '#C49A3A',
    description:
      "Tu repères ce qui touche ton partenaire, on l'exprime dans son langage à lui.",
    startingLevel: 3,
    startingPct: 85,
  },
  {
    key: 'confiance',
    label: 'Confiance',
    shortLabel: 'Confiance',
    cssVar: 'var(--d6)',
    color: '#4F8076',
    description: "Très solide, on consolide la transparence du quotidien.",
    startingLevel: 4,
    startingPct: 94,
  },
];

export function getDimensionMeta(key: DimensionKey): DimensionMeta | undefined {
  return dimensionsMeta.find((d) => d.key === key);
}
