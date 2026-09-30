import type { MetadataRoute } from 'next';
import { profiles } from './[locale]/test/lib/quiz-data';
import { dimensionPages } from '../content/dimensions';
import { blogPosts } from '../content/blog';
import { authorPages } from '../content/recherche';

const base = 'https://www.mylovelab.fr';

/**
 * sitemap.xml, généré par Next à /sitemap.xml.
 *
 * Ne liste que les pages publiques qui existent réellement, pages légales
 * comprises (priorité basse). Les espaces personnels du programme sont exclus
 * (voir robots.ts).
 */
/**
 * Dates de dernière modification RÉELLES des pages statiques, à mettre à jour
 * à la main quand le contenu d'une page change. Une date qui changerait à
 * chaque déploiement (new Date()) finit par être ignorée par Google, qui ne
 * fait plus confiance au lastmod du sitemap.
 */
const UPDATED: Record<string, string> = {
  '/': '2026-09-25',
  '/test': '2026-09-25',
  '/programme': '2026-09-25',
  '/methode': '2026-09-24',
  '/a-propos': '2026-09-11',
  '/relation-toxique': '2026-09-14',
  '/therapie-de-couple-en-ligne': '2026-09-27',
  '/podcasts': '2026-09-25',
  '/contact': '2026-09-10',
  '/cgu': '2026-09-24',
  '/mentions-legales': '2026-09-24',
  '/politique-confidentialite': '2026-09-24',
  '/dimensions': '2026-09-25',
  '/blog': '2026-09-15',
  portraits: '2026-09-24',
};
const d = (path: string) => new Date(UPDATED[path]);

export default function sitemap(): MetadataRoute.Sitemap {
  const statics: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: d('/'), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${base}/test`, lastModified: d('/test'), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/programme`, lastModified: d('/programme'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/methode`, lastModified: d('/methode'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/a-propos`, lastModified: d('/a-propos'), changeFrequency: 'yearly', priority: 0.5 },
    { url: `${base}/relation-toxique`, lastModified: d('/relation-toxique'), changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/therapie-de-couple-en-ligne`, lastModified: d('/therapie-de-couple-en-ligne'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/podcasts`, lastModified: d('/podcasts'), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/contact`, lastModified: d('/contact'), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/cgu`, lastModified: d('/cgu'), changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/mentions-legales`, lastModified: d('/mentions-legales'), changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/politique-confidentialite`, lastModified: d('/politique-confidentialite'), changeFrequency: 'yearly', priority: 0.2 },
  ];

  // Les 7 pages dimension (pages piliers) + leur hub.
  const dimensions: MetadataRoute.Sitemap = [
    { url: `${base}/dimensions`, lastModified: d('/dimensions'), changeFrequency: 'monthly', priority: 0.7 },
    ...dimensionPages.map((d) => ({
      url: `${base}/dimensions/${d.slug}`,
      lastModified: new Date(d.updated),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];

  // Le blog : la liste + un article par fichier dans content/blog/.
  const blog: MetadataRoute.Sitemap = [
    { url: `${base}/blog`, lastModified: d('/blog'), changeFrequency: 'weekly', priority: 0.7 },
    ...blogPosts.map((p) => ({
      url: `${base}/blog/${p.slug}`,
      lastModified: new Date(p.updated),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];

  // La recherche : le hub + une page par auteur ou étude.
  const recherche: MetadataRoute.Sitemap = [
    { url: `${base}/recherche`, lastModified: new Date('2026-09-27'), changeFrequency: 'monthly', priority: 0.7 },
    ...authorPages.map((a) => ({
      url: `${base}/recherche/${a.slug}`,
      lastModified: new Date(a.updated),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];

  // Les 24 portraits relationnels : pages statiques rendues côté serveur.
  const portraits: MetadataRoute.Sitemap = profiles.map((p) => ({
    url: `${base}/test/portrait/${p.id}`,
    lastModified: d('portraits'),
    changeFrequency: 'monthly',
    priority: 0.6,
  }));

  return [...statics, ...dimensions, ...blog, ...recherche, ...portraits];
}
