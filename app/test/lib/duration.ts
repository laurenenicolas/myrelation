import quizJson from '../data/quiz.json';

export type RelationshipPhase =
  | 'lune_de_miel'
  | 'consolidation'
  | 'etablissement'
  | 'longue_duree';

export type PhaseMeta = {
  key: RelationshipPhase;
  label: string;
  shortLabel: string;
  range: string;
  interpretation: string;
  normative_note: string;
  /** Couleur d'accent pour le bandeau d'interprétation */
  accent: string;
};

const RAW = (quizJson as unknown as {
  relationship_duration_weighting?: {
    phases?: Record<
      string,
      { range: string; interpretation: string; normative_note: string }
    >;
  };
}).relationship_duration_weighting?.phases ?? {};

export const phasesMeta: Record<RelationshipPhase, PhaseMeta> = {
  lune_de_miel: {
    key: 'lune_de_miel',
    label: 'Lune de miel',
    shortLabel: 'Lune de miel',
    range: RAW.lune_de_miel?.range ?? '0 à 18 mois',
    interpretation:
      RAW.lune_de_miel?.interpretation ??
      'Phase de passion initiale. Des scores élevés en intimité et affection sont normaux et attendus.',
    normative_note:
      RAW.lune_de_miel?.normative_note ??
      'Surveiller les signaux précoces de communication et de gestion des désaccords.',
    accent: '#E68D6B',
  },
  consolidation: {
    key: 'consolidation',
    label: 'Consolidation',
    shortLabel: 'Consolidation',
    range: RAW.consolidation?.range ?? '18 mois à 5 ans',
    interpretation:
      RAW.consolidation?.interpretation ??
      'Phase de transition de la passion vers l\'attachement durable.',
    normative_note:
      RAW.consolidation?.normative_note ??
      'Une légère baisse d\'intensité de l\'intimité physique est normale. La qualité de la communication devient le meilleur prédicteur.',
    accent: '#C9A86A',
  },
  etablissement: {
    key: 'etablissement',
    label: 'Établissement',
    shortLabel: 'Établissement',
    range: RAW.etablissement?.range ?? '5 à 15 ans',
    interpretation:
      RAW.etablissement?.interpretation ??
      'Phase d\'attachement établi. La routine et la baisse de fréquence de l\'intimité sont statistiquement normales.',
    normative_note:
      RAW.etablissement?.normative_note ??
      'Valoriser la profondeur de l\'attachement et la capacité d\'équipe.',
    accent: '#6B8E7F',
  },
  longue_duree: {
    key: 'longue_duree',
    label: 'Longue durée',
    shortLabel: 'Compagnonnage',
    range: RAW.longue_duree?.range ?? '15 ans et plus',
    interpretation:
      RAW.longue_duree?.interpretation ??
      'Phase de compagnonnage profond. L\'intimité émotionnelle et le sens partagé dominent.',
    normative_note:
      RAW.longue_duree?.normative_note ??
      'Interpréter les scores avec les normes de cette phase, pas avec celles d\'un jeune couple.',
    accent: '#7F77DD',
  },
};

/**
 * Calcule la durée en mois entre une date ISO yyyy-mm[-dd] et aujourd'hui.
 * Renvoie undefined si la date n'est pas valide.
 */
export function monthsSince(iso: string | undefined): number | undefined {
  if (!iso || typeof iso !== 'string') return undefined;
  // Accept yyyy-mm or yyyy-mm-dd
  const m = iso.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (!m) return undefined;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = m[3] ? Number(m[3]) : 1;
  const start = new Date(year, month - 1, day);
  if (isNaN(start.getTime())) return undefined;
  const now = new Date();
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) months -= 1;
  return Math.max(0, months);
}

export function getPhase(months: number | undefined): RelationshipPhase {
  if (months === undefined) return 'consolidation';
  if (months < 18) return 'lune_de_miel';
  if (months < 60) return 'consolidation';
  if (months < 180) return 'etablissement';
  return 'longue_duree';
}

/**
 * Formate la durée en français : "5 mois", "1 an", "3 ans et 2 mois", etc.
 */
export function formatDuration(months: number | undefined): string {
  if (months === undefined) return '';
  if (months < 1) return 'moins d\'un mois';
  if (months < 12) return `${months} mois`;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yearLbl = years === 1 ? '1 an' : `${years} ans`;
  if (rest === 0) return yearLbl;
  return `${yearLbl} et ${rest} mois`;
}
