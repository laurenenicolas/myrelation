import type { MetadataRoute } from 'next';
import { profiles } from './test/lib/quiz-data';

const base = 'https://www.mylovelab.fr';

/**
 * sitemap.xml — généré par Next à /sitemap.xml.
 *
 * Ne liste que les pages publiques qui existent réellement. Les pages légales
 * sont volontairement absentes (indexées quand même, aucune valeur de
 * positionnement). À enrichir quand le blog et les pages dimension arrivent.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const statics: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/test`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/programme`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/methode`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/a-propos`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Les 24 portraits relationnels : pages statiques rendues côté serveur.
  const portraits: MetadataRoute.Sitemap = profiles.map((p) => ({
    url: `${base}/test/portrait/${p.id}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...statics, ...portraits];
}
