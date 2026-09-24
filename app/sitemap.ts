import type { MetadataRoute } from 'next';
import { profiles } from './test/lib/quiz-data';
import { dimensionPages } from '../content/dimensions';
import { blogPosts } from '../content/blog';

const base = 'https://www.mylovelab.fr';

/**
 * sitemap.xml, généré par Next à /sitemap.xml.
 *
 * Ne liste que les pages publiques qui existent réellement, pages légales
 * comprises (priorité basse). Les espaces personnels du programme sont exclus
 * (voir robots.ts).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const statics: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/test`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/programme`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/methode`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/a-propos`, lastModified: now, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${base}/relation-toxique`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/podcasts`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/cgu`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/mentions-legales`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/politique-confidentialite`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ];

  // Les 7 pages dimension (pages piliers) + leur hub.
  const dimensions: MetadataRoute.Sitemap = [
    { url: `${base}/dimensions`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    ...dimensionPages.map((d) => ({
      url: `${base}/dimensions/${d.slug}`,
      lastModified: new Date(d.updated),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  // Le blog : la liste + un article par fichier dans content/blog/.
  const blog: MetadataRoute.Sitemap = [
    { url: `${base}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    ...blogPosts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: new Date(p.updated),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];

  // Les 24 portraits relationnels : pages statiques rendues côté serveur.
  const portraits: MetadataRoute.Sitemap = profiles.map((p) => ({
    url: `${base}/test/portrait/${p.id}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...statics, ...dimensions, ...blog, ...portraits];
}
