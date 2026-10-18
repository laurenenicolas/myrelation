'use client';
import { useEffect, useState } from 'react';
import styles from '../../../app/[locale]/programme/programme.module.css';
import { useLocale } from '../../i18n/LocaleProvider';
import { pick } from '../../../lib/i18n';
import { NUDGE_KINDS, errorText, nameOr, nudgeLabel, relativeTime } from '../../../lib/duo/strings';
import { errorCode, type NudgeKind } from '../../../lib/duo/types';
import { useDuo } from '../DuoProvider';

const STR = {
  fr: {
    title: 'Une pensée pour l’autre',
    sub: 'Un geste en une seconde. Il ou elle le verra en ouvrant son espace.',
    placeholder: 'Ton petit mot (140 caractères)…',
    send: 'Envoyer',
    cancel: 'Annuler',
    sent: 'Envoyé !',
    recent: 'Les dernières pensées',
    you: 'Toi',
    empty: 'Rien pour l’instant. Envoie la première !',
  },
  en: {
    title: 'A thought for them',
    sub: 'One second, one gesture. They’ll see it when they open their space.',
    placeholder: 'Your little note (140 characters)…',
    send: 'Send',
    cancel: 'Cancel',
    sent: 'Sent!',
    recent: 'Latest thoughts',
    you: 'You',
    empty: 'Nothing yet. Send the first one!',
  },
};

export function NudgesCard() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const duo = useDuo();
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState<NudgeKind | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const partnerName = nameOr(duo.partner?.display_name, locale);
  const myId = duo.session?.user.id;
  const unread = duo.unread;
  const markSeen = duo.markSeen;

  // Les pensées reçues sont marquées comme lues quelques secondes après l'ouverture.
  useEffect(() => {
    if (unread === 0) return;
    const t = window.setTimeout(() => {
      void markSeen();
    }, 2500);
    return () => window.clearTimeout(t);
  }, [unread, markSeen]);

  async function send(kind: NudgeKind, text?: string) {
    setError(null);
    setBusy(kind);
    try {
      await duo.nudge(kind, text);
      setFlash(s.sent);
      setTimeout(() => setFlash(null), 1800);
      setWriting(false);
      setMessage('');
    } catch (e) {
      setError(errorText(errorCode(e), locale));
    } finally {
      setBusy(null);
    }
  }

  const feed = (duo.today?.nudges ?? []).slice(0, 10);

  return (
    <div className={styles.card}>
      <h3>{s.title}</h3>
      <div className={styles.hSub}>{s.sub}</div>
      <div className="du-nudges">
        {NUDGE_KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            className="du-nudge-btn"
            disabled={busy !== null}
            onClick={() => (k.kind === 'message' ? setWriting((w) => !w) : send(k.kind))}
            aria-label={locale === 'en' ? k.en : k.fr}
          >
            <span aria-hidden="true">{k.emoji}</span>
            <span>{locale === 'en' ? k.en : k.fr}</span>
          </button>
        ))}
      </div>
      {writing ? (
        <form
          className="du-stack"
          style={{ marginTop: 12 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (message.trim()) void send('message', message.trim());
          }}
        >
          <textarea className="du-textarea" style={{ minHeight: 72 }} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={140} placeholder={s.placeholder} autoFocus />
          <div className="du-row">
            <button type="submit" className="du-btn du-btn-primary du-btn-sm" disabled={busy !== null || !message.trim()}>
              {s.send}
            </button>
            <button type="button" className="du-btn du-btn-sm" onClick={() => setWriting(false)}>
              {s.cancel}
            </button>
          </div>
        </form>
      ) : null}
      {flash ? <p className="du-ok" style={{ marginTop: 10 }}>{flash}</p> : null}
      {error ? <p className="du-error" role="alert" style={{ marginTop: 10 }}>{error}</p> : null}

      <p className="du-person-name" style={{ margin: '16px 0 6px' }}>
        {s.recent}
      </p>
      {feed.length === 0 ? (
        <p className="du-muted" style={{ margin: 0 }}>
          {s.empty}
        </p>
      ) : (
        <ul className="du-feed">
          {feed.map((n) => {
            const mine = n.from_user === myId;
            const lab = nudgeLabel(n.kind, locale);
            return (
              <li key={n.id} className={`${mine ? 'mine' : ''} ${!mine && !n.seen_at ? 'unseen' : ''}`}>
                <span className="emo" aria-hidden="true">
                  {lab.emoji}
                </span>
                <span style={{ minWidth: 0 }}>
                  <span className="who">{mine ? s.you : partnerName}</span>
                  {n.kind === 'message' ? '' : ` · ${lab.text}`}
                  {n.message ? <span className="msg">{n.message}</span> : null}
                  <span className="when">{relativeTime(n.created_at, locale)}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
