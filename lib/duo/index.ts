'use client';
import { backendMode, type DuoBackendMode } from './config';
import { supabaseApi } from './api';
import { mockApi } from './mock';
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
