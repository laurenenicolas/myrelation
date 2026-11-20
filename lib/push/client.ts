'use client';
import * as sb from '../duo/supabase';
import { DuoError } from '../duo/types';
import { isIos, isStandalone } from '../pwa';
import { DEFAULT_REMINDER_HOUR, VAPID_PUBLIC_KEY, pushConfigured } from './config';

/**
 * Rappels par notification, côté navigateur.
 *
 * Principe : rien ne se passe au chargement d'une page. C'est le clic sur
 * « Activer mes rappels » (components/duo/space/RemindersCard.tsx) qui demande
 * l'autorisation au navigateur, crée l'abonnement de cet appareil et
 * l'enregistre sur le compte (tables push_subscriptions et push_prefs,
 * protégées par RLS : chacun ne voit que ses lignes).
 */

export type PushSupport =
  | 'unsupported' // navigateur sans notifications push
  | 'ios_not_installed' // iPhone/iPad : il faut d'abord ajouter l'app à l'écran d'accueil
  | 'not_configured' // clé VAPID absente côté Vercel
  | 'ok';

export type PushPrefs = {
  enabled: boolean;
  reminder_hour: number;
  timezone: string;
  locale: 'fr' | 'en';
};

export type PushState = {
  support: PushSupport;
  permission: NotificationPermission | 'unknown';
  prefs: PushPrefs | null;
  /** Cet appareil a un abonnement enregistré sur le compte. */
  thisDevice: boolean;
};

export function pushSupport(): PushSupport {
  if (typeof window === 'undefined') return 'unsupported';
  if (!pushConfigured()) return 'not_configured';
  const hasApis = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (isIos() && !isStandalone()) return 'ios_not_installed';
  if (!hasApis) return 'unsupported';
  return 'ok';
}

export function permissionState(): NotificationPermission | 'unknown' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unknown';
  return Notification.permission;
}

export function deviceTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris';
  } catch {
    return 'Europe/Paris';
  }
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(b64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function registration(): Promise<ServiceWorkerRegistration> {
  // En production le service worker est déjà enregistré par PwaRegister ;
  // on s'assure quand même qu'il l'est (utile sur un aperçu tout frais).
  const existing = await navigator.serviceWorker.getRegistration('/');
  if (existing) return existing;
  return navigator.serviceWorker.register('/sw.js', { scope: '/' });
}

async function deviceSubscription(): Promise<PushSubscription | null> {
  try {
    const reg = await registration();
    return await reg.pushManager.getSubscription();
  } catch {
    return null;
  }
}

async function userId(): Promise<string> {
  const s = sb.getSession();
  if (!s) throw new DuoError('not_authenticated');
  return s.user.id;
}

/** Réglages du compte + abonnement de cet appareil. */
export async function loadPushState(): Promise<PushState> {
  const support = pushSupport();
  const permission = permissionState();
  let prefs: PushPrefs | null = null;
  let thisDevice = false;
  try {
    const uid = await userId();
    const rows = await sb.rest<PushPrefs[]>(`/push_prefs?select=enabled,reminder_hour,timezone,locale&user_id=eq.${uid}`);
    prefs = rows[0] ?? null;
    if (support === 'ok') {
      const sub = await deviceSubscription();
      if (sub) {
        const found = await sb.rest<{ id: string }[]>(`/push_subscriptions?select=id&endpoint=eq.${encodeURIComponent(sub.endpoint)}`);
        thisDevice = found.length > 0;
      }
    }
  } catch {
    /* hors ligne ou déconnecté : on affiche ce qu'on sait */
  }
  return { support, permission, prefs, thisDevice };
}

export class PushError extends Error {
  kind: 'denied' | 'unsupported' | 'failed';
  constructor(kind: 'denied' | 'unsupported' | 'failed', message?: string) {
    super(message ?? kind);
    this.kind = kind;
  }
}

/**
 * Active les rappels sur cet appareil : demande l'autorisation (après un clic
 * volontaire), crée l'abonnement et l'enregistre sur le compte.
 */
export async function enableReminders(hour: number, locale: 'fr' | 'en'): Promise<void> {
  if (pushSupport() !== 'ok') throw new PushError('unsupported');
  const uid = await userId();
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new PushError('denied');
  const reg = await registration();
  await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    try {
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) });
    } catch (e) {
      throw new PushError('failed', e instanceof Error ? e.message : 'subscribe');
    }
  }
  const json = sub.toJSON();
  const keys = json.keys ?? {};
  if (!json.endpoint || !keys.p256dh || !keys.auth) throw new PushError('failed', 'keys');
  await sb.rest('/push_subscriptions?on_conflict=endpoint', {
    method: 'POST',
    body: { user_id: uid, endpoint: json.endpoint, p256dh: keys.p256dh, auth: keys.auth, user_agent: navigator.userAgent.slice(0, 300) },
    prefer: 'resolution=merge-duplicates,return=minimal',
  });
  await sb.rest('/push_prefs?on_conflict=user_id', {
    method: 'POST',
    body: { user_id: uid, enabled: true, reminder_hour: clampHour(hour), timezone: deviceTimezone(), locale },
    prefer: 'resolution=merge-duplicates,return=minimal',
  });
}

/** Désactive les rappels : retire cet appareil et coupe les envois pour le compte. */
export async function disableReminders(): Promise<void> {
  const uid = await userId();
  const sub = await deviceSubscription();
  if (sub) {
    try {
      await sb.rest(`/push_subscriptions?endpoint=eq.${encodeURIComponent(sub.endpoint)}`, { method: 'DELETE', prefer: 'return=minimal' });
    } catch {
      /* déjà retiré */
    }
    try {
      await sub.unsubscribe();
    } catch {
      /* ignore */
    }
  }
  await sb.rest('/push_prefs?on_conflict=user_id', {
    method: 'POST',
    body: { user_id: uid, enabled: false },
    prefer: 'resolution=merge-duplicates,return=minimal',
  });
}

export async function updateReminderHour(hour: number): Promise<void> {
  const uid = await userId();
  await sb.rest('/push_prefs?on_conflict=user_id', {
    method: 'POST',
    body: { user_id: uid, reminder_hour: clampHour(hour), timezone: deviceTimezone() },
    prefer: 'resolution=merge-duplicates,return=minimal',
  });
}

function clampHour(h: number): number {
  if (!Number.isFinite(h)) return DEFAULT_REMINDER_HOUR;
  return Math.min(23, Math.max(0, Math.round(h)));
}

async function callServer(path: string): Promise<void> {
  const token = await sb.validToken();
  if (!token) throw new DuoError('not_authenticated');
  let res: Response;
  try {
    res = await fetch(path, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  } catch {
    throw new DuoError('network');
  }
  if (!res.ok) throw new PushError('failed', `HTTP ${res.status}`);
}

/** Envoie une notification d'essai sur les appareils du compte. */
export function sendTestNotification(): Promise<void> {
  return callServer('/api/push/test');
}

/** Prévient le ou la partenaire (par notification) qu'on vient de rejoindre son duo. Silencieux en cas d'échec. */
export async function notifyPartnerJoined(): Promise<void> {
  try {
    await callServer('/api/push/partner-joined');
  } catch {
    /* pas bloquant */
  }
}
