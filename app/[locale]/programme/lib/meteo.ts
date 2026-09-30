import type { Locale } from '../../../../lib/i18n';

/**
 * Météo relationnelle : source UNIQUE des libellés, partagée par l'accueil
 * (chips) et par les sessions (étape météo du lecteur v2).
 *
 * Les deux surfaces écrivent dans le même historique (store.addMeteo), il
 * faut donc que les clés, l'ordre et les libellés soient identiques :
 * clé 0 = le mieux, clé 5 = le plus bas. Les libellés passent par
 * genderize() au rendu (marqueurs ⟨fem|masc⟩). Les clés numériques sont
 * les mêmes dans toutes les langues : l'historique est commun.
 */
export type MeteoOption = { key: number; label: string };

export const METEO_QUESTION =
  'Comment tu te sens dans le couple aujourd’hui, de ton côté ?';

export const METEO_OPTIONS: MeteoOption[] = [
  { key: 0, label: '⟨épanouie|épanoui⟩' },
  { key: 1, label: '⟨sereine|serein⟩' },
  { key: 2, label: 'ça va' },
  { key: 3, label: '⟨distante|distant⟩' },
  { key: 4, label: 'en tension' },
  { key: 5, label: 'à plat' },
];

export const METEO_QUESTION_EN = 'How do you feel in your relationship today, on your side?';

export const METEO_OPTIONS_EN: MeteoOption[] = [
  { key: 0, label: 'thriving' },
  { key: 1, label: 'at peace' },
  { key: 2, label: 'okay' },
  { key: 3, label: 'distant' },
  { key: 4, label: 'tense' },
  { key: 5, label: 'drained' },
];

/** Question et options de météo dans la langue demandée. */
export function getMeteo(locale: Locale): { question: string; options: MeteoOption[] } {
  return locale === 'en'
    ? { question: METEO_QUESTION_EN, options: METEO_OPTIONS_EN }
    : { question: METEO_QUESTION, options: METEO_OPTIONS };
}
