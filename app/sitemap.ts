import type { MetadataRoute } from 'next';
import { profiles } from './[locale]/test/lib/quiz-data';
import { dimensionPages } from '../content/dimensions';
import { blogPosts } from '../content/blog';
import { authorPages } from '../content/recherche';
import { LIVE_GAMES } from '../lib/jeux/registry';
import { EN_PUBLIC } from '../lib/i18n';

const base = 'https://www.mylovelab.fr';

/**
 * sitemap.xml, généré par Next à /sitemap.xml.
 *
 * Ne liste que les pages publiques qui existent réellement, pages légales
 * comprises (priorité basse). Les espaces personnels du programme sont exclus
 * (voir robots.ts). Quand la version anglaise est ouverte (EN_PUBLIC), chaque
 * page apparaît deux fois (/x et /en/x) avec ses alternates hreflang.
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
  '/recherche': '2026-09-27',
  '/jeux': '2026-10-08',
  '/duo': '2026-10-18',
  portraits: '2026-09-24',
};
const d = (path: string) => new Date(UPDATED[path]);

type Freq = MetadataRoute.Sitemap[number]['changeFrequency'];

/** Une page dans les deux langues (ou en français seul tant que EN_PUBLIC est faux). */
function page(path: string, lastModified: Date, changeFrequency: Freq, priority: number): MetadataRoute.Sitemap {
  const fr = `${base}${path === '/' ? '' : path}` + (path === '/' ? '/' : '');
  if (!EN_PUBLIC) return [{ url: fr, lastModified, changeFrequency, priority }];
  const en = `${base}/en${path === '/' ? '' : path}`;
  const alternates = { languages: { fr, en, 'x-default': fr } };
  return [
    { url: fr, lastModified, changeFrequency, priority, alternates },
    { url: en, lastModified, changeFrequency, priority: Math.max(0.1, priority - 0.1), alternates },
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  const statics: MetadataRoute.Sitemap = [
    ...page('/', d('/'), 'weekly', 1.0),
    ...page('/test', d('/test'), 'monthly', 0.9),
    ...page('/programme', d('/programme'), 'monthly', 0.8),
    ...page('/methode', d('/methode'), 'monthly', 0.7),
    ...page('/a-propos', d('/a-propos'), 'yearly', 0.5),
    ...page('/relation-toxique', d('/relation-toxique'), 'yearly', 0.6),
    ...page('/therapie-de-couple-en-ligne', d('/therapie-de-couple-en-ligne'), 'monthly', 0.7),
    ...page('/podcasts', d('/podcasts'), 'monthly', 0.6),
    ...page('/duo', d('/duo'), 'monthly', 0.8),
    ...page('/contact', d('/contact'), 'yearly', 0.3),
    ...page('/cgu', d('/cgu'), 'yearly', 0.2),
    ...page('/mentions-legales', d('/mentions-legales'), 'yearly', 0.2),
    ...page('/politique-confidentialite', d('/politique-confidentialite'), 'yearly', 0.2),
  ];

  // Les 7 pages dimension (pages piliers) + leur hub.
  const dimensions: MetadataRoute.Sitemap = [
    ...page('/dimensions', d('/dimensions'), 'monthly', 0.7),
    ...dimensionPages.flatMap((p) => page(`/dimensions/${p.slug}`, new Date(p.updated), 'monthly', 0.8)),
  ];

  // Le blog : la liste + un article par fichier dans content/blog/.
  const blog: MetadataRoute.Sitemap = [
    ...page('/blog', d('/blog'), 'weekly', 0.7),
    ...blogPosts.flatMap((p) => page(`/blog/${p.slug}`, new Date(p.updated), 'monthly', 0.7)),
  ];

  // La recherche : le hub + une page par auteur ou étude.
  const recherche: MetadataRoute.Sitemap = [
    ...page('/recherche', d('/recherche'), 'monthly', 0.7),
    ...authorPages.flatMap((a) => page(`/recherche/${a.slug}`, new Date(a.updated), 'monthly', 0.7)),
  ];

  // Les jeux de couple : le hub + une page par jeu jouable.
  const jeux: MetadataRoute.Sitemap = [
    ...page('/jeux', d('/jeux'), 'weekly', 0.8),
    ...LIVE_GAMES.flatMap((g) => page(`/jeux/${g.slug}`, d('/jeux'), 'monthly', 0.7)),
  ];

  // Les 24 portraits relationnels : pages statiques rendues côté serveur.
  const portraits: MetadataRoute.Sitemap = profiles.flatMap((p) =>
    page(`/test/portrait/${p.id}`, d('portraits'), 'monthly', 0.6),
  );

  return [...statics, ...dimensions, ...blog, ...recherche, ...jeux, ...portraits];
}
