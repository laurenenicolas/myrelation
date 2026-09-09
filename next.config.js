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
      // L'ancienne adresse de la home renvoie vers la racine (308).
      // Pas de boucle avec le rewrite ci-dessous : les rewrites sont internes
      // et ne repassent pas par les redirections.
      { source: '/landing.html', destination: '/', permanent: true },
    ];
  },
  async rewrites() {
    return [
      // La home est servie à / (URL canonique) depuis le fichier statique.
      // Transitoire : à retirer quand landing.html sera migré dans app/page.tsx.
      {
        source: '/',
        destination: '/landing.html',
      },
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
