'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import {
  APP_NAME,
  INSTALLED_EVENT,
  INSTALLED_KEY,
  INSTALL_AVAILABLE_EVENT,
  OPEN_INSTALL_EVENT,
  getInstallPrompt,
  isIos,
  isIpad,
  isStandalone,
  readFlag,
  setInstallPrompt,
  trackPwa,
  writeFlag,
} from '../../lib/pwa';

const BANNER_DISMISSED_KEY = 'mylovelab_pwa_banner_dismissed';
const DISMISS_DAYS = 7;

const STR = {
  fr: {
    title: 'MyLoveLab sur ton téléphone',
    body: 'Installe l’application pour retrouver vos sessions ludiques en un geste.',
    install: 'Installer l’application',
    installing: 'Un instant…',
    close: 'Fermer',
    done: 'Et voilà, MyLoveLab est sur ton écran d’accueil.',
    guideKicker: 'Installation en 3 gestes',
    guideTitle: 'Ajoute MyLoveLab à ton écran d’accueil',
    guideLead: 'C’est gratuit, ça prend dix secondes, et tu retrouves vos sessions ludiques comme une application.',
    s1a: 'Touche ',
    s1b: 'Partager',
    s1c: ' dans la barre de Safari, en bas de l’écran.',
    s1cPad: ' dans la barre de Safari, en haut à droite de l’écran.',
    s1hint: 'Tu ne le vois pas ? Touche d’abord les trois points •••',
    s2a: 'Fais défiler et touche ',
    s2b: 'Sur l’écran d’accueil',
    s2c: '.',
    s3a: 'Touche ',
    s3b: 'Ajouter',
    s3c: ' en haut à droite. Le nom « MyLoveLab » est déjà rempli.',
    result: 'Tu verras cette icône parmi tes applications',
    pointer: 'C’est ici, dans la barre du bas',
    understood: 'J’ai compris',
  },
  en: {
    title: 'MyLoveLab on your phone',
    body: 'Install the app to get back to your playful sessions in one tap.',
    install: 'Install the app',
    installing: 'One moment…',
    close: 'Close',
    done: 'Done, MyLoveLab is on your home screen.',
    guideKicker: 'Install in 3 taps',
    guideTitle: 'Add MyLoveLab to your home screen',
    guideLead: 'It’s free, it takes ten seconds, and you get your playful sessions back like an app.',
    s1a: 'Tap ',
    s1b: 'Share',
    s1c: ' in Safari’s bar, at the bottom of the screen.',
    s1cPad: ' in Safari’s bar, at the top right of the screen.',
    s1hint: 'Can’t see it? Tap the three dots ••• first',
    s2a: 'Scroll and tap ',
    s2b: 'Add to Home Screen',
    s2c: '.',
    s3a: 'Tap ',
    s3b: 'Add',
    s3c: ' in the top right. The name “MyLoveLab” is already filled in.',
    result: 'You’ll see this icon with your apps',
    pointer: 'It’s here, in the bottom bar',
    understood: 'Got it',
  },
};

type Mode = 'hidden' | 'android' | 'ios' | 'done';

type ConsentWindow = Window & { getCookieConsent?: () => string | null };

/** Le bandeau cookies est-il encore à l'écran ? (on attend qu'il soit refermé pour ne pas empiler deux bandeaux) */
function cookieBannerOpen(): boolean {
  if (document.getElementById('mlb-cookie-banner')) return true;
  const w = window as ConsentWindow;
  if (typeof w.getCookieConsent !== 'function') return true; // script pas encore chargé : on attend
  return w.getCookieConsent() === null;
}

function isDismissed(): boolean {
  const raw = readFlag(BANNER_DISMISSED_KEY);
  const at = Number(raw);
  return !!raw && Number.isFinite(at) && Date.now() - at < DISMISS_DAYS * 86_400_000;
}

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 3v12m0-12 4 4m-4-4-4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlusSquareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8.5v7M8.5 12h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Installation de l'application, visible dès l'arrivée sur le site.
 *
 * - Petit bandeau en bas de page (une fois le choix cookies fait), sur toutes
 *   les pages sauf pendant le test et les sessions du programme ; « Fermer »
 *   le masque 7 jours.
 * - Android / Chrome : le bouton lance directement l'installation.
 * - iPhone / iPad : Apple ne permet pas à un site de lancer l'installation
 *   lui-même. Le bouton ouvre donc un guide en 3 gestes, avec une flèche qui
 *   montre la barre de Safari. Pendant que le guide est ouvert, le titre de la
 *   page devient « MyLoveLab » : c'est le nom que l'iPhone propose alors sous
 *   l'icône (sinon il reprend le titre complet de la page).
 * - Le lien « Installer l'application » du pied de page (InstallLink) rouvre
 *   ce même parcours à tout moment.
 * - Jamais rien si l'application est déjà installée.
 */
export function InstallBanner() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const pathname = usePathname() ?? '/';
  const [mode, setMode] = useState<Mode>('hidden');
  const [guide, setGuide] = useState(false); // guide iPhone ouvert
  const [pad, setPad] = useState(false); // iPad : Partager est en haut à droite
  useEffect(() => setPad(isIpad()), []);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false); // bandeau cookies refermé
  const previousTitle = useRef<string | null>(null);

  // Jamais pendant le test ni pendant une session du programme : en bas de
  // ces écrans se trouve le bouton d'action (« Continuer », « Commencer »),
  // que le bandeau recouvrait sur mobile.
  const inQuiz =
    /^\/(en\/)?test(\/|$)/.test(pathname) ||
    /^\/(en\/)?programme\/session(\/|$)/.test(pathname);

  useEffect(() => {
    if (inQuiz) return;
    let timer: number | undefined;
    const check = () => {
      if (!cookieBannerOpen()) {
        setReady(true);
        return;
      }
      timer = window.setTimeout(check, 1000);
    };
    check();
    const onConsent = () => window.setTimeout(check, 400);
    window.addEventListener('mlb-consent-change', onConsent);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('mlb-consent-change', onConsent);
    };
  }, [inQuiz]);

  useEffect(() => {
    if (!ready) return;
    const decide = () => {
      if (isStandalone()) return setMode('hidden');
      if (isDismissed()) return setMode('hidden');
      if (getInstallPrompt()) return setMode('android');
      if (readFlag(INSTALLED_KEY)) return setMode('hidden');
      if (isIos()) return setMode('ios');
      setMode('hidden');
    };
    decide();
    const onAvailable = () => decide();
    const onInstalled = () => setMode('done');
    window.addEventListener(INSTALL_AVAILABLE_EVENT, onAvailable);
    window.addEventListener(INSTALLED_EVENT, onInstalled);
    return () => {
      window.removeEventListener(INSTALL_AVAILABLE_EVENT, onAvailable);
      window.removeEventListener(INSTALLED_EVENT, onInstalled);
    };
  }, [ready]);

  useEffect(() => {
    if (mode === 'android' || mode === 'ios') trackPwa('pwa_install_shown', { where: 'banner', mode });
  }, [mode]);

  const install = useCallback(async (where: string) => {
    const prompt = getInstallPrompt();
    if (!prompt) return;
    trackPwa('pwa_install_clicked', { where });
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        trackPwa('pwa_install_accepted', { where });
        setMode('done');
      } else {
        trackPwa('pwa_install_dismissed', { where });
      }
    } catch {
      /* invitation déjà utilisée : on laisse le bouton */
    } finally {
      setInstallPrompt(null);
      setBusy(false);
    }
  }, []);

  const openGuide = useCallback((where: string) => {
    trackPwa('pwa_install_clicked', { where, mode: 'ios' });
    setGuide(true);
  }, []);

  // Demande venue d'ailleurs sur le site (lien du pied de page).
  useEffect(() => {
    const onOpen = () => {
      if (isStandalone()) return;
      if (getInstallPrompt()) void install('link');
      else if (isIos()) openGuide('link');
    };
    window.addEventListener(OPEN_INSTALL_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_INSTALL_EVENT, onOpen);
  }, [install, openGuide]);

  // Guide ouvert : le titre de la page devient « MyLoveLab » (nom proposé par l'iPhone sous l'icône).
  useEffect(() => {
    if (!guide) return;
    previousTitle.current = document.title;
    document.title = APP_NAME;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setGuide(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (previousTitle.current !== null && document.title === APP_NAME) document.title = previousTitle.current;
      previousTitle.current = null;
    };
  }, [guide]);

  const close = () => {
    writeFlag(BANNER_DISMISSED_KEY, String(Date.now()));
    setMode('hidden');
  };

  const showBanner = !inQuiz && mode !== 'hidden' && !guide;

  return (
    <>
      {showBanner && (
        <div className="mll-install-banner" role="complementary" aria-label={s.title}>
          <div className="mll-install-banner__card">
            <button type="button" className="mll-install-banner__close" onClick={close} aria-label={s.close}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
            <div className="mll-install-banner__row">
              <img src="/icons/apple-touch-icon-180.png" alt="" width={48} height={48} className="mll-install-banner__icon" />
              <div className="mll-install-banner__text">
                <b>{s.title}</b>
                <span>{mode === 'done' ? s.done : s.body}</span>
              </div>
            </div>
            {mode === 'android' && (
              <button type="button" className="mll-install-banner__btn" disabled={busy} onClick={() => void install('banner')}>
                {busy ? s.installing : s.install}
              </button>
            )}
            {mode === 'ios' && (
              <button type="button" className="mll-install-banner__btn" onClick={() => openGuide('banner')}>
                {s.install}
              </button>
            )}
          </div>
        </div>
      )}

      {guide && (
        <div className="mll-install-guide" role="dialog" aria-modal="true" aria-label={s.guideTitle}>
          <button type="button" className="mll-install-guide__backdrop" aria-label={s.close} onClick={() => setGuide(false)} />
          <div className="mll-install-guide__sheet">
            <button type="button" className="mll-install-banner__close" onClick={() => setGuide(false)} aria-label={s.close}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
            <div className="mll-install-guide__head">
              <div className="mll-install-guide__app" aria-label={s.result}>
                <img src="/icons/apple-touch-icon-180.png" alt="" width={64} height={64} />
                <span>{APP_NAME}</span>
              </div>
              <div>
                <span className="mll-install-guide__kicker">{s.guideKicker}</span>
                <h2>{s.guideTitle}</h2>
                <p>{s.guideLead}</p>
              </div>
            </div>
            <ol className="mll-install-guide__steps">
              <li>
                <span className="mll-install-banner__num">1</span>
                <span>
                  {s.s1a}
                  <strong>
                    {s.s1b} <ShareIcon />
                  </strong>
                  {pad ? s.s1cPad : s.s1c}
                  {pad ? null : <em>{s.s1hint}</em>}
                </span>
              </li>
              <li>
                <span className="mll-install-banner__num">2</span>
                <span>
                  {s.s2a}
                  <strong>
                    {s.s2b} <PlusSquareIcon />
                  </strong>
                  {s.s2c}
                </span>
              </li>
              <li>
                <span className="mll-install-banner__num">3</span>
                <span>
                  {s.s3a}
                  <strong>{s.s3b}</strong>
                  {s.s3c}
                </span>
              </li>
            </ol>
            <button type="button" className="mll-install-guide__ok" onClick={() => setGuide(false)}>
              {s.understood}
            </button>
{!pad && (
                          <div className="mll-install-guide__pointer" aria-hidden="true">
              <span>{s.pointer}</span>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path d="M12 4v15m0 0-6-6m6 6 6-6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
