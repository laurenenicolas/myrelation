import type { MetadataRoute } from 'next';

/**
 * robots.txt, généré par Next à /robots.txt.
 *
 * On bloque uniquement ce qui n'a aucun intérêt à être indexé : l'API et les
 * espaces personnels du programme (rendus côté client, sans contenu pour
 * Google). Jamais /_next/ ni les CSS/JS : Google en a besoin pour rendre les
 * pages.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/offline.html',
          '/programme/demo',
          '/programme/parcours',
          '/programme/profil',
          '/programme/apprentissages',
          '/programme/calendrier',
          '/programme/carnet',
          '/programme/duo',
          '/compte',
          '/duo/rejoindre',
          '/en/programme/demo',
          '/en/programme/parcours',
          '/en/programme/profil',
          '/en/programme/apprentissages',
          '/en/programme/calendrier',
          '/en/programme/carnet',
          '/en/programme/duo',
          '/en/compte',
          '/en/duo/rejoindre',
        ],
      },
    ],
    sitemap: 'https://www.mylovelab.fr/sitemap.xml',
    host: 'https://www.mylovelab.fr',
  };
}
