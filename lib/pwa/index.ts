/**
 * Application installable (PWA) : petits utilitaires partagés.
 * Côté navigateur uniquement (chaque fonction vérifie `window`).
 */

/** Événement Chrome/Android « beforeinstallprompt », non typé par TypeScript. */
export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

type W = Window & {
  __mllInstallPrompt?: InstallPromptEvent | null;
  clarity?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

export const INSTALLED_KEY = 'mylovelab_pwa_installed';
export const DISMISSED_KEY = 'mylovelab_pwa_install_dismissed';
export const INSTALL_AVAILABLE_EVENT = 'mll-install-available';
export const INSTALLED_EVENT = 'mll-installed';
/** Demande d'ouverture du guide d'installation (lien « Installer l'application » du pied de page). */
export const OPEN_INSTALL_EVENT = 'mll-open-install';
/** Nom affiché sous l'icône une fois l'application installée. */
export const APP_NAME = 'MyLoveLab';

/** Vrai quand le site tourne déjà comme une application installée. */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia('(display-mode: standalone)').matches) return true;
    if (window.matchMedia('(display-mode: fullscreen)').matches) return true;
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return nav.standalone === true;
  } catch {
    return false;
  }
}

/** iPhone / iPad (y compris iPad qui se présente comme un Mac). */
export function isIos(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
}

/** iPad : dans Safari, le bouton Partager est en haut à droite (en bas sur iPhone). */
export function isIpad(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  if (/iPad/i.test(ua)) return true;
  return window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1;
}

/** L'invitation Android/Chrome mémorisée par PwaRegister, s'il y en a une. */
export function getInstallPrompt(): InstallPromptEvent | null {
  if (typeof window === 'undefined') return null;
  return (window as W).__mllInstallPrompt ?? null;
}

export function setInstallPrompt(e: InstallPromptEvent | null) {
  if (typeof window === 'undefined') return;
  (window as W).__mllInstallPrompt = e;
}

export function readFlag(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeFlag(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* stockage indisponible : on ignore */
  }
}

/** Vrai si la personne a cliqué « Plus tard » il y a moins de `days` jours. */
export function isDismissed(days = 30): boolean {
  const raw = readFlag(DISMISSED_KEY);
  if (!raw) return false;
  const at = Number(raw);
  return Number.isFinite(at) && Date.now() - at < days * 86_400_000;
}

export type PwaEvent = 'pwa_install_shown' | 'pwa_install_clicked' | 'pwa_install_accepted' | 'pwa_install_dismissed' | 'pwa_installed';

/** Mesure, uniquement si Clarity / GA4 sont chargés (donc après « Accepter » sur le bandeau cookies). */
export function trackPwa(event: PwaEvent, props: Record<string, string | number | boolean | undefined> = {}) {
  if (typeof window === 'undefined') return;
  const w = window as W;
  try {
    if (typeof w.clarity === 'function') w.clarity('event', event);
  } catch {
    /* ignore */
  }
  try {
    if (typeof w.gtag === 'function') w.gtag('event', event, props);
    else if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event, ...props });
  } catch {
    /* ignore */
  }
}
