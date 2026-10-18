'use client';
import { backendMode, type DuoBackendMode } from './config';
import { supabaseApi } from './api';
import { mockApi } from './mock';
import { probeBackend } from './supabase';
import type { DuoApi } from './types';

export { backendMode };
export type { DuoBackendMode };

/** L'implémentation active : Supabase, simulation locale, ou rien (non configuré). */
export function getDuoApi(): { api: DuoApi | null; mode: DuoBackendMode } {
  const mode = backendMode();
  if (mode === 'mock') return { api: mockApi, mode };
  if (mode === 'supabase') return { api: supabaseApi, mode };
  return { api: null, mode };
}

/**
 * Comme getDuoApi, mais vérifie que le serveur Supabase répond (résultat
 * gardé 10 minutes). Injoignable → mode « off » (« Le Mode Duo arrive »),
 * sauf si une session existe déjà : on la garde et on laisse les écrans
 * afficher les erreurs réseau.
 */
export async function getDuoApiChecked(): Promise<{ api: DuoApi | null; mode: DuoBackendMode; down: boolean }> {
  const { api, mode } = getDuoApi();
  if (mode !== 'supabase' || !api) return { api, mode, down: false };
  if (api.getSession()) return { api, mode, down: false };
  const ok = await probeBackend();
  if (ok) return { api, mode, down: false };
  return { api: null, mode: 'off', down: true };
}
