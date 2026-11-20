'use client';
import { useEffect } from 'react';
import {
  INSTALLED_EVENT,
  INSTALLED_KEY,
  INSTALL_AVAILABLE_EVENT,
  setInstallPrompt,
  trackPwa,
  writeFlag,
  type InstallPromptEvent,
} from '../../lib/pwa';

/**
 * Monté une fois dans le layout racine. Ne rend rien.
 *
 * 1. Enregistre le service worker (public/sw.js) après le chargement de la
 *    page, en production seulement (en dev, il brouillerait le rechargement).
 * 2. Intercepte l'invitation d'installation de Chrome/Android pour qu'elle ne
 *    s'affiche JAMAIS d'elle-même à l'arrivée sur le site : elle est gardée
 *    de côté et déclenchée uniquement par le bouton « Installer l'application »
 *    (components/pwa/InstallCard.tsx).
 */
export function PwaRegister() {
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as InstallPromptEvent);
      window.dispatchEvent(new Event(INSTALL_AVAILABLE_EVENT));
    };
    const onInstalled = () => {
      setInstallPrompt(null);
      writeFlag(INSTALLED_KEY, String(Date.now()));
      window.dispatchEvent(new Event(INSTALLED_EVENT));
      trackPwa('pwa_installed');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    let registered = false;
    const register = () => {
      if (registered) return;
      registered = true;
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          // Rafraîchit la page hors ligne mise de côté, et vérifie s'il y a une nouvelle version.
          try {
            reg.active?.postMessage({ type: 'mll-refresh-offline' });
            void reg.update();
          } catch {
            /* ignore */
          }
        })
        .catch(() => {
          /* navigateur sans service worker, ou refus : le site marche sans */
        });
    };
    const canRegister = typeof navigator !== 'undefined' && 'serviceWorker' in navigator && process.env.NODE_ENV === 'production';
    if (canRegister) {
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener('load', register);
    };
  }, []);
  return null;
}
