'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../i18n/LocaleProvider';
import { localePath, pick } from '../../lib/i18n';
import { PENDING_CODE_KEY } from '../../lib/duo/config';
import { errorText } from '../../lib/duo/strings';
import { errorCode } from '../../lib/duo/types';
import { useDuo } from './DuoProvider';

const STR = {
  fr: {
    title: 'Rejoindre mon duo',
    sub: 'Entre le code à 6 caractères que ton ou ta partenaire t’a envoyé.',
    placeholder: 'ABC123',
    join: 'Nous relier',
    busy: 'Un instant…',
    needCode: 'Le code fait 6 caractères.',
    anonTitle: 'Il te faut un compte',
    anonText: 'Crée ton compte (une minute) ou connecte-toi : le code sera appliqué juste après.',
    signup: 'Créer mon compte',
    login: 'J’ai déjà un compte',
    linkedTitle: 'Vous êtes déjà reliés',
    linkedText: 'Ton compte est déjà en duo. Pour changer de partenaire, délie-le d’abord depuis les réglages.',
    openSpace: 'Ouvrir mon espace Duo',
    joined: 'C’est fait, vous êtes reliés !',
    offTitle: 'Le Mode Duo arrive',
  },
  en: {
    title: 'Join my duo',
    sub: 'Enter the 6-character code your partner sent you.',
    placeholder: 'ABC123',
    join: 'Link us',
    busy: 'One moment…',
    needCode: 'The code has 6 characters.',
    anonTitle: 'You need an account',
    anonText: 'Create your account (one minute) or sign in: the code will be applied right after.',
    signup: 'Create my account',
    login: 'I already have an account',
    linkedTitle: 'You are already linked',
    linkedText: 'Your account is already in a duo. To change partner, unlink it first from the settings.',
    openSpace: 'Open my Duo space',
    joined: 'Done, you are linked!',
    offTitle: 'Duo mode is coming',
  },
};

export function cleanCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

/**
 * Saisie du code d'invitation. Hors connexion, renvoie vers /compte en gardant
 * le code en mémoire (sessionStorage) pour l'appliquer au retour.
 */
export function JoinCard({ initialCode = '', onJoined, compact = false }: { initialCode?: string; onJoined?: () => void; compact?: boolean }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const duo = useDuo();
  const [code, setCode] = useState(cleanCode(initialCode));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  // Code gardé avant la connexion : on le reprend.
  useEffect(() => {
    if (code) return;
    try {
      const pending = window.sessionStorage.getItem(PENDING_CODE_KEY);
      if (pending) setCode(cleanCode(pending));
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      if (code.length === 6) window.sessionStorage.setItem(PENDING_CODE_KEY, code);
    } catch {
      /* ignore */
    }
  }, [code]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (code.length !== 6) return setError(s.needCode);
    setBusy(true);
    try {
      await duo.join(code);
      try {
        window.sessionStorage.removeItem(PENDING_CODE_KEY);
      } catch {
        /* ignore */
      }
      setDone(true);
      onJoined?.();
    } catch (err) {
      setError(errorText(errorCode(err), locale));
    } finally {
      setBusy(false);
    }
  }

  const nextParam = encodeURIComponent(p(`/duo/rejoindre${code ? `?code=${code}` : ''}`));

  if (duo.status === 'off') {
    return (
      <div className="du-card">
        <h2>{s.offTitle}</h2>
        <p className="du-sub">{errorText('not_configured', locale)}</p>
      </div>
    );
  }

  if (duo.status === 'linked' && !done) {
    return (
      <div className="du-card">
        <h2>{s.linkedTitle}</h2>
        <p className="du-sub">{s.linkedText}</p>
        <Link href={p('/programme/duo')} className="du-btn du-btn-primary">
          {s.openSpace}
        </Link>
      </div>
    );
  }

  const form = (
    <form className="du-stack" onSubmit={submit}>
      <input
        className="du-input du-input-code"
        value={code}
        onChange={(e) => setCode(cleanCode(e.target.value))}
        placeholder={s.placeholder}
        inputMode="text"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        aria-label={s.title}
        maxLength={6}
      />
      {error ? <p className="du-error" role="alert">{error}</p> : null}
      {done ? <p className="du-ok">{s.joined}</p> : null}
      {duo.status === 'anon' ? (
        <>
          <p className="du-sub" style={{ margin: 0 }}>
            <b>{s.anonTitle}</b> {s.anonText}
          </p>
          <div className="du-row">
            <Link href={p(`/compte?mode=signup&next=${nextParam}`)} className="du-btn du-btn-primary">
              {s.signup}
            </Link>
            <Link href={p(`/compte?next=${nextParam}`)} className="du-btn">
              {s.login}
            </Link>
          </div>
        </>
      ) : (
        <button type="submit" className="du-btn du-btn-primary du-btn-block" disabled={busy || duo.status === 'loading'}>
          {busy ? s.busy : s.join}
        </button>
      )}
    </form>
  );

  if (compact) return form;
  return (
    <div className="du-card">
      <h2>{s.title}</h2>
      <p className="du-sub">{s.sub}</p>
      {form}
    </div>
  );
}
