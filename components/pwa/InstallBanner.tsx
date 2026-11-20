'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import {
  INSTALLED_EVENT,
  INSTALLED_KEY,
  INSTALL_AVAILABLE_EVENT,
  getInstallPrompt,
  isIos,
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
    how: 'Voir comment',
    close: 'Fermer',
    iosTitle: 'Sur iPhone, c’est en deux gestes :',
    ios1a: 'Touche ',
    ios1b: 'Partager',
    ios1c: ' (le carré avec la flèche, en bas de Safari).',
    ios2a: 'Choisis ',
    ios2b: 'Sur l’écran d’accueil',
    ios2c: ', puis « Ajouter ».',
    done: 'Et voilà, MyLoveLab est sur ton écran d’accueil.',
  },
  en: {
    title: 'MyLoveLab on your phone',
    body: 'Install the app to get back to your playful sessions in one tap.',
    install: 'Install the app',
    installing: 'One moment…',
    how: 'Show me how',
    close: 'Close',
    iosTitle: 'On iPhone, it takes two taps:',
    ios1a: 'Tap ',
    ios1b: 'Share',
    ios1c: ' (the square with the arrow, at the bottom of Safari).',
    ios2a: 'Choose ',
    ios2b: 'Add to Home Screen',
    ios2c: ', then “Add”.',
    done: 'Done, MyLoveLab is on your home screen.',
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

/**
 * Petit bandeau d'installation, affiché dès l'arrivée sur le site (une fois le
 * choix cookies fait), sur toutes les pages sauf pendant le test. Jamais si
 * l'application est déjà installée ; « Fermer » le masque 7 jours.
 */
export function InstallBanner() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const pathname = usePathname() ?? '/';
  const [mode, setMode] = useState<Mode>('hidden');
  const [open, setOpen] = useState(false); // explications iPhone dépliées
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false); // bandeau cookies refermé

  const inQuiz = /^\/(en\/)?test(\/|$)/.test(pathname);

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

  if (inQuiz || mode === 'hidden') return null;

  const close = () => {
    writeFlag(BANNER_DISMISSED_KEY, String(Date.now()));
    setMode('hidden');
  };

  const install = async () => {
    const prompt = getInstallPrompt();
    if (!prompt) return;
    trackPwa('pwa_install_clicked', { where: 'banner' });
    setBusy(true);
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === 'accepted') {
        trackPwa('pwa_install_accepted', { where: 'banner' });
        setMode('done');
      } else {
        trackPwa('pwa_install_dismissed', { where: 'banner' });
      }
    } catch {
      /* invitation déjà utilisée : on laisse le bouton */
    } finally {
      setInstallPrompt(null);
      setBusy(false);
    }
  };

  return (
    <div className="mll-install-banner" role="complementary" aria-label={s.title}>
      <div className="mll-install-banner__card">
        <button type="button" className="mll-install-banner__close" onClick={close} aria-label={s.close}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </button>
        <div className="mll-install-banner__row">
          <img src="/icons/icon-maskable-192.png" alt="" width={48} height={48} className="mll-install-banner__icon" />
          <div className="mll-install-banner__text">
            <b>{s.title}</b>
            <span>{mode === 'done' ? s.done : s.body}</span>
          </div>
        </div>
        {mode === 'android' && (
          <button type="button" className="mll-install-banner__btn" disabled={busy} onClick={() => void install()}>
            {busy ? s.installing : s.install}
          </button>
        )}
        {mode === 'ios' && !open && (
          <button type="button" className="mll-install-banner__btn" onClick={() => setOpen(true)}>
            {s.how}
          </button>
        )}
        {mode === 'ios' && open && (
          <div className="mll-install-banner__ios">
            <b>{s.iosTitle}</b>
            <ol>
              <li>
                <span className="mll-install-banner__num">1</span>
                <span>
                  {s.ios1a}
                  <strong>
                    {s.ios1b}
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 3v12m0-12 4 4m-4-4-4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </strong>
                  {s.ios1c}
                </span>
              </li>
              <li>
                <span className="mll-install-banner__num">2</span>
                <span>
                  {s.ios2a}
                  <strong>
                    {s.ios2b}
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
                      <path d="M12 8.5v7M8.5 12h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </strong>
                  {s.ios2c}
                </span>
              </li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
