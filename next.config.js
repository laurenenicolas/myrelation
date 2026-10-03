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
      // Le français vit à la racine : /fr/... tapé directement renvoie vers
      // l'adresse sans préfixe (le préfixe /fr n'existe qu'en interne).
      { source: '/fr', destination: '/', permanent: true },
      { source: '/fr/:path*', destination: '/:path*', permanent: true },
    ];
  },
  async rewrites() {
    return {
      // Après les fichiers statiques et les routes racine (robots, sitemap,
      // api) : tout ce qui n'est pas /en/... est servi par app/[locale] avec
      // locale = fr, sans changer l'adresse visible. Voir docs/i18n-plan.md.
      afterFiles: [
        // /en et /en/... sont servis tels quels (passthrough : la première
        // règle qui correspond l'emporte).
        { source: '/en', destination: '/en' },
        { source: '/en/:path*', destination: '/en/:path*' },
        { source: '/', destination: '/fr' },
        { source: '/:path((?!en/|api/|_next/|fr/).*)', destination: '/fr/:path' },
      ],
    };
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    // CSS critique injecté dans le HTML : supprime la requête CSS bloquante
    // (LCP mobile mesuré à 2,9 s le 25 sept. 2026, dont 380 ms de CSS).
    inlineCss: true,
  },
};

module.exports = nextConfig;
