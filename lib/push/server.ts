// Fichier serveur uniquement : importé seulement par les routes app/api/push/*.
import * as webpush from 'web-push';
import type { PushPayload } from './messages';

/**
 * Envoi des notifications, côté serveur uniquement (routes app/api/push/*).
 *
 * Secrets lus ici, jamais envoyés au navigateur :
 *   VAPID_PRIVATE_KEY, SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET.
 * La clé service_role contourne la sécurité par ligne : on ne s'en sert que
 * pour lire les abonnements / réglages et écrire les dates d'envoi.
 */

function cleanEnv(value: string | undefined): string {
  return (value ?? '').replace(/[\u0000-\u001F\u007F﻿​"'\s]/g, '');
}

export const SUPABASE_URL = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const SERVICE_ROLE_KEY = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
const VAPID_PUBLIC_KEY = cleanEnv(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY);
const VAPID_PRIVATE_KEY = cleanEnv(process.env.VAPID_PRIVATE_KEY);
const VAPID_SUBJECT = cleanEnv(process.env.VAPID_SUBJECT) || 'mailto:contact@mylovelab.fr';
export const CRON_SECRET = cleanEnv(process.env.CRON_SECRET);

export type ServerConfigStatus = { ok: true } | { ok: false; missing: string[] };

/** Dit ce qui manque, sans jamais révéler de valeur. */
export function serverConfig(): ServerConfigStatus {
  const missing: string[] = [];
  if (!SUPABASE_URL) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!SUPABASE_ANON_KEY) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!SERVICE_ROLE_KEY) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (!VAPID_PUBLIC_KEY) missing.push('NEXT_PUBLIC_VAPID_PUBLIC_KEY');
  if (!VAPID_PRIVATE_KEY) missing.push('VAPID_PRIVATE_KEY');
  return missing.length ? { ok: false, missing } : { ok: true };
}

let vapidReady = false;
function ensureVapid() {
  if (vapidReady) return;
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  vapidReady = true;
}

/* ------------------------------------------------------------------ */
/* Supabase, avec la clé service_role                                   */
/* ------------------------------------------------------------------ */

export async function admin<T>(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}): Promise<T> {
  const headers: Record<string, string> = {
    apikey: SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
    Accept: 'application/json',
  };
  if (init.body !== undefined) headers['Content-Type'] = 'application/json';
  if (init.prefer) headers.Prefer = init.prefer;
  const res = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    method: init.method ?? 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`supabase ${res.status} on ${path.split('?')[0]}`);
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Vérifie le jeton d'une personne connectée (en-tête Authorization: Bearer …) et renvoie son id. */
export async function userFromRequest(req: Request): Promise<string | null> {
  const auth = req.headers.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string };
    return typeof user.id === 'string' ? user.id : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Envoi                                                                */
/* ------------------------------------------------------------------ */

export type SubscriptionRow = { id: string; user_id: string; endpoint: string; p256dh: string; auth: string };
export type PrefsRow = {
  user_id: string;
  enabled: boolean;
  reminder_hour: number;
  timezone: string;
  locale: 'fr' | 'en';
  last_daily_sent_on: string | null;
  last_streak_sent_on: string | null;
};

export type SendResult = { sent: number; gone: number; failed: number };

/** Envoie à chaque appareil ; supprime les abonnements expirés (404 / 410). */
export async function sendToAll(subs: SubscriptionRow[], payload: PushPayload): Promise<SendResult> {
  ensureVapid();
  const result: SendResult = { sent: 0, gone: 0, failed: 0 };
  const body = JSON.stringify(payload);
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, { TTL: 6 * 3600, urgency: 'normal' });
        result.sent += 1;
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          result.gone += 1;
          try {
            await admin(`/push_subscriptions?id=eq.${s.id}`, { method: 'DELETE', prefer: 'return=minimal' });
          } catch {
            /* ignore */
          }
        } else {
          result.failed += 1;
        }
      }
    }),
  );
  return result;
}

export async function subscriptionsOf(userIds: string[]): Promise<SubscriptionRow[]> {
  if (userIds.length === 0) return [];
  const out: SubscriptionRow[] = [];
  for (let i = 0; i < userIds.length; i += 100) {
    const chunk = userIds.slice(i, i + 100).join(',');
    out.push(...(await admin<SubscriptionRow[]>(`/push_subscriptions?select=id,user_id,endpoint,p256dh,auth&user_id=in.(${chunk})`)));
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Heure locale                                                         */
/* ------------------------------------------------------------------ */

/** Heure (0-23) et date (aaaa-mm-jj) dans le fuseau de la personne ; Europe/Paris si le fuseau est inconnu. */
export function localNow(timezone: string, now = new Date()): { hour: number; date: string } {
  const tz = timezone || 'Europe/Paris';
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(now);
  } catch {
    parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(now);
  }
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  const hour = Number(get('hour')) % 24;
  return { hour, date: `${get('year')}-${get('month')}-${get('day')}` };
}

export function shiftIsoDate(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
