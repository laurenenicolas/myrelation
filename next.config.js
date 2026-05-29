/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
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
