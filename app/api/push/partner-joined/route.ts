import { NextResponse } from 'next/server';
import { admin, sendToAll, serverConfig, subscriptionsOf, userFromRequest } from '../../../../lib/push/server';
import { partnerJoined } from '../../../../lib/push/messages';

/**
 * POST /api/push/partner-joined : appelée par le site juste après qu'une
 * personne a rejoint un duo avec un code. Prévient l'autre membre par
 * notification (s'il a activé ses rappels sur au moins un appareil).
 *
 * Qui appelle : une personne connectée (jeton Supabase dans Authorization).
 * Le serveur vérifie le jeton, retrouve le duo de cette personne et n'écrit
 * rien : il ne fait qu'envoyer.
 */
export const dynamic = 'force-dynamic';

type Member = { couple_id: string; user_id: string };
type Profile = { id: string; display_name: string };
type Prefs = { user_id: string; enabled: boolean; locale: 'fr' | 'en' };

export async function POST(req: Request) {
  const cfg = serverConfig();
  if (!cfg.ok) return NextResponse.json({ ok: false, error: 'configuration incomplète' }, { status: 503 });
  const uid = await userFromRequest(req);
  if (!uid) return NextResponse.json({ ok: false }, { status: 401 });

  const mine = await admin<Member[]>(`/couple_members?select=couple_id,user_id&user_id=eq.${uid}`);
  const coupleId = mine[0]?.couple_id;
  if (!coupleId) return NextResponse.json({ ok: true, sent: 0 });
  const members = await admin<Member[]>(`/couple_members?select=couple_id,user_id&couple_id=eq.${coupleId}`);
  const partnerId = members.find((m) => m.user_id !== uid)?.user_id;
  if (!partnerId) return NextResponse.json({ ok: true, sent: 0 });

  const [prefs, me, subs] = await Promise.all([
    admin<Prefs[]>(`/push_prefs?select=user_id,enabled,locale&user_id=eq.${partnerId}`),
    admin<Profile[]>(`/profiles?select=id,display_name&id=eq.${uid}`),
    subscriptionsOf([partnerId]),
  ]);
  if (!prefs[0]?.enabled || subs.length === 0) return NextResponse.json({ ok: true, sent: 0 });

  const r = await sendToAll(subs, partnerJoined(prefs[0].locale, me[0]?.display_name));
  return NextResponse.json({ ok: true, sent: r.sent });
}
