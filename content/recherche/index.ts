import type { AuthorPage, Pillar } from './types';
import type { Locale } from '../../lib/i18n';
import { authorPagesEn } from './en';
import { johnGottman } from './john-gottman';
import { marshallRosenberg } from './marshall-rosenberg';
import { samanthaJoel } from './samantha-joel';
import { guyBodenmann } from './guy-bodenmann';
import { breneBrown } from './brene-brown';
import { johnBowlby } from './john-bowlby';
import { maryAinsworth } from './mary-ainsworth';
import { hazanShaver } from './cindy-hazan-phillip-shaver';
import { echelleEcrR } from './echelle-ecr-r';
import { levineHeller } from './amir-levine-rachel-heller';
import { sueJohnson } from './sue-johnson';
import { garyChapman } from './gary-chapman';
import { robertSternberg } from './robert-sternberg';
import { arthurAron } from './arthur-aron';
import { helenFisher } from './helen-fisher';
import { estherPerel } from './esther-perel';
import { rosemaryBasson } from './rosemary-basson';
import { emilyNagoski } from './emily-nagoski';
import { davidSchnarch } from './david-schnarch';

export type { AuthorPage, Pillar, Work } from './types';
export { PILLAR_LABELS, PILLAR_LABELS_BY_LOCALE, PILLAR_DIMENSION_KEY } from './types';

/** Ordre d'affichage des piliers sur le hub /recherche. */
export const PILLAR_ORDER: Pillar[] = ['communication', 'attachement', 'langages', 'desir', 'soutien', 'methode'];

/** Toutes les pages auteur, dans l'ordre d'affichage à l'intérieur de chaque pilier. */
export const authorPages: AuthorPage[] = [
  johnGottman,
  marshallRosenberg,
  johnBowlby,
  maryAinsworth,
  hazanShaver,
  echelleEcrR,
  sueJohnson,
  levineHeller,
  garyChapman,
  estherPerel,
  rosemaryBasson,
  emilyNagoski,
  davidSchnarch,
  robertSternberg,
  helenFisher,
  guyBodenmann,
  breneBrown,
  arthurAron,
  samanthaJoel,
];

/**
 * Pages auteur dans une langue : la version anglaise quand elle existe,
 * sinon la française. Même ordre que `authorPages`.
 */
export function getAuthorPages(locale: Locale): AuthorPage[] {
  if (locale !== 'en') return authorPages;
  return authorPages.map((a) => authorPagesEn.find((e) => e.slug === a.slug) ?? a);
}

export function getAuthorPage(slug: string, locale: Locale = 'fr'): AuthorPage | undefined {
  return getAuthorPages(locale).find((a) => a.slug === slug);
}

export function authorsForPillar(pillar: Pillar, locale: Locale = 'fr'): AuthorPage[] {
  return getAuthorPages(locale).filter((a) => a.pillar === pillar);
}

/** Auteurs cités sur une page dimension (pour le bloc « Les auteurs derrière cette dimension »). */
export function authorsForDimension(dimensionSlug: string, locale: Locale = 'fr'): AuthorPage[] {
  return getAuthorPages(locale).filter((a) => a.dimensions.includes(dimensionSlug));
}

/** Bibliographie complète : toutes les références, dédoublonnées et triées. */
export function fullBibliography(locale: Locale = 'fr'): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const a of getAuthorPages(locale)) {
    for (const r of a.references) {
      const key = r.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(r.trim());
    }
  }
  return out.sort((x, y) => x.localeCompare(y, locale === 'en' ? 'en' : 'fr'));
}
