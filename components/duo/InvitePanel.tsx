'use client';
import { useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { localePath, pick } from '../../lib/i18n';
import { errorText, siteOrigin } from '../../lib/duo/strings';
import { trackDuo } from '../../lib/duo/track';
import { errorCode } from '../../lib/duo/types';
import { useDuo } from './DuoProvider';
import { QrCode } from './QrCode';

const STR = {
  fr: {
    title: 'Invite ton ou ta partenaire',
    sub: 'Un code, un lien ou un QR code : il ou elle crée son compte et vous êtes reliés.',
    generate: 'Générer mon code',
    regenerate: 'Nouveau code',
    busy: 'Un instant…',
    validUntil: (d: string) => `Valable jusqu’au ${d}`,
    share: 'Envoyer le lien',
    copy: 'Copier le lien',
    copied: 'Lien copié !',
    shareText: (code: string) => `Rejoins-moi sur MyLoveLab en Mode Duo. Mon code : ${code}`,
    shareTitle: 'MyLoveLab · Mode Duo',
    qrLabel: 'QR code du lien d’invitation',
    scan: 'Ou fais scanner ce QR code',
    waiting: 'Dès que ton ou ta partenaire aura entré le code, cette page se mettra à jour toute seule.',
  },
  en: {
    title: 'Invite your partner',
    sub: 'A code, a link or a QR code: they create their account and you are linked.',
    generate: 'Generate my code',
    regenerate: 'New code',
    busy: 'One moment…',
    validUntil: (d: string) => `Valid until ${d}`,
    share: 'Send the link',
    copy: 'Copy the link',
    copied: 'Link copied!',
    shareText: (code: string) => `Join me on MyLoveLab in Duo mode. My code: ${code}`,
    shareTitle: 'MyLoveLab · Duo mode',
    qrLabel: 'QR code of the invitation link',
    scan: 'Or let them scan this QR code',
    waiting: 'As soon as your partner enters the code, this page will update on its own.',
  },
};

export function InvitePanel() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const duo = useDuo();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const invite = duo.couple?.invite ?? null;

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      await duo.createInvite();
    } catch (e) {
      setError(errorText(errorCode(e), locale));
    } finally {
      setBusy(false);
    }
  }

  const link = invite ? `${siteOrigin()}${localePath(locale, `/duo/rejoindre?code=${invite.code}`)}` : '';

  async function share() {
    if (!invite) return;
    const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> };
    if (typeof nav.share === 'function') {
      try {
        await nav.share({ title: s.shareTitle, text: s.shareText(invite.code), url: link });
        trackDuo('duo_invite_shared', { how: 'share' });
        return;
      } catch {
        /* annulé : on passe par la copie */
      }
    }
    await copy();
  }

  async function copy() {
    if (!invite) return;
    try {
      await navigator.clipboard.writeText(`${s.shareText(invite.code)}\n${link}`);
      setCopied(true);
      trackDuo('duo_invite_shared', { how: 'copy' });
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt(s.copy, link);
    }
  }

  const expiry = invite
    ? new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(invite.expires_at))
    : '';

  return (
    <div className="du-card">
      <h2>{s.title}</h2>
      <p className="du-sub">{s.sub}</p>
      {invite ? (
        <>
          <div className="du-code-box">
            <span className="du-code" data-testid="duo-code">
              {invite.code}
            </span>
            <span className="du-code-exp">{s.validUntil(expiry)}</span>
          </div>
          <div className="du-share-row">
            <button type="button" className="du-btn du-btn-primary" onClick={share}>
              {s.share}
            </button>
            <button type="button" className="du-btn" onClick={copy}>
              {copied ? s.copied : s.copy}
            </button>
          </div>
          <div className="du-qr-wrap">
            <QrCode text={link} label={s.qrLabel} size={168} />
            <span className="du-muted" style={{ margin: 0 }}>
              {s.scan}
            </span>
          </div>
          <p className="du-muted">{s.waiting}</p>
          <div className="du-row" style={{ marginTop: 10 }}>
            <button type="button" className="du-btn du-btn-sm" onClick={generate} disabled={busy}>
              {busy ? s.busy : s.regenerate}
            </button>
          </div>
        </>
      ) : (
        <button type="button" className="du-btn du-btn-primary du-btn-block" onClick={generate} disabled={busy}>
          {busy ? s.busy : s.generate}
        </button>
      )}
      {error ? (
        <p className="du-error" role="alert" style={{ marginTop: 12 }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
