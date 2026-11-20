import { NextResponse } from 'next/server';
import { CRON_SECRET, admin, localNow, sendToAll, serverConfig, shiftIsoDate, subscriptionsOf, type PrefsRow } from '../../../../lib/push/server';
import { dailyReminder, streakReminder } from '../../../../lib/push/messages';

/**
 * GET /api/push/cron : appelée toutes les heures par le planificateur Supabase
 * (voir supabase/push-scheduler.sql ; l'offre gratuite de Vercel n'autorise
 * qu'un passage par jour, d'où ce choix).
 *
 * Pour chaque personne ayant activé ses rappels :
 *  - rappel de la session du jour : à l'heure choisie (heure locale), une fois
 *    par jour maximum, et seulement si la session du jour n'est pas déjà faite ;
 *    si un passage est manqué, une fenêtre de 3 heures rattrape le retard ;
 *  - série sur le point de s'arrêter : le soir (21 h locale), si la série est
 *    d'au moins 2 jours, que la dernière session date d'hier et qu'aucune
 *    session n'a été faite aujourd'hui ; une fois par jour maximum, et pas en
 *    plus du rappel du jour s'il est lui-même programmé en soirée.
 *
 * Protégée par CRON_SECRET : l'appel doit porter l'en-tête
 * « Authorization: Bearer <CRON_SECRET> ». Les personnes connectées ne
 * peuvent pas l'appeler ; les réponses ne contiennent que des compteurs.
 */
export const dynamic = 'force-dynamic';

const DAILY_WINDOW_HOURS = 3;
const STREAK_HOUR = 21;

type ProgressRow = { user_id: string; data: { streak?: number; lastSessionDate?: string; firstName?: string } | null };

export async function GET(req: Request) {
  if (!CRON_SECRET) return NextResponse.json({ ok: false, error: 'CRON_SECRET manquant' }, { status: 500 });
  const auth = req.headers.get('authorization') ?? '';
  if (auth !== `Bearer ${CRON_SECRET}`) return NextResponse.json({ ok: false }, { status: 401 });

  const cfg = serverConfig();
  if (!cfg.ok) return NextResponse.json({ ok: false, error: 'configuration incomplète', missing: cfg.missing }, { status: 500 });

  const now = new Date();
  const utcToday = now.toISOString().slice(0, 10);
  const prefs = await admin<PrefsRow[]>('/push_prefs?select=user_id,enabled,reminder_hour,timezone,locale,last_daily_sent_on,last_streak_sent_on&enabled=eq.true');
  if (prefs.length === 0) return NextResponse.json({ ok: true, users: 0, daily: 0, streak: 0 });

  const ids = prefs.map((p) => p.user_id);
  const [subs, progress] = await Promise.all([
    subscriptionsOf(ids),
    (async () => {
      const out: ProgressRow[] = [];
      for (let i = 0; i < ids.length; i += 100) {
        out.push(...(await admin<ProgressRow[]>(`/progress?select=user_id,data&user_id=in.(${ids.slice(i, i + 100).join(',')})`)));
      }
      return out;
    })(),
  ]);
  const subsByUser = new Map<string, typeof subs>();
  for (const s of subs) subsByUser.set(s.user_id, [...(subsByUser.get(s.user_id) ?? []), s]);
  const progressByUser = new Map(progress.map((p) => [p.user_id, p.data ?? {}]));

  let daily = 0;
  let streak = 0;
  let gone = 0;
  let failed = 0;

  for (const p of prefs) {
    const mySubs = subsByUser.get(p.user_id) ?? [];
    if (mySubs.length === 0) continue;
    const local = localNow(p.timezone, now);
    const prog = progressByUser.get(p.user_id) ?? {};
    const last = typeof prog.lastSessionDate === 'string' ? prog.lastSessionDate : '';
    // Les dates du programme sont notées en date UTC (voir programme/lib/store.ts) ; on accepte aussi la date locale.
    const doneToday = last === utcToday || last === local.date;
    const doneYesterday = last === shiftIsoDate(utcToday, -1) || last === shiftIsoDate(local.date, -1);
    const streakDays = typeof prog.streak === 'number' ? prog.streak : 0;
    const firstName = typeof prog.firstName === 'string' ? prog.firstName : undefined;

    let dailySentNow = false;
    const inDailyWindow = local.hour >= p.reminder_hour && local.hour < p.reminder_hour + DAILY_WINDOW_HOURS;
    if (inDailyWindow && !doneToday && p.last_daily_sent_on !== local.date) {
      const r = await sendToAll(mySubs, dailyReminder(p.locale, firstName));
      gone += r.gone;
      failed += r.failed;
      if (r.sent > 0) daily += 1;
      dailySentNow = true;
      await admin(`/push_prefs?user_id=eq.${p.user_id}`, { method: 'PATCH', body: { last_daily_sent_on: local.date }, prefer: 'return=minimal' });
    }

    const eveningReminder = p.reminder_hour >= STREAK_HOUR - 2; // rappel du jour déjà prévu en soirée : pas de doublon
    const dailyAlreadyToday = dailySentNow || p.last_daily_sent_on === local.date;
    if (
      local.hour >= STREAK_HOUR &&
      local.hour < STREAK_HOUR + 2 &&
      streakDays >= 2 &&
      doneYesterday &&
      !doneToday &&
      p.last_streak_sent_on !== local.date &&
      !(eveningReminder && dailyAlreadyToday)
    ) {
      const r = await sendToAll(mySubs, streakReminder(p.locale, streakDays, firstName));
      gone += r.gone;
      failed += r.failed;
      if (r.sent > 0) streak += 1;
      await admin(`/push_prefs?user_id=eq.${p.user_id}`, { method: 'PATCH', body: { last_streak_sent_on: local.date }, prefer: 'return=minimal' });
    }
  }

  return NextResponse.json({ ok: true, users: prefs.length, daily, streak, gone, failed });
}
