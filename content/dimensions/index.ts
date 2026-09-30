import type { DimensionPage } from './types';
import type { Locale } from '../../lib/i18n';
import { dimensionPagesEn } from './en';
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

/**
 * Pages dimension dans une langue : la version anglaise quand elle existe,
 * sinon la française. Même ordre que `dimensionPages`.
 */
export function getDimensionPages(locale: Locale): DimensionPage[] {
  if (locale !== 'en') return dimensionPages;
  return dimensionPages.map((d) => dimensionPagesEn.find((e) => e.slug === d.slug) ?? d);
}

export function getDimensionPage(slug: string, locale: Locale = 'fr'): DimensionPage | undefined {
  return getDimensionPages(locale).find((d) => d.slug === slug);
}

/** Slug de la page publique d’une dimension du programme (clé DimensionKey). */
export function dimensionSlugForKey(key: string): string | undefined {
  return dimensionPages.find((d) => d.key === key)?.slug;
}
