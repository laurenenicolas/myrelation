import type { MetadataRoute } from 'next';

/**
 * Manifeste de l'application installable (PWA), généré par Next à
 * /manifest.webmanifest et déclaré dans app/[locale]/layout.tsx.
 *
 * - standalone : plein écran, sans la barre d'adresse du navigateur ;
 * - start_url : l'app installée s'ouvre sur le programme (l'usage quotidien),
 *   avec ?source=pwa pour distinguer ces ouvertures dans les statistiques ;
 * - icônes générées depuis public/logo.png (voir public/icons/) ; la version
 *   « maskable » a un fond crème pour les icônes rondes d'Android.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'MyLoveLab',
    short_name: 'MyLoveLab',
    description: 'Le programme de couple MyLoveLab : des sessions ludiques à deux, au quotidien.',
    start_url: '/programme?source=pwa',
    scope: '/',
    display: 'standalone',
    background_color: '#FFF8F0',
    theme_color: '#FC355A',
    lang: 'fr',
    dir: 'ltr',
    categories: ['lifestyle', 'health'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
