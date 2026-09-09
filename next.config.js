/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // apex → www, permanent (308). Vercel fait déjà cette redirection au
      // niveau du domaine ; cette règle prend le relais si la config Vercel
      // change un jour.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'mylovelab.fr' }],
        destination: 'https://www.mylovelab.fr/:path*',
        permanent: true,
      },
      // L'ancienne adresse de la home (fichier statique, migré dans
      // app/page.tsx en septembre 2026) renvoie vers la racine (308).
      { source: '/landing.html', destination: '/', permanent: true },
    ];
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async rewrites() {
    return [
      // Clean URLs pour les pages statiques (sans le .html)
      {
        source: '/mentions-legales',
        destination: '/mentions-legales.html',
      },
      {
        source: '/politique-confidentialite',
        destination: '/politique-confidentialite.html',
      },
      {
        source: '/contact',
        destination: '/contact.html',
      },
    ];
  },
};

module.exports = nextConfig;
