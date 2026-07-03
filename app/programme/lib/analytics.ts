'use client';

/**
 * Événements GA4 du programme — métriques de rétention du produit.
 * gtag est chargé par public/cookie-consent.js (GA4 G-CE0CDHM7KM).
 * Si gtag n'est pas présent (consentement refusé, adblock, SSR), no-op.
 */

type GtagParams = Record<string, string | number | undefined>;

declare global {
  interface Window {
    gtag?: (command: 'event', eventName: string, params?: GtagParams) => void;
  }
}

function track(eventName: string, params?: GtagParams) {
  if (typeof window === 'undefined') return;
  try {
    window.gtag?.('event', eventName, params);
  } catch {
    // le tracking ne doit jamais casser l'app
  }
}

export function trackSessionTerminee(dimension: string, niveau: number, session: number) {
  track('session_terminee', { dimension, niveau, session });
}

export function trackQuizReussi(dimension: string, niveau: number, score: number) {
  track('quiz_reussi', { dimension, niveau, score });
}

export function trackQuizEchoue(dimension: string, niveau: number, score: number) {
  track('quiz_echoue', { dimension, niveau, score });
}

export function trackNiveauValide(dimension: string, niveau: number) {
  track('niveau_valide', { dimension, niveau });
}

export function trackDimensionTerminee(dimension: string) {
  track('dimension_terminee', { dimension });
}
