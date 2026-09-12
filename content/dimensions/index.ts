import type { DimensionPage } from './types';
import { communication } from './communication';
import { conflits } from './conflits';
import { attachement } from './attachement';
import { langages } from './langages';
import { intimite } from './intimite';
import { confiance } from './confiance';
import { projetCommun } from './projet-commun';

export type { DimensionPage } from './types';

/** Les 7 pages dimension, dans l’ordre d’affichage du hub /dimensions. */
export const dimensionPages: DimensionPage[] = [
  communication,
  conflits,
  attachement,
  langages,
  intimite,
  confiance,
  projetCommun,
];

export function getDimensionPage(slug: string): DimensionPage | undefined {
  return dimensionPages.find((d) => d.slug === slug);
}

/** Slug de la page publique d’une dimension du programme (clé DimensionKey). */
export function dimensionSlugForKey(key: string): string | undefined {
  return dimensionPages.find((d) => d.key === key)?.slug;
}
