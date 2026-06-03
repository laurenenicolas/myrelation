import { NextResponse, type NextRequest } from 'next/server';

/**
 * Gate d'accès — phase de test fermée.
 * ------------------------------------------------------------------
 * Toutes les requêtes sont interceptées. Si le visiteur n'a pas le
 * cookie `mll-access=ok` (set par /api/access après saisie du bon code),
 * il est redirigé vers la page de garde /access.
 *
 * IMPORTANT : ce n'est PAS une vraie protection de sécurité. C'est
 * juste un verrou pour éviter que le grand public tombe dessus pendant
 * la phase de test fermée. Pour de la vraie sécurité (données sensibles,
 * RGPD strict), il faut un vrai système d'auth (NextAuth, Clerk, etc.).
 *
 * Pour DÉSACTIVER la gate (passage en public) :
 *   - Soit retirer ce fichier
 *   - Soit ajouter `ACCESS_GATE=off` dans les variables d'environnement
 *     Vercel et redéployer.
 */

const COOKIE_NAME = 'mll-access';
const COOKIE_VALUE = 'ok';

// Chemins toujours autorisés (la page de garde elle-même, son API, les
// assets nécessaires pour afficher la page de garde, et l'infrastructure
// Next.js).
const PUBLIC_PATHS = [
  '/access',
  '/api/access',
  '/favicon.ico',
  '/logo.png',
  '/logo-full.png',
  '/cookie-consent.js',
  '/robots.txt',
  '/sitemap.xml',
];

export function middleware(req: NextRequest) {
  // Échappatoire : la gate peut être désactivée via variable d'env Vercel.
  if (process.env.ACCESS_GATE === 'off') {
    return NextResponse.next();
  }

  const { pathname } = req.nextUrl;

  // Laisser passer les chemins toujours autorisés
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  // Cookie présent et valide → laisser passer
  const cookie = req.cookies.get(COOKIE_NAME)?.value;
  if (cookie === COOKIE_VALUE) {
    return NextResponse.next();
  }

  // Sinon → redirect vers la page de garde, en mémorisant la destination
  // initiale pour y revenir après login.
  const url = req.nextUrl.clone();
  url.pathname = '/access';
  url.search = `?next=${encodeURIComponent(pathname + req.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

/**
 * Le matcher exclut les routes internes Next.js (build artifacts, image
 * optimizer) qui n'ont pas besoin d'être protégées et qui pourraient
 * casser le rendu de la page de garde elle-même.
 */
export const config = {
  matcher: [
    /*
     * On match tout SAUF :
     *   - /_next/static  (JS, CSS bundlés)
     *   - /_next/image   (image optimizer)
     *   - tout fichier avec extension static évidente (servi depuis /public
     *     comme image, font, css, manifest, etc.)
     *
     * Les vérifications fines (page /access, API d'auth, logo nécessaire
     * pour rendre la page de garde) sont faites dans le code du middleware
     * via PUBLIC_PATHS, pour rester lisible et facile à éditer.
     */
    '/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|avif|woff|woff2|ttf|otf|eot|css|map)$).*)',
  ],
};
