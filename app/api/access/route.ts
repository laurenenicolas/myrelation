import { NextResponse, type NextRequest } from 'next/server';

/**
 * POST /api/access
 * Reçoit { code: string } et compare au mot de passe défini en variable
 * d'environnement ACCESS_CODE. Si OK, set un cookie HttpOnly qui sera
 * vérifié par le middleware pour autoriser l'accès au site.
 *
 * Le mot de passe N'EST JAMAIS exposé côté client : la comparaison se
 * fait uniquement côté serveur, et la réponse JSON ne dit que "ok" ou
 * "invalid" — pas plus.
 */

const COOKIE_NAME = 'mll-access';
const COOKIE_VALUE = 'ok';
/** Durée de validité du cookie (7 jours). Adapter si besoin pour la phase test. */
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export async function POST(req: NextRequest) {
  const expected = process.env.ACCESS_CODE;

  // Garde-fou serveur : si la variable n'est pas configurée, refuser tout
  // et logger pour qu'on s'en aperçoive (mais ne pas exposer l'info au client).
  if (!expected || expected.length === 0) {
    console.error(
      '[access] ACCESS_CODE non défini en variable d\'environnement. ' +
        'La gate refuse tout. Ajoute ACCESS_CODE dans .env.local (dev) ' +
        'et dans Vercel Project Settings > Environment Variables (prod).',
    );
    return NextResponse.json({ ok: false }, { status: 500 });
  }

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
 * configurée ou non. Pratique pour debug ; ne révèle pas le code.
 */
export async function GET() {
  const configured = Boolean(process.env.ACCESS_CODE);
  const gateOff = process.env.ACCESS_GATE === 'off';
  return NextResponse.json({
    configured,
    gateActive: configured && !gateOff,
  });
}
