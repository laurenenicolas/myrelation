'use client';
import { useState } from 'react';
import Link from 'next/link';
import styles from '../../../app/[locale]/programme/programme.module.css';
import { useLocale } from '../../i18n/LocaleProvider';
import { localePath, pick } from '../../../lib/i18n';
import { errorText, nameOr } from '../../../lib/duo/strings';
import { errorCode, type Backup } from '../../../lib/duo/types';
import { useDuo } from '../DuoProvider';
import { InstallSetting } from '../../pwa/InstallCard';

const STR = {
  fr: {
    title: 'Mon compte Duo',
    name: 'Mon prénom',
    nameHint: 'Celui que voit ton ou ta partenaire.',
    save: 'Enregistrer',
    saved: 'Enregistré.',
    email: 'E-mail',
    share: 'Partager mes scores du test',
    shareHint: 'Pour la section « Vos deux regards ». Désactivé, ton ou ta partenaire voit seulement ta série et tes niveaux.',
    backup: 'Sauvegarde de mes données',
    backupHint: (d: string | null) => (d ? `Dernière sauvegarde : ${d}. Faite chaque jour automatiquement.` : 'Pas encore de sauvegarde. Elle se fait chaque jour automatiquement quand tu es connecté·e.'),
    backupNow: 'Sauvegarder maintenant',
    restore: 'Restaurer sur cet appareil',
    restoreConfirm: (d: string) => `Remplacer les données de cet appareil par la sauvegarde du ${d} ? Le test et le programme actuels de cet appareil seront écrasés.`,
    noBackup: 'Aucune sauvegarde trouvée sur ton compte.',
    password: 'Mot de passe',
    passwordNew: 'Nouveau mot de passe (8 caractères minimum)',
    changePassword: 'Changer',
    passwordDone: 'Mot de passe modifié.',
    unlink: 'Me délier de mon duo',
    unlinkHint: (n: string) => `Vous ne verrez plus la météo, les réponses et les pensées l’un de l’autre. ${n} garde son compte et ses données.`,
    unlinkConfirm: (n: string) => `Te délier de ${n} ? Tes réponses et pensées partagées seront retirées du duo.`,
    unlinkBtn: 'Me délier',
    logout: 'Me déconnecter',
    logoutHint: 'Tes données restent sur cet appareil. Tu pourras te reconnecter.',
    deleteTitle: 'Supprimer mon compte',
    deleteHint: 'Supprime ton compte et tout ce qui y est rattaché sur nos serveurs (duo, météo, réponses, pensées, sauvegarde). Les données de cet appareil ne sont pas touchées.',
    deleteConfirm: 'Supprimer définitivement ton compte Duo ? Cette action est irréversible.',
    deleteConfirm2: 'Dernière confirmation : supprimer le compte et toutes ses données sur nos serveurs ?',
    deleteBtn: 'Supprimer mon compte',
    deleted: 'Compte supprimé.',
    busy: 'Un instant…',
    privacy: 'Détails dans la politique de confidentialité.',
    privacyLink: 'politique de confidentialité',
  },
  en: {
    title: 'My Duo account',
    name: 'My first name',
    nameHint: 'The one your partner sees.',
    save: 'Save',
    saved: 'Saved.',
    email: 'Email',
    share: 'Share my test scores',
    shareHint: 'For the “Your two perspectives” section. Off, your partner only sees your streak and levels.',
    backup: 'Backup of my data',
    backupHint: (d: string | null) => (d ? `Last backup: ${d}. Done automatically every day.` : 'No backup yet. It happens automatically every day while you are signed in.'),
    backupNow: 'Back up now',
    restore: 'Restore on this device',
    restoreConfirm: (d: string) => `Replace this device’s data with the backup from ${d}? The current test and program on this device will be overwritten.`,
    noBackup: 'No backup found on your account.',
    password: 'Password',
    passwordNew: 'New password (at least 8 characters)',
    changePassword: 'Change',
    passwordDone: 'Password changed.',
    unlink: 'Unlink from my duo',
    unlinkHint: (n: string) => `You will no longer see each other’s weather, answers and thoughts. ${n} keeps their account and data.`,
    unlinkConfirm: (n: string) => `Unlink from ${n}? Your shared answers and thoughts will be removed from the duo.`,
    unlinkBtn: 'Unlink',
    logout: 'Sign out',
    logoutHint: 'Your data stays on this device. You can sign back in anytime.',
    deleteTitle: 'Delete my account',
    deleteHint: 'Deletes your account and everything attached to it on our servers (duo, weather, answers, thoughts, backup). The data on this device is not touched.',
    deleteConfirm: 'Permanently delete your Duo account? This cannot be undone.',
    deleteConfirm2: 'Last confirmation: delete the account and all its data on our servers?',
    deleteBtn: 'Delete my account',
    deleted: 'Account deleted.',
    busy: 'One moment…',
    privacy: 'Details in the privacy policy.',
    privacyLink: 'privacy policy',
  },
};

export function SettingsCard() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const duo = useDuo();
  const [name, setName] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const partnerName = nameOr(duo.partner?.display_name, locale);
  const currentName = duo.me?.display_name ?? '';
  const shownName = name ?? currentName;

  const fmt = (iso: string) => new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

  async function run(key: string, fn: () => Promise<void>, ok?: string) {
    setBusy(key);
    setError(null);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg(ok);
    } catch (e) {
      setError(errorText(errorCode(e), locale));
    } finally {
      setBusy(null);
    }
  }

  async function restore() {
    await run('restore', async () => {
      const b: Backup | null = await duo.loadBackup();
      if (!b || (!b.programme && !b.quiz)) {
        setMsg(s.noBackup);
        return;
      }
      if (window.confirm(s.restoreConfirm(fmt(b.updated_at)))) duo.restoreBackup(b);
    });
  }

  async function unlink() {
    if (!window.confirm(s.unlinkConfirm(partnerName))) return;
    await run('unlink', () => duo.leave());
  }

  async function logout() {
    await run('logout', async () => {
      await duo.signOut();
      window.location.href = p('/programme');
    });
  }

  async function remove() {
    if (!window.confirm(s.deleteConfirm)) return;
    if (!window.confirm(s.deleteConfirm2)) return;
    await run('delete', async () => {
      await duo.deleteAccount();
      window.location.href = p('/programme');
    }, s.deleted);
  }

  return (
    <div className={styles.card}>
      <h3>{s.title}</h3>
      <div className="du-setting">
        <div className="du-setting-text" style={{ flex: 1 }}>
          <b>{s.name}</b>
          <span>{s.nameHint}</span>
          <form
            className="du-row"
            style={{ marginTop: 8 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (shownName.trim() && shownName.trim() !== currentName) void run('name', () => duo.setDisplayName(shownName), s.saved);
            }}
          >
            <input className="du-input" style={{ maxWidth: 220, minHeight: 42, padding: '8px 12px' }} value={shownName} onChange={(e) => setName(e.target.value)} maxLength={40} aria-label={s.name} />
            <button type="submit" className="du-btn du-btn-sm" disabled={busy !== null || !shownName.trim() || shownName.trim() === currentName}>
              {busy === 'name' ? s.busy : s.save}
            </button>
          </form>
        </div>
      </div>
      <div className="du-setting">
        <div className="du-setting-text">
          <b>{s.email}</b>
          <span>{duo.session?.user.email}</span>
        </div>
      </div>
      <div className="du-setting">
        <div className="du-setting-text">
          <b>{s.share}</b>
          <span>{s.shareHint}</span>
        </div>
        <button type="button" role="switch" aria-checked={duo.shareScores} aria-label={s.share} className="du-switch" onClick={() => duo.setShareScores(!duo.shareScores)} />
      </div>
      <div className="du-setting">
        <div className="du-setting-text" style={{ flex: 1 }}>
          <b>{s.backup}</b>
          <span>{s.backupHint(duo.lastBackupAt ? fmt(duo.lastBackupAt) : null)}</span>
          <div className="du-row" style={{ marginTop: 8 }}>
            <button type="button" className="du-btn du-btn-sm" disabled={busy !== null} onClick={() => run('backup', () => duo.backupNow(), s.saved)}>
              {busy === 'backup' ? s.busy : s.backupNow}
            </button>
            <button type="button" className="du-btn du-btn-sm" disabled={busy !== null} onClick={restore}>
              {busy === 'restore' ? s.busy : s.restore}
            </button>
          </div>
        </div>
      </div>
      <div className="du-setting">
        <div className="du-setting-text" style={{ flex: 1 }}>
          <b>{s.password}</b>
          <form
            className="du-row"
            style={{ marginTop: 8 }}
            onSubmit={(e) => {
              e.preventDefault();
              if (password.length >= 8 && duo.api) {
                const api = duo.api;
                void run('password', () => api.updatePassword(password).then(() => setPassword('')), s.passwordDone);
              }
            }}
          >
            <input className="du-input" type="password" autoComplete="new-password" style={{ maxWidth: 220, minHeight: 42, padding: '8px 12px' }} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={s.passwordNew} minLength={8} aria-label={s.passwordNew} />
            <button type="submit" className="du-btn du-btn-sm" disabled={busy !== null || password.length < 8}>
              {busy === 'password' ? s.busy : s.changePassword}
            </button>
          </form>
        </div>
      </div>
      {duo.status === 'linked' ? (
        <div className="du-setting">
          <div className="du-setting-text">
            <b>{s.unlink}</b>
            <span>{s.unlinkHint(partnerName)}</span>
          </div>
          <button type="button" className="du-btn du-btn-sm du-btn-danger" disabled={busy !== null} onClick={unlink}>
            {busy === 'unlink' ? s.busy : s.unlinkBtn}
          </button>
        </div>
      ) : null}
      <InstallSetting />
      <div className="du-setting">
        <div className="du-setting-text">
          <b>{s.logout}</b>
          <span>{s.logoutHint}</span>
        </div>
        <button type="button" className="du-btn du-btn-sm" disabled={busy !== null} onClick={logout}>
          {busy === 'logout' ? s.busy : s.logout}
        </button>
      </div>
      <div className="du-setting">
        <div className="du-setting-text">
          <b>{s.deleteTitle}</b>
          <span>{s.deleteHint}</span>
        </div>
        <button type="button" className="du-btn du-btn-sm du-btn-danger" disabled={busy !== null} onClick={remove}>
          {busy === 'delete' ? s.busy : s.deleteBtn}
        </button>
      </div>
      {msg ? <p className="du-ok" style={{ marginTop: 12 }}>{msg}</p> : null}
      {error ? <p className="du-error" role="alert" style={{ marginTop: 12 }}>{error}</p> : null}
      <p className="du-muted">
        <Link href={p('/politique-confidentialite')} className="du-link">
          {s.privacyLink}
        </Link>
      </p>
    </div>
  );
}
