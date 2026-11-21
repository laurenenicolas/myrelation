'use client';
import { useEffect, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import {
  DISMISSED_KEY,
  INSTALLED_EVENT,
  INSTALLED_KEY,
  INSTALL_AVAILABLE_EVENT,
  getInstallPrompt,
  isDismissed,
  isIos,
  isStandalone,
  readFlag,
  setInstallPrompt,
  trackPwa,
  writeFlag,
} from '../../lib/pwa';

const STR = {
  fr: {
    kicker: 'Sur ton téléphone',
    title: 'Garde MyLoveLab à portée de main',
    body: 'Installe l’application pour retrouver vos sessions ludiques en un geste, sans passer par le navigateur. Rien à télécharger sur un store : c’est le site, en plus pratique.',
    install: 'Installer l’application',
    installing: 'Un instant…',
    later: 'Plus tard',
    iosTitle: 'Sur iPhone ou iPad, c’est en deux gestes :',
    iosStep1Before: 'Touche ',
    iosStep1Bold: 'Partager',
    iosStep1After: ' (le carré avec la flèche, dans la barre de Safari).',
    iosStep2Before: 'Choisis ',
    iosStep2Bold: 'Sur l’écran d’accueil',
    iosStep2After: ', puis « Ajouter ».',
    iosNote: 'L’icône MyLoveLab apparaît alors parmi tes applications.',
    settingTitle: 'L’application sur mon téléphone',
    settingHint: 'Retrouve MyLoveLab en un geste, sans passer par le navigateur.',
    settingIosHint: 'Sur iPhone : touche Partager (le carré avec la flèche) dans la barre de Safari, puis « Sur l’écran d’accueil ».',
    installed: 'Et voilà, MyLoveLab est sur ton écran d’accueil.',
  },
  en: {
    kicker: 'On your phone',
    title: 'Keep MyLoveLab within reach',
    body: 'Install the app to get back to your playful sessions in one tap, without opening the browser. Nothing to download from a store: it’s the site, made handier.',
    install: 'Install the app',
    installing: 'One moment…',
    later: 'Later',
    iosTitle: 'On iPhone or iPad, it takes two taps:',
    iosStep1Before: 'Tap ',
    iosStep1Bold: 'Share',
    iosStep1After: ' (the square with the arrow, in Safari’s bar).',
    iosStep2Before: 'Choose ',
    iosStep2Bold: 'Add to Home Screen',
    iosStep2After: ', then “Add”.',
    iosNote: 'The MyLoveLab icon then shows up with your apps.',
    settingTitle: 'The app on my phone',
    settingHint: 'Get back to MyLoveLab in one tap, without opening the browser.',
    settingIosHint: 'On iPhone: tap Share (the square with the arrow) in Safari’s bar, then “Add to Home Screen”.',
    installed: 'Done, MyLoveLab is on your home screen.',
  },
};

type Mode = 'hidden' | 'android' | 'ios' | 'done';

/**
 * Décide quoi montrer, sans jamais s'afficher tout seul à l'arrivée :
 *  - rien si le site tourne déjà en application installée ;
 *  - le bouton « Installer l'application » quand Chrome/Android a préparé
 *    une invitation (gardée de côté par PwaRegister) ;
 *  - sinon, sur iPhone/iPad, les deux gestes « Partager » puis « Sur l'écran d'accueil » ;
 *  - rien ailleurs (navigateur qui ne sait pas installer).
 */
function useInstallMode(respectDismiss: boolean): [Mode, (m: Mode) => void] {
  const [mode, setMode] = useState<Mode>('hidden');
  useEffect(() => {
    const decide = () => {
      if (isStandalone()) return setMode('hidden');
      if (getInstallPrompt()) return setMode('android');
      if (readFlag(INSTALLED_KEY)) return setMode('hidden');
      if (respectDismiss && isDismissed()) return setMode('hidden');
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
  }, [respectDismiss]);
  return [mode, setMode];
}

async function runInstall(setBusy: (b: boolean) => void, setMode: (m: Mode) => void, where: string) {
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
    /* l'invitation a déjà servi, ou le navigateur a refusé : on laisse le bouton */
  } finally {
    setInstallPrompt(null);
    setBusy(false);
  }
}

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ display: 'inline', verticalAlign: '-3px', margin: '0 2px' }}>
      <path d="M12 3v12m0-12 4 4m-4-4-4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlusSquareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ display: 'inline', verticalAlign: '-3px', margin: '0 2px' }}>
      <rect x="4" y="4" width="16" height="16" rx="4" stroke="currentColor" strokeWidth="2" />
      <path d="M12 8.5v7M8.5 12h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Bloc affiché en fin de test (page de résultats). Peut être remis à plus tard. */
export function InstallCard() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [mode, setMode] = useInstallMode(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (mode === 'android' || mode === 'ios') trackPwa('pwa_install_shown', { where: 'results', mode });
  }, [mode]);

  if (mode === 'hidden') return null;

  const later = () => {
    writeFlag(DISMISSED_KEY, String(Date.now()));
    setMode('hidden');
  };

  return (
    <section className="rounded-3xl bg-white border border-[#E8E2DA] p-6 sm:p-8 space-y-4" aria-label={s.title}>
      <div className="flex items-start gap-4">
        <img src="/icons/icon-maskable-192.png" alt="" width={56} height={56} className="rounded-2xl shrink-0 border border-[#E8E2DA]" />
        <div className="space-y-1.5 min-w-0">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C42D49]">{s.kicker}</span>
          <h3 className="font-display text-[22px] sm:text-2xl text-[#2A2A2A] leading-tight" style={{ letterSpacing: '-0.03em', fontWeight: 700 }}>
            {s.title}
          </h3>
          {mode === 'done' ? (
            <p className="text-[15px] text-[#5A5A5A] leading-relaxed">{s.installed}</p>
          ) : (
            <p className="text-[15px] text-[#5A5A5A] leading-relaxed">{s.body}</p>
          )}
        </div>
      </div>

      {mode === 'android' && (
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center pt-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => void runInstall(setBusy, setMode, 'results')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#E63E5C] text-white hover:bg-[#C42D49] transition-colors disabled:opacity-60"
            style={{ fontWeight: 600, fontSize: 15, minHeight: 52, boxShadow: '0 12px 28px -10px rgba(230,62,92,0.55)' }}
          >
            {busy ? s.installing : s.install}
          </button>
          <button type="button" onClick={later} className="text-[14px] text-[#5A5A5A] underline underline-offset-4 hover:text-[#2A2A2A] px-2 py-2">
            {s.later}
          </button>
        </div>
      )}

      {mode === 'ios' && (
        <div className="rounded-2xl bg-[#FFF8F0] border border-[#E8E2DA] p-4 sm:p-5 space-y-2.5">
          <p className="text-[14px] font-semibold text-[#2A2A2A]">{s.iosTitle}</p>
          <ol className="space-y-2 text-[14.5px] text-[#5A5A5A] leading-relaxed list-none m-0 p-0">
            <li className="flex gap-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-[#E63E5C] text-white text-[12px] font-bold inline-flex items-center justify-center">1</span>
              <span>
                {s.iosStep1Before}
                <b className="text-[#2A2A2A]">
                  {s.iosStep1Bold}
                  <ShareIcon />
                </b>
                {s.iosStep1After}
              </span>
            </li>
            <li className="flex gap-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-[#E63E5C] text-white text-[12px] font-bold inline-flex items-center justify-center">2</span>
              <span>
                {s.iosStep2Before}
                <b className="text-[#2A2A2A]">
                  {s.iosStep2Bold}
                  <PlusSquareIcon />
                </b>
                {s.iosStep2After}
              </span>
            </li>
          </ol>
          <p className="text-[12.5px] text-[#9A9088]">{s.iosNote}</p>
          <div className="pt-1">
            <button type="button" onClick={later} className="text-[14px] text-[#5A5A5A] underline underline-offset-4 hover:text-[#2A2A2A]">
              {s.later}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

/** Ligne de réglage dans « Mon compte Duo » : toujours visible tant que l'app n'est pas installée. */
export function InstallSetting() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [mode, setMode] = useInstallMode(false);
  const [busy, setBusy] = useState(false);

  if (mode === 'hidden') return null;

  return (
    <div className="du-setting">
      <div className="du-setting-text" style={{ flex: 1 }}>
        <b>{s.settingTitle}</b>
        {mode === 'done' ? <span>{s.installed}</span> : mode === 'ios' ? <span>{s.settingIosHint}</span> : <span>{s.settingHint}</span>}
      </div>
      {mode === 'android' ? (
        <button type="button" className="du-btn du-btn-sm du-btn-primary" disabled={busy} onClick={() => void runInstall(setBusy, setMode, 'settings')}>
          {busy ? s.installing : s.install}
        </button>
      ) : null}
    </div>
  );
}
