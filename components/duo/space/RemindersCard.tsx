'use client';
import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../i18n/LocaleProvider';
import { pick } from '../../../lib/i18n';
import { errorText } from '../../../lib/duo/strings';
import { DuoError } from '../../../lib/duo/types';
import { DEFAULT_REMINDER_HOUR, REMINDER_HOURS } from '../../../lib/push/config';
import {
  PushError,
  disableReminders,
  enableReminders,
  loadPushState,
  sendTestNotification,
  updateReminderHour,
  type PushState,
} from '../../../lib/push/client';
import { useDuo } from '../DuoProvider';

const STR = {
  fr: {
    title: 'Mes rappels',
    lead: 'Un petit mot chaque jour pour penser à votre session ludique, à l’heure que tu choisis. Jamais plus d’un rappel par jour, et tu peux arrêter quand tu veux.',
    also: 'Tu seras aussi prévenu·e quand ton ou ta partenaire rejoint votre duo, et le soir où ta série est sur le point de s’arrêter.',
    hour: 'Heure du rappel',
    hourFmt: (h: number) => `${h} h`,
    enable: 'Activer mes rappels',
    enabling: 'Un instant…',
    disable: 'Désactiver',
    test: 'Recevoir une notification d’essai',
    testSent: 'Envoyée ! Elle arrive dans quelques secondes.',
    on: (h: number) => `Rappels activés sur cet appareil, vers ${h} h.`,
    onElsewhere: 'Tes rappels sont activés sur un autre appareil. Tu peux aussi les recevoir ici.',
    enableHere: 'Recevoir aussi sur cet appareil',
    saved: 'Enregistré.',
    off: 'Rappels désactivés.',
    denied: 'Les notifications sont bloquées pour MyLoveLab dans les réglages de ton téléphone ou de ton navigateur. Pour les réactiver : réglages du navigateur, puis « Notifications », puis autorise mylovelab.fr. Ensuite, reviens ici.',
    deniedIos: 'Les notifications sont bloquées pour MyLoveLab. Pour les réactiver : Réglages de l’iPhone, puis « Notifications », puis « MyLoveLab ».',
    unsupported: 'Ton navigateur ne permet pas encore les notifications. Essaie avec Chrome, Edge ou Firefox, ou installe l’application.',
    iosTitle: 'Sur iPhone, les rappels passent par l’application installée.',
    iosBody: 'C’est une règle d’Apple : les notifications ne marchent qu’une fois MyLoveLab ajoutée à l’écran d’accueil. Deux gestes suffisent :',
    ios1: 'Touche Partager (le carré avec la flèche) en bas de Safari.',
    ios2: 'Choisis « Sur l’écran d’accueil », puis « Ajouter ».',
    iosThen: 'Ensuite, ouvre MyLoveLab depuis son icône et reviens ici pour activer tes rappels.',
    notConfigured: 'Les rappels arrivent bientôt.',
    mock: 'Les rappels se règlent avec un vrai compte (pas en simulation).',
    failed: 'Ça n’a pas marché cette fois. Réessaie dans un instant.',
    loading: 'Un instant…',
    privacy: 'Ce qui est enregistré : l’adresse technique de cet appareil pour les notifications, l’heure choisie et ton fuseau horaire. Rien d’autre.',
  },
  en: {
    title: 'My reminders',
    lead: 'A little note every day to think of your playful session, at the time you choose. Never more than one reminder a day, and you can stop whenever you like.',
    also: 'You’ll also be told when your partner joins your duo, and on the evening your streak is about to end.',
    hour: 'Reminder time',
    hourFmt: (h: number) => `${h}:00`,
    enable: 'Turn on my reminders',
    enabling: 'One moment…',
    disable: 'Turn off',
    test: 'Send me a test notification',
    testSent: 'Sent! It will arrive in a few seconds.',
    on: (h: number) => `Reminders are on for this device, around ${h}:00.`,
    onElsewhere: 'Your reminders are on for another device. You can get them here too.',
    enableHere: 'Also receive on this device',
    saved: 'Saved.',
    off: 'Reminders turned off.',
    denied: 'Notifications are blocked for MyLoveLab in your phone or browser settings. To allow them again: browser settings, then “Notifications”, then allow mylovelab.fr. Then come back here.',
    deniedIos: 'Notifications are blocked for MyLoveLab. To allow them again: iPhone Settings, then “Notifications”, then “MyLoveLab”.',
    unsupported: 'Your browser doesn’t support notifications yet. Try Chrome, Edge or Firefox, or install the app.',
    iosTitle: 'On iPhone, reminders go through the installed app.',
    iosBody: 'That’s an Apple rule: notifications only work once MyLoveLab is added to your home screen. Two taps:',
    ios1: 'Tap Share (the square with the arrow) at the bottom of Safari.',
    ios2: 'Choose “Add to Home Screen”, then “Add”.',
    iosThen: 'Then open MyLoveLab from its icon and come back here to turn on your reminders.',
    notConfigured: 'Reminders are coming soon.',
    mock: 'Reminders are set up with a real account (not in simulation).',
    failed: 'That didn’t work this time. Try again in a moment.',
    loading: 'One moment…',
    privacy: 'What is stored: this device’s technical address for notifications, the chosen time and your time zone. Nothing else.',
  },
};

/**
 * Réglage des rappels dans l'espace Duo. L'autorisation du navigateur n'est
 * demandée qu'au clic sur « Activer mes rappels », jamais au chargement.
 */
export function RemindersCard() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const duo = useDuo();
  const [state, setState] = useState<PushState | null>(null);
  const [hour, setHour] = useState<number>(DEFAULT_REMINDER_HOUR);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isMock = duo.api?.mode === 'mock';

  const reload = useCallback(async () => {
    const st = await loadPushState();
    setState(st);
    if (st.prefs) setHour(st.prefs.reminder_hour);
  }, []);

  useEffect(() => {
    if (isMock) return;
    void reload();
  }, [reload, isMock]);

  async function run(key: string, fn: () => Promise<void>, ok?: string) {
    setBusy(key);
    setError(null);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg(ok);
    } catch (e) {
      if (e instanceof PushError) {
        if (e.kind === 'denied') {
          setState((st) => (st ? { ...st, permission: 'denied' } : st));
        } else setError(s.failed);
      } else if (e instanceof DuoError) setError(errorText(e.code, locale));
      else setError(s.failed);
    } finally {
      setBusy(null);
    }
  }

  const enable = () => run('enable', async () => {
    await enableReminders(hour, locale);
    await reload();
  }, s.saved);

  const disable = () => run('disable', async () => {
    await disableReminders();
    await reload();
  }, s.off);

  const changeHour = (h: number) => {
    setHour(h);
    if (state?.prefs?.enabled) void run('hour', () => updateReminderHour(h), s.saved);
  };

  const test = () => run('test', () => sendTestNotification(), s.testSent);

  const hourSelect = (
    <label className="du-row" style={{ alignItems: 'center', gap: 10, marginTop: 10 }}>
      <span style={{ fontSize: 13.5, color: '#2A2422', fontWeight: 600 }}>{s.hour}</span>
      <select className="du-input" style={{ maxWidth: 120, minHeight: 42, padding: '8px 12px' }} value={hour} onChange={(e) => changeHour(Number(e.target.value))} disabled={busy !== null} aria-label={s.hour}>
        {REMINDER_HOURS.map((h) => (
          <option key={h} value={h}>
            {s.hourFmt(h)}
          </option>
        ))}
      </select>
    </label>
  );

  let body: React.ReactNode;
  if (isMock) {
    body = <p className="du-muted">{s.mock}</p>;
  } else if (!state) {
    body = <p className="du-muted">{s.loading}</p>;
  } else if (state.support === 'not_configured') {
    body = <p className="du-muted">{s.notConfigured}</p>;
  } else if (state.support === 'ios_not_installed') {
    body = (
      <div className="du-setting" style={{ display: 'block' }}>
        <div className="du-setting-text">
          <b>{s.iosTitle}</b>
          <span>{s.iosBody}</span>
          <ol style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12.5, color: '#6B6259', lineHeight: 1.5 }}>
            <li>{s.ios1}</li>
            <li>{s.ios2}</li>
          </ol>
          <span style={{ marginTop: 8 }}>{s.iosThen}</span>
        </div>
      </div>
    );
  } else if (state.support === 'unsupported') {
    body = <p className="du-muted">{s.unsupported}</p>;
  } else if (state.permission === 'denied') {
    body = <p className="du-error">{/iPhone|iPad/.test(navigator.userAgent) ? s.deniedIos : s.denied}</p>;
  } else if (state.prefs?.enabled && state.thisDevice) {
    body = (
      <>
        <p className="du-ok">{s.on(hour)}</p>
        {hourSelect}
        <div className="du-row" style={{ marginTop: 12 }}>
          <button type="button" className="du-btn du-btn-sm" disabled={busy !== null} onClick={test}>
            {busy === 'test' ? s.enabling : s.test}
          </button>
          <button type="button" className="du-btn du-btn-sm" disabled={busy !== null} onClick={disable}>
            {busy === 'disable' ? s.enabling : s.disable}
          </button>
        </div>
      </>
    );
  } else if (state.prefs?.enabled && !state.thisDevice) {
    body = (
      <>
        <p className="du-muted">{s.onElsewhere}</p>
        {hourSelect}
        <div className="du-row" style={{ marginTop: 12 }}>
          <button type="button" className="du-btn du-btn-sm du-btn-primary" disabled={busy !== null} onClick={enable}>
            {busy === 'enable' ? s.enabling : s.enableHere}
          </button>
          <button type="button" className="du-btn du-btn-sm" disabled={busy !== null} onClick={disable}>
            {busy === 'disable' ? s.enabling : s.disable}
          </button>
        </div>
      </>
    );
  } else {
    body = (
      <>
        {hourSelect}
        <div className="du-row" style={{ marginTop: 12 }}>
          <button type="button" className="du-btn du-btn-primary" disabled={busy !== null} onClick={enable}>
            {busy === 'enable' ? s.enabling : s.enable}
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="du-card">
      <h2>{s.title}</h2>
      <p className="du-sub">{s.lead}</p>
      <p className="du-muted" style={{ marginTop: -6 }}>{s.also}</p>
      {body}
      {msg ? <p className="du-ok" style={{ marginTop: 12 }}>{msg}</p> : null}
      {error ? <p className="du-error" role="alert" style={{ marginTop: 12 }}>{error}</p> : null}
      <p className="du-muted" style={{ marginTop: 12 }}>{s.privacy}</p>
    </div>
  );
}
