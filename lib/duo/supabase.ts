'use client';
import { SESSION_KEY, SUPABASE_ANON_KEY, SUPABASE_URL } from './config';
import { DuoError, type DuoErrorCode, type DuoSession } from './types';

/**
 * Client Supabase minimal, sans dépendance npm : appels HTTP vers l'API Auth
 * (GoTrue) et l'API REST (PostgREST). La session (jetons) est gardée dans
 * localStorage et rafraîchie avant expiration.
 *
 * Pourquoi pas @supabase/supabase-js ? Pas de Node en local pour tenir le
 * lockfile, et le besoin est petit : quelques requêtes par jour, pas de temps
 * réel (on relit à l'ouverture de l'onglet et toutes les 30 s).
 */

type Listener = (s: DuoSession | null) => void;

let session: DuoSession | null | undefined; // undefined = pas encore lu
const listeners = new Set<Listener>();
let refreshing: Promise<DuoSession | null> | null = null;

function readStored(): DuoSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as DuoSession;
    if (!s || typeof s.accessToken !== 'string' || typeof s.refreshToken !== 'string') return null;
    return s;
  } catch {
    return null;
  }
}

function store(s: DuoSession | null) {
  session = s;
  if (typeof window !== 'undefined') {
    try {
      if (s) window.localStorage.setItem(SESSION_KEY, JSON.stringify(s));
      else window.localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }
  listeners.forEach((l) => {
    try {
      l(s);
    } catch {
      /* ignore */
    }
  });
}

export function getSession(): DuoSession | null {
  if (session === undefined) session = readStored();
  return session;
}

export function onSessionChange(cb: Listener): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** La session change dans un autre onglet : on suit. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== SESSION_KEY) return;
    const next = readStored();
    if ((next?.accessToken ?? null) !== (session?.accessToken ?? null)) {
      session = next;
      listeners.forEach((l) => l(next));
    }
  });
}

/* ------------------------------------------------------------------ */
/* Erreurs                                                              */
/* ------------------------------------------------------------------ */

type AuthErrorBody = {
  error?: string;
  error_description?: string;
  error_code?: string;
  msg?: string;
  message?: string;
  code?: number | string;
};

function mapAuthError(status: number, body: AuthErrorBody): DuoError {
  const code = String(body.error_code ?? body.error ?? '').toLowerCase();
  const text = String(body.msg ?? body.error_description ?? body.message ?? '').toLowerCase();
  const pick = (c: DuoErrorCode) => new DuoError(c, text || code || `HTTP ${status}`);
  if (status === 429 || code.includes('rate') || text.includes('rate limit')) return pick('rate_limited');
  if (code === 'user_already_exists' || code === 'email_exists' || text.includes('already registered') || text.includes('already been registered'))
    return pick('email_taken');
  if (code === 'weak_password' || text.includes('password should') || text.includes('password is too')) return pick('weak_password');
  if (code === 'email_not_confirmed' || text.includes('not confirmed')) return pick('email_not_confirmed');
  if (code === 'invalid_credentials' || code === 'invalid_grant' || text.includes('invalid login')) return pick('invalid_credentials');
  if (code === 'validation_failed' || text.includes('invalid email') || text.includes('unable to validate email')) return pick('invalid_email');
  if (status === 401 || status === 403) return pick('not_authenticated');
  return pick('unknown');
}

type RestErrorBody = { code?: string; message?: string; details?: string; hint?: string };

const RPC_CODES: DuoErrorCode[] = [
  'not_authenticated',
  'invalid_code',
  'expired_code',
  'own_code',
  'already_member',
  'already_linked',
  'couple_full',
  'rate_limited',
];

function mapRestError(status: number, body: RestErrorBody): DuoError {
  const msg = String(body.message ?? '').trim();
  const known = RPC_CODES.find((c) => msg === c || msg.startsWith(c));
  if (known) return new DuoError(known, msg);
  if (status === 401 || body.code === 'PGRST301' || body.code === 'PGRST303') return new DuoError('not_authenticated', msg);
  if (status === 429) return new DuoError('rate_limited', msg);
  return new DuoError('unknown', msg || `HTTP ${status}`);
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return {} as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return {} as T;
  }
}

function ensureConfigured() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw new DuoError('not_configured');
}

async function doFetch(input: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch {
    throw new DuoError('network');
  }
}

/* ------------------------------------------------------------------ */
/* Disponibilité du serveur                                             */
/* ------------------------------------------------------------------ */

const HEALTH_KEY = 'mll_duo_health';
const HEALTH_TTL_MS = 10 * 60_000;

/**
 * Le projet Supabase répond-il ? (projet supprimé, adresse fausse, projet en
 * pause sur l'offre gratuite…). Résultat gardé 10 minutes dans sessionStorage
 * pour ne pas sonder à chaque page. Un projet injoignable fait passer le Mode
 * Duo en « bientôt disponible » au lieu d'afficher des erreurs réseau.
 */
export async function probeBackend(): Promise<boolean> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return false;
  try {
    const raw = window.sessionStorage.getItem(HEALTH_KEY);
    if (raw) {
      const c = JSON.parse(raw) as { ok: boolean; at: number };
      if (Date.now() - c.at < HEALTH_TTL_MS) return c.ok;
    }
  } catch {
    /* ignore */
  }
  let ok = false;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_ANON_KEY }, signal: ctrl.signal });
    clearTimeout(t);
    ok = res.ok;
  } catch {
    ok = false;
  }
  try {
    window.sessionStorage.setItem(HEALTH_KEY, JSON.stringify({ ok, at: Date.now() }));
  } catch {
    /* ignore */
  }
  return ok;
}

/* ------------------------------------------------------------------ */
/* Auth (GoTrue)                                                        */
/* ------------------------------------------------------------------ */

type GoTrueSession = {
  access_token: string;
  refresh_token: string;
  expires_in?: number;
  expires_at?: number;
  user: { id: string; email?: string };
};

function toSession(g: GoTrueSession): DuoSession {
  const expiresAt = g.expires_at ? g.expires_at * 1000 : Date.now() + (g.expires_in ?? 3600) * 1000;
  return {
    accessToken: g.access_token,
    refreshToken: g.refresh_token,
    expiresAt,
    user: { id: g.user.id, email: g.user.email ?? '' },
  };
}

async function authPost<T>(path: string, body: unknown, token?: string, method = 'POST'): Promise<T> {
  ensureConfigured();
  // La clé publique (anon ou « publishable ») voyage dans apikey ; Authorization
  // ne porte que le jeton d'une personne connectée.
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await doFetch(`${SUPABASE_URL}/auth/v1${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!res.ok) {
    const err = await parseJson<AuthErrorBody>(res);
    throw mapAuthError(res.status, err);
  }
  return parseJson<T>(res);
}

export async function authSignUp(email: string, password: string, data: Record<string, string>): Promise<DuoSession | null> {
  const out = await authPost<GoTrueSession & { confirmation_sent_at?: string; id?: string }>('/signup', { email, password, data });
  if (out.access_token && out.refresh_token) {
    const s = toSession(out);
    store(s);
    return s;
  }
  // Confirmation par e-mail activée côté Supabase : pas de session tout de suite.
  return null;
}

export async function authSignIn(email: string, password: string): Promise<DuoSession> {
  const out = await authPost<GoTrueSession>('/token?grant_type=password', { email, password });
  const s = toSession(out);
  store(s);
  return s;
}

export async function authSignOut(): Promise<void> {
  const s = getSession();
  store(null);
  if (!s) return;
  try {
    await authPost('/logout', undefined, s.accessToken);
  } catch {
    /* la session locale est déjà effacée */
  }
}

export async function authRecover(email: string, redirectTo: string): Promise<void> {
  await authPost(`/recover?redirect_to=${encodeURIComponent(redirectTo)}`, { email });
}

export async function authUpdatePassword(password: string): Promise<void> {
  const token = await validToken();
  if (!token) throw new DuoError('not_authenticated');
  await authPost('/user', { password }, token, 'PUT');
}

/** Lit #access_token=…&refresh_token=…&type=recovery après le clic sur le lien reçu. */
export async function adoptRecovery(params: URLSearchParams): Promise<DuoSession | null> {
  const access = params.get('access_token');
  const refresh = params.get('refresh_token');
  if (!access || !refresh) return null;
  const expiresIn = Number(params.get('expires_in') ?? '3600');
  // L'utilisateur est lu depuis le serveur pour avoir son id et son e-mail.
  ensureConfigured();
  const res = await doFetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${access}` },
  });
  if (!res.ok) throw mapAuthError(res.status, await parseJson<AuthErrorBody>(res));
  const user = await parseJson<{ id: string; email?: string }>(res);
  const s: DuoSession = {
    accessToken: access,
    refreshToken: refresh,
    expiresAt: Date.now() + expiresIn * 1000,
    user: { id: user.id, email: user.email ?? '' },
  };
  store(s);
  return s;
}

async function refreshSession(current: DuoSession): Promise<DuoSession | null> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const out = await authPost<GoTrueSession>('/token?grant_type=refresh_token', { refresh_token: current.refreshToken });
      const s = toSession(out);
      store(s);
      return s;
    } catch (e) {
      // Jeton de rafraîchissement refusé : la session est morte.
      if (e instanceof DuoError && e.code !== 'network') store(null);
      return e instanceof DuoError && e.code === 'network' ? current : null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/** Jeton d'accès valide (rafraîchi si nécessaire) ou null si déconnecté. */
export async function validToken(): Promise<string | null> {
  const s = getSession();
  if (!s) return null;
  if (s.expiresAt - Date.now() > 60_000) return s.accessToken;
  const next = await refreshSession(s);
  return next?.accessToken ?? null;
}

/* ------------------------------------------------------------------ */
/* REST (PostgREST)                                                     */
/* ------------------------------------------------------------------ */

type RestInit = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  prefer?: string;
  /** Deuxième tentative après un 401 (jeton expiré entre-temps). */
  retried?: boolean;
};

export async function rest<T>(path: string, init: RestInit = {}): Promise<T> {
  ensureConfigured();
  const token = await validToken();
  if (!token) throw new DuoError('not_authenticated');
  const headers: Record<string, string> = {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };
  if (init.body !== undefined) headers['Content-Type'] = 'application/json';
  if (init.prefer) headers.Prefer = init.prefer;
  const res = await doFetch(`${SUPABASE_URL}/rest/v1${path}`, {
    method: init.method ?? 'GET',
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (res.status === 401 && !init.retried) {
    const s = getSession();
    if (s) {
      const next = await refreshSession(s);
      if (next) return rest<T>(path, { ...init, retried: true });
    }
  }
  if (!res.ok) throw mapRestError(res.status, await parseJson<RestErrorBody>(res));
  if (res.status === 204) return undefined as T;
  return parseJson<T>(res);
}

export function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  return rest<T>(`/rpc/${name}`, { method: 'POST', body: args });
}
