'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../i18n/LocaleProvider';
import { localePath, pick } from '../../lib/i18n';
import { getDuoApiChecked } from '../../lib/duo';
import { PENDING_CODE_KEY } from '../../lib/duo/config';
import { errorText, siteOrigin } from '../../lib/duo/strings';
import { trackDuo } from '../../lib/duo/track';
import { errorCode, type DuoApi, type DuoSession } from '../../lib/duo/types';
import { useProgrammeStore } from '../../app/[locale]/programme/lib/store';

type Mode = 'login' | 'signup' | 'forgot' | 'sent' | 'confirm' | 'recovery' | 'recovered';

const STR = {
  fr: {
    tabLogin: 'Connexion',
    tabSignup: 'Créer un compte',
    firstName: 'Ton prénom',
    firstNameHint: 'Celui que verra ton ou ta partenaire.',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    passwordNew: 'Nouveau mot de passe',
    passwordAgain: 'Confirme le mot de passe',
    passwordHint: '8 caractères minimum.',
    consentBefore: 'J’ai lu la ',
    consentPolicy: 'politique de confidentialité',
    consentMid: ' et j’accepte les ',
    consentCgu: 'conditions d’utilisation',
    consentAfter: '.',
    consentNeeded: 'Il faut accepter les conditions pour créer un compte.',
    needName: 'Indique ton prénom.',
    needEmail: 'Indique ton adresse e-mail.',
    mismatch: 'Les deux mots de passe ne sont pas identiques.',
    login: 'Me connecter',
    signup: 'Créer mon compte',
    forgot: 'Mot de passe oublié ?',
    forgotTitle: 'Nouveau mot de passe',
    forgotSub: 'Indique ton e-mail : on t’envoie un lien pour choisir un nouveau mot de passe.',
    sendLink: 'Envoyer le lien',
    backLogin: 'Retour à la connexion',
    sentTitle: 'Regarde ta boîte mail',
    sentText: 'Si un compte existe pour cette adresse, un lien vient de partir. Pense aux spams. Le lien est valable une heure.',
    confirmTitle: 'Un dernier clic',
    confirmText: 'On t’a envoyé un e-mail de confirmation. Clique sur le lien qu’il contient, puis reviens ici pour te connecter.',
    recoveryTitle: 'Choisis ton nouveau mot de passe',
    recoverySave: 'Enregistrer',
    recoveredTitle: 'C’est enregistré',
    recoveredText: 'Ton mot de passe est à jour.',
    continue: 'Continuer',
    busy: 'Un instant…',
    alreadyTitle: (name: string) => `Tu es connecté·e${name ? ` (${name})` : ''}`,
    alreadyText: 'Tu peux continuer vers ton espace Duo, ou changer de compte.',
    goDuo: 'Ouvrir mon espace Duo',
    switchAccount: 'Changer de compte',
    why: 'Un compte sert uniquement au Mode Duo : relier ton programme à celui de ton ou ta partenaire. Le test et le programme restent utilisables sans compte.',
    withCode: 'Tu as reçu un code ? Il sera appliqué juste après.',
  },
  en: {
    tabLogin: 'Sign in',
    tabSignup: 'Create an account',
    firstName: 'Your first name',
    firstNameHint: 'The one your partner will see.',
    email: 'Email address',
    password: 'Password',
    passwordNew: 'New password',
    passwordAgain: 'Confirm the password',
    passwordHint: 'At least 8 characters.',
    consentBefore: 'I have read the ',
    consentPolicy: 'privacy policy',
    consentMid: ' and I accept the ',
    consentCgu: 'terms of use',
    consentAfter: '.',
    consentNeeded: 'You need to accept the terms to create an account.',
    needName: 'Enter your first name.',
    needEmail: 'Enter your email address.',
    mismatch: 'The two passwords don’t match.',
    login: 'Sign in',
    signup: 'Create my account',
    forgot: 'Forgot your password?',
    forgotTitle: 'New password',
    forgotSub: 'Enter your email: we’ll send you a link to choose a new password.',
    sendLink: 'Send the link',
    backLogin: 'Back to sign in',
    sentTitle: 'Check your inbox',
    sentText: 'If an account exists for this address, a link is on its way. Check your spam folder too. The link is valid for one hour.',
    confirmTitle: 'One last click',
    confirmText: 'We sent you a confirmation email. Click the link inside, then come back here to sign in.',
    recoveryTitle: 'Choose your new password',
    recoverySave: 'Save',
    recoveredTitle: 'Saved',
    recoveredText: 'Your password is up to date.',
    continue: 'Continue',
    busy: 'One moment…',
    alreadyTitle: (name: string) => `You are signed in${name ? ` (${name})` : ''}`,
    alreadyText: 'You can continue to your Duo space, or switch accounts.',
    goDuo: 'Open my Duo space',
    switchAccount: 'Switch account',
    why: 'An account is only used for Duo mode: linking your program to your partner’s. The test and the program still work without an account.',
    withCode: 'Got a code? It will be applied right after.',
  },
};

/** Chemin de retour sûr : relatif au site, jamais une adresse externe. */
export function safeNext(next: string | null | undefined, fallback: string): string {
  if (!next) return fallback;
  if (!next.startsWith('/') || next.startsWith('//')) return fallback;
  return next;
}

export function AuthCard({ initialMode = 'login', next }: { initialMode?: 'login' | 'signup'; next?: string }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const [api, setApi] = useState<DuoApi | null>(null);
  const [checked, setChecked] = useState(false);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [session, setSession] = useState<DuoSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [firstName, setFirstName] = useState('');
  const [consent, setConsent] = useState(false);
  const [pendingCode, setPendingCode] = useState<string | null>(null);
  const localFirstName = useProgrammeStore((st) => st.profile.firstName);

  const destination = safeNext(next, p('/programme/duo'));

  useEffect(() => {
    let cancelled = false;
    getDuoApiChecked().then(({ api: a }) => {
      if (cancelled) return;
      setApi(a);
      setChecked(true);
      if (!a) return;
      // Lien de réinitialisation : les jetons arrivent dans le fragment de l'adresse.
      const hash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
      const params = new URLSearchParams(hash);
      if (params.get('type') === 'recovery' && params.get('access_token')) {
        a.adoptRecoverySession(params)
          .then(() => {
            setMode('recovery');
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          })
          .catch((e) => setError(errorText(errorCode(e), locale)));
        return;
      }
      setSession(a.getSession());
      try {
        setPendingCode(window.sessionStorage.getItem(PENDING_CODE_KEY));
      } catch {
        /* ignore */
      }
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  useEffect(() => {
    if (localFirstName && localFirstName !== 'toi' && !firstName) setFirstName(localFirstName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localFirstName]);

  function go() {
    window.location.href = destination;
  }

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!api) return;
    setError(null);
    if (!email.trim()) return setError(s.needEmail);
    setBusy(true);
    try {
      await api.signIn(email, password);
      trackDuo('duo_login');
      go();
    } catch (err) {
      setError(errorText(errorCode(err), locale));
      setBusy(false);
    }
  }

  async function submitSignup(e: React.FormEvent) {
    e.preventDefault();
    if (!api) return;
    setError(null);
    if (!firstName.trim()) return setError(s.needName);
    if (!email.trim()) return setError(s.needEmail);
    if (password.length < 8) return setError(errorText('weak_password', locale));
    if (!consent) return setError(s.consentNeeded);
    setBusy(true);
    try {
      const res = await api.signUp(email, password, firstName, locale);
      trackDuo('duo_signup');
      if (res.kind === 'session') go();
      else {
        setMode('confirm');
        setBusy(false);
      }
    } catch (err) {
      setError(errorText(errorCode(err), locale));
      setBusy(false);
    }
  }

  async function submitForgot(e: React.FormEvent) {
    e.preventDefault();
    if (!api) return;
    setError(null);
    if (!email.trim()) return setError(s.needEmail);
    setBusy(true);
    try {
      await api.requestPasswordReset(email, `${siteOrigin()}${p('/compte')}`);
      setMode('sent');
    } catch (err) {
      setError(errorText(errorCode(err), locale));
    } finally {
      setBusy(false);
    }
  }

  async function submitRecovery(e: React.FormEvent) {
    e.preventDefault();
    if (!api) return;
    setError(null);
    if (password.length < 8) return setError(errorText('weak_password', locale));
    if (password !== password2) return setError(s.mismatch);
    setBusy(true);
    try {
      await api.updatePassword(password);
      setMode('recovered');
    } catch (err) {
      setError(errorText(errorCode(err), locale));
    } finally {
      setBusy(false);
    }
  }

  async function switchAccount() {
    if (!api) return;
    await api.signOut();
    setSession(null);
  }

  if (!checked) return <div className="du-card" style={{ minHeight: 320 }} aria-busy="true" />;

  if (!api) {
    return (
      <div className="du-card">
        <h2>{locale === 'en' ? 'Duo mode is coming' : 'Le Mode Duo arrive'}</h2>
        <p className="du-sub">{errorText('not_configured', locale)}</p>
      </div>
    );
  }

  if (session && mode !== 'recovery' && mode !== 'recovered') {
    return (
      <div className="du-card">
        <h2>{s.alreadyTitle(session.user.email)}</h2>
        <p className="du-sub">{s.alreadyText}</p>
        <div className="du-row">
          <button type="button" className="du-btn du-btn-primary" onClick={go}>
            {s.goDuo}
          </button>
          <button type="button" className="du-btn" onClick={switchAccount}>
            {s.switchAccount}
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'sent' || mode === 'confirm' || mode === 'recovered') {
    const title = mode === 'sent' ? s.sentTitle : mode === 'confirm' ? s.confirmTitle : s.recoveredTitle;
    const text = mode === 'sent' ? s.sentText : mode === 'confirm' ? s.confirmText : s.recoveredText;
    return (
      <div className="du-card">
        <h2>{title}</h2>
        <p className="du-sub">{text}</p>
        {mode === 'recovered' ? (
          <button type="button" className="du-btn du-btn-primary" onClick={go}>
            {s.continue}
          </button>
        ) : (
          <button type="button" className="du-btn" onClick={() => setMode('login')}>
            {s.backLogin}
          </button>
        )}
      </div>
    );
  }

  if (mode === 'recovery') {
    return (
      <div className="du-card">
        <h2>{s.recoveryTitle}</h2>
        <form className="du-stack" onSubmit={submitRecovery}>
          <label className="du-field">
            <b>{s.passwordNew}</b>
            <input className="du-input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
            <span>{s.passwordHint}</span>
          </label>
          <label className="du-field">
            <b>{s.passwordAgain}</b>
            <input className="du-input" type="password" autoComplete="new-password" value={password2} onChange={(e) => setPassword2(e.target.value)} minLength={8} required />
          </label>
          {error ? <p className="du-error" role="alert">{error}</p> : null}
          <button type="submit" className="du-btn du-btn-primary du-btn-block" disabled={busy}>
            {busy ? s.busy : s.recoverySave}
          </button>
        </form>
      </div>
    );
  }

  if (mode === 'forgot') {
    return (
      <div className="du-card">
        <h2>{s.forgotTitle}</h2>
        <p className="du-sub">{s.forgotSub}</p>
        <form className="du-stack" onSubmit={submitForgot}>
          <label className="du-field">
            <b>{s.email}</b>
            <input className="du-input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          {error ? <p className="du-error" role="alert">{error}</p> : null}
          <button type="submit" className="du-btn du-btn-primary du-btn-block" disabled={busy}>
            {busy ? s.busy : s.sendLink}
          </button>
          <button type="button" className="du-btn" onClick={() => setMode('login')}>
            {s.backLogin}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="du-card">
      <div className="du-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === 'login'} className={`du-tab ${mode === 'login' ? 'du-tab-on' : ''}`} onClick={() => setMode('login')}>
          {s.tabLogin}
        </button>
        <button type="button" role="tab" aria-selected={mode === 'signup'} className={`du-tab ${mode === 'signup' ? 'du-tab-on' : ''}`} onClick={() => setMode('signup')}>
          {s.tabSignup}
        </button>
      </div>
      {pendingCode ? <p className="du-ok">{s.withCode}</p> : null}
      {mode === 'login' ? (
        <form className="du-stack" onSubmit={submitLogin} style={{ marginTop: pendingCode ? 12 : 0 }}>
          <label className="du-field">
            <b>{s.email}</b>
            <input className="du-input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="du-field">
            <b>{s.password}</b>
            <input className="du-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error ? <p className="du-error" role="alert">{error}</p> : null}
          <button type="submit" className="du-btn du-btn-primary du-btn-block" disabled={busy}>
            {busy ? s.busy : s.login}
          </button>
          <button type="button" className="du-link" style={{ background: 'none', border: 'none', font: 'inherit', fontSize: 13.5, cursor: 'pointer', alignSelf: 'center' }} onClick={() => setMode('forgot')}>
            {s.forgot}
          </button>
        </form>
      ) : (
        <form className="du-stack" onSubmit={submitSignup} style={{ marginTop: pendingCode ? 12 : 0 }}>
          <label className="du-field">
            <b>{s.firstName}</b>
            <input className="du-input" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={40} required />
            <span>{s.firstNameHint}</span>
          </label>
          <label className="du-field">
            <b>{s.email}</b>
            <input className="du-input" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="du-field">
            <b>{s.password}</b>
            <input className="du-input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
            <span>{s.passwordHint}</span>
          </label>
          <label className="du-check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              {s.consentBefore}
              <Link href={p('/politique-confidentialite')} className="du-link" target="_blank">
                {s.consentPolicy}
              </Link>
              {s.consentMid}
              <Link href={p('/cgu')} className="du-link" target="_blank">
                {s.consentCgu}
              </Link>
              {s.consentAfter}
            </span>
          </label>
          {error ? <p className="du-error" role="alert">{error}</p> : null}
          <button type="submit" className="du-btn du-btn-primary du-btn-block" disabled={busy}>
            {busy ? s.busy : s.signup}
          </button>
        </form>
      )}
      <p className="du-muted">{s.why}</p>
    </div>
  );
}
