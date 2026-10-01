import type { DimensionPage } from '../types';
import { communication } from './communication';
import { conflits } from './conflits';
import { attachement } from './attachement';
import { langages } from './langages';
import { intimite } from './intimite';
import { confiance } from './confiance';
import { projetCommun } from './projet-commun';

/**
 * Pages dimension en anglais. Mêmes `slug` et `key` que le français.
 * Un slug absent ici serait servi en français (voir getDimensionPage dans ../index.ts).
 */
export const dimensionPagesEn: DimensionPage[] = [
  communication,
  conflits,
  attachement,
  langages,
  intimite,
  confiance,
  projetCommun,
];
