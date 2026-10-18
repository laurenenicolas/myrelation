/**
 * Configuration du Mode Duo.
 *
 * Deux variables d'environnement publiques (Vercel → Project Settings →
 * Environment Variables, tous les environnements) :
 *   NEXT_PUBLIC_SUPABASE_URL       https://xxxx.supabase.co
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY  la clé « anon » (publique par construction :
 *                                  la sécurité repose sur les règles RLS, voir
 *                                  supabase/schema.sql)
 *
 * Tant qu'elles manquent, le Mode Duo s'affiche comme « bientôt disponible »
 * et le reste du site n'est pas affecté.
 *
 * Mode simulation (pour tester l'interface sans compte réel) : hors production,
 * ajouter ?duo_mock=1 à n'importe quelle adresse du programme. Le choix est
 * gardé dans sessionStorage ; ?duo_mock=0 l'enlève. Jamais sur mylovelab.fr.
 */

/**
 * Nettoyage des valeurs : une variable collée depuis un fichier peut traîner
 * un BOM (U+FEFF), des espaces ou des guillemets ; une adresse invisible
 * cassée fait échouer toutes les requêtes (« Failed to fetch »).
 */
function cleanEnv(value: string | undefined): string {
  return (value ?? '').replace(/[\u0000-\u001F\u007F﻿​"'\s]/g, '');
}

export const SUPABASE_URL = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/+$/, '');
export const SUPABASE_ANON_KEY = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const SESSION_KEY = 'mll_duo_session';
export const MOCK_FLAG_KEY = 'mll_duo_mock';
export const PENDING_CODE_KEY = 'mll_duo_pending_code';

export function supabaseConfigured(): boolean {
  return SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
}

/** Le site de production : jamais de simulation là-bas. */
function isProductionHost(): boolean {
  if (typeof window === 'undefined') return true;
  const h = window.location.hostname;
  return h === 'mylovelab.fr' || h.endsWith('.mylovelab.fr');
}

/** Lit ?duo_mock=1|0 dans l'adresse (une fois) puis le drapeau mémorisé. */
export function mockEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  if (isProductionHost()) return false;
  try {
    const q = new URLSearchParams(window.location.search).get('duo_mock');
    if (q === '1') window.sessionStorage.setItem(MOCK_FLAG_KEY, '1');
    if (q === '0') window.sessionStorage.removeItem(MOCK_FLAG_KEY);
    return window.sessionStorage.getItem(MOCK_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

export type DuoBackendMode = 'supabase' | 'mock' | 'off';

export function backendMode(): DuoBackendMode {
  if (mockEnabled()) return 'mock';
  if (supabaseConfigured()) return 'supabase';
  return 'off';
}
