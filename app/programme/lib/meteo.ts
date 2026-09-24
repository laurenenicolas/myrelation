/**
 * Météo relationnelle : source UNIQUE des libellés, partagée par l'accueil
 * (chips) et par les sessions (étape météo du lecteur v2).
 *
 * Les deux surfaces écrivent dans le même historique (store.addMeteo), il
 * faut donc que les clés, l'ordre et les libellés soient identiques :
 * clé 0 = le mieux, clé 5 = le plus bas. Les libellés passent par
 * genderize() au rendu (marqueurs ⟨fem|masc⟩).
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
