import { NextResponse, type NextRequest } from 'next/server';

/**
 * POST /api/access
 * Reçoit { code: string } et compare au mot de passe d'accès.
 * Si OK, set un cookie HttpOnly qui sera vérifié par le middleware
 * pour autoriser l'accès au site.
 *
 * Le mot de passe N'EST JAMAIS exposé côté client : la comparaison se
 * fait uniquement côté serveur, et la réponse JSON ne dit que "ok" ou
 * "invalid" — pas plus.
 *
 * ============================================================
 * 🔑 POUR CHANGER LE MOT DE PASSE
 * ============================================================
 *
 * Option 1 (la plus simple) : modifie la constante FALLBACK_CODE
 * juste en dessous, commit, push. Vercel redéploie automatiquement
 * et le nouveau mot de passe est actif en ~1 min.
 *
 * Option 2 (plus propre, pour quand tu auras le temps) : sur Vercel,
 * Project Settings > Environment Variables, ajoute ACCESS_CODE avec
 * la nouvelle valeur. Si cette variable est définie, elle OVERRIDE
 * le fallback ci-dessous (et tu n'as plus à toucher le code).
 *
 * Voir docs/ACCESS_GATE.md pour les détails.
 * ============================================================
 */

/**
 * Mot de passe de secours, utilisé si la variable d'environnement
 * ACCESS_CODE n'est pas configurée sur Vercel. Pour la phase de test
 * fermée. Pas une vraie protection — quiconque lit le repo le voit.
 *
 * Pour le changer : édite cette ligne, commit, push.
 */
const FALLBACK_CODE = 'mylovelab2026';

const COOKIE_NAME = 'mll-access';
const COOKIE_VALUE = 'ok';
/** Durée de validité du cookie (7 jours). Adapter si besoin pour la phase test. */
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export async function POST(req: NextRequest) {
  // Le mot de passe est piloté UNIQUEMENT par la constante FALLBACK_CODE
  // ci-dessus (source unique de vérité). On ignore volontairement une
  // éventuelle variable d'env ACCESS_CODE : une valeur avait été posée sur
  // Vercel puis oubliée, ce qui rendait le mot de passe imprévisible. Pour
  // le changer désormais : édite FALLBACK_CODE, commit, push. (Pour revenir
  // au pilotage par variable d'env, remettre `process.env.ACCESS_CODE || `.)
  const expected = FALLBACK_CODE.trim();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const provided =
    typeof body === 'object' && body !== null && 'code' in body
      ? String((body as { code: unknown }).code ?? '').trim()
      : '';

  // Comparaison insensible à la casse pour éviter les frustrations sur mobile
  // (autocaps iOS, etc.). Si tu veux une comparaison stricte casse-sensible,
  // retire les .toLowerCase().
  const isValid = provided.toLowerCase() === expected.trim().toLowerCase();

  if (!isValid) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  // Cookie set avec HttpOnly (pas accessible au JS client) + Secure en prod
  // + SameSite=Lax (suffisant pour cette gate).
  const res = NextResponse.json({ ok: true });
  res.cookies.set({
    name: COOKIE_NAME,
    value: COOKIE_VALUE,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
  return res;
}

/**
 * GET /api/access — health check léger qui dit juste si la gate est
 * active. Pratique pour debug ; ne révèle jamais le code lui-même.
 */
export async function GET() {
  // La gate est toujours configurée maintenant (fallback hardcodé garantit
  // qu'il y a TOUJOURS un mot de passe valide à comparer).
  const usingEnvVar = Boolean(process.env.ACCESS_CODE);
  const gateOff = process.env.ACCESS_GATE === 'off';
  return NextResponse.json({
    configured: true,
    usingEnvVar,
    gateActive: !gateOff,
  });
}
