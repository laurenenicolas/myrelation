import { NextResponse } from 'next/server';
import { admin, sendToAll, serverConfig, subscriptionsOf, userFromRequest } from '../../../../lib/push/server';
import { testNotification } from '../../../../lib/push/messages';

/**
 * POST /api/push/test : envoie une notification d'essai sur les appareils de
 * la personne connectée (bouton « Recevoir une notification d'essai »).
 */
export const dynamic = 'force-dynamic';

type Prefs = { reminder_hour: number; locale: 'fr' | 'en' };

export async function POST(req: Request) {
  const cfg = serverConfig();
  if (!cfg.ok) return NextResponse.json({ ok: false, error: 'configuration incomplète', missing: cfg.missing }, { status: 503 });
  const uid = await userFromRequest(req);
  if (!uid) return NextResponse.json({ ok: false }, { status: 401 });
  const [subs, prefs] = await Promise.all([subscriptionsOf([uid]), admin<Prefs[]>(`/push_prefs?select=reminder_hour,locale&user_id=eq.${uid}`)]);
  if (subs.length === 0) return NextResponse.json({ ok: false, error: 'aucun appareil' }, { status: 404 });
  const r = await sendToAll(subs, testNotification(prefs[0]?.locale ?? 'fr', prefs[0]?.reminder_hour ?? 19));
  return NextResponse.json({ ok: r.sent > 0, ...r });
}
