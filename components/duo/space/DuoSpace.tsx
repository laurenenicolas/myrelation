'use client';
import Link from 'next/link';
import { useProgrammeStore } from '../../../app/[locale]/programme/lib/store';
import styles from '../../../app/[locale]/programme/programme.module.css';
import { useLocale } from '../../i18n/LocaleProvider';
import { localePath, pick } from '../../../lib/i18n';
import { errorText, initialOf, nameOr } from '../../../lib/duo/strings';
import { useDuo } from '../DuoProvider';
import { InvitePanel } from '../InvitePanel';
import { JoinCard } from '../JoinCard';
import { ShareList } from './ShareList';
import { MoodCard } from './MoodCard';
import { DailyQuestionCard } from './DailyQuestionCard';
import { NudgesCard } from './NudgesCard';
import { ProgressCard } from './ProgressCard';
import { DatesCard } from './DatesCard';
import { SettingsCard } from './SettingsCard';
import { RemindersCard } from './RemindersCard';
import { DevPanel } from './DevPanel';
import { RestoreBanner } from './RestoreBanner';

const STR = {
  fr: {
    title: 'Mode Duo',
    anonLead: 'Deux comptes, un seul couple. Relie ton programme à celui de ton ou ta partenaire : météo du jour, question du jour, pensées, progression et dates, partagés entre vous deux seulement.',
    create: 'Créer mon compte',
    login: 'J’ai déjà un compte',
    code: 'J’ai reçu un code',
    more: 'En savoir plus sur le Mode Duo',
    offTitle: 'Le Mode Duo arrive',
    offText: 'La liaison de deux comptes n’est pas encore activée sur ce site. Tout le reste du programme fonctionne normalement.',
    soloTitle: 'Ton espace Duo',
    soloLead: 'Encore une étape : relie ton compte à celui de ton ou ta partenaire.',
    haveCode: 'J’ai reçu un code',
    shareTitle: 'Ce qui se passe une fois reliés',
    linkedSince: (d: string) => `Reliés depuis le ${d}`,
    linkedToday: 'Reliés aujourd’hui',
    you: 'Toi',
    and: 'et',
    loading: 'Chargement de ton espace…',
    errorNet: 'Connexion difficile : les données affichées peuvent dater de quelques minutes.',
  },
  en: {
    title: 'Duo mode',
    anonLead: 'Two accounts, one couple. Link your program to your partner’s: daily weather, question of the day, thoughts, progress and dates, shared between the two of you only.',
    create: 'Create my account',
    login: 'I already have an account',
    code: 'I received a code',
    more: 'Learn more about Duo mode',
    offTitle: 'Duo mode is coming',
    offText: 'Linking two accounts is not enabled on this site yet. Everything else in the program works as usual.',
    soloTitle: 'Your Duo space',
    soloLead: 'One more step: link your account to your partner’s.',
    haveCode: 'I received a code',
    shareTitle: 'What happens once you are linked',
    linkedSince: (d: string) => `Linked since ${d}`,
    linkedToday: 'Linked today',
    you: 'You',
    and: 'and',
    loading: 'Loading your space…',
    errorNet: 'Weak connection: the data shown may be a few minutes old.',
  },
};

export function DuoSpace() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const duo = useDuo();
  const profile = useProgrammeStore((st) => st.profile);
  const myName = (duo.me?.display_name || (profile.firstName !== 'toi' ? profile.firstName : '') || s.you).trim();
  const partnerName = nameOr(duo.partner?.display_name, locale);

  if (duo.status === 'loading') {
    return (
      <div className={styles.view}>
        <p className="du-muted">{s.loading}</p>
      </div>
    );
  }

  if (duo.status === 'off') {
    return (
      <div className={styles.view}>
        <div className="du-wrap">
          <div className="du-card">
            <h2>{s.offTitle}</h2>
            <p className="du-sub">{s.offText}</p>
            <Link href={p('/duo')} className="du-btn">
              {s.more}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (duo.status === 'anon') {
    const next = encodeURIComponent(p('/programme/duo'));
    return (
      <div className={styles.view}>
        <div className="du-wrap">
          <div className="du-card">
            <span className="du-pill">{s.title}</span>
            <h2 style={{ marginTop: 10, fontSize: 26 }}>{locale === 'en' ? 'Two accounts, one couple' : 'Deux comptes, un seul couple'}</h2>
            <p className="du-sub">{s.anonLead}</p>
            <div className="du-row" style={{ marginBottom: 18 }}>
              <Link href={p(`/compte?mode=signup&next=${next}`)} className="du-btn du-btn-primary">
                {s.create}
              </Link>
              <Link href={p(`/compte?next=${next}`)} className="du-btn">
                {s.login}
              </Link>
              <Link href={p('/duo/rejoindre')} className="du-btn">
                {s.code}
              </Link>
            </div>
            <ShareList />
            <p className="du-muted">
              <Link href={p('/duo')} className="du-link">
                {s.more}
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (duo.status === 'solo') {
    return (
      <div className={styles.view}>
        <div className="du-head">
          <div className="du-avatars">
            <span className="du-avatar">{initialOf(myName)}</span>
            <span className="du-avatar" style={{ background: '#F3ECE4', color: '#9A9088' }}>
              ?
            </span>
          </div>
          <div>
            <h1>{s.soloTitle}</h1>
            <p>{s.soloLead}</p>
          </div>
        </div>
        <RestoreBanner />
        <div className="du-space-grid">
          <div className="du-space-col">
            <InvitePanel />
            <div className="du-card">
              <h2>{s.haveCode}</h2>
              <JoinCard compact />
            </div>
          </div>
          <div className="du-space-col">
            <div className="du-card">
              <h2>{s.shareTitle}</h2>
              <ShareList />
            </div>
            <RemindersCard />
            <SettingsCard />
          </div>
        </div>
        <DevPanel />
      </div>
    );
  }

  const joined = duo.partner?.joined_at ? new Date(duo.partner.joined_at) : null;
  const sinceLabel = joined
    ? new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long' }).format(joined)
    : '';
  const isToday = joined ? Date.now() - joined.getTime() < 86_400_000 : false;

  return (
    <div className={styles.view}>
      <div className="du-head">
        <div className="du-avatars">
          <span className="du-avatar">{profile.photo ? <img src={profile.photo} alt="" /> : initialOf(myName)}</span>
          <span className="du-avatar">{initialOf(partnerName)}</span>
        </div>
        <div>
          <h1>
            {myName} {s.and} {partnerName}
          </h1>
          <p>{isToday ? s.linkedToday : s.linkedSince(sinceLabel)}</p>
        </div>
        <span className="du-pill du-pill-ok du-right">{s.title}</span>
      </div>
      {duo.error && duo.error !== 'not_authenticated' ? (
        <p className="du-error" style={{ marginBottom: 14 }}>
          {duo.error === 'network' ? s.errorNet : errorText(duo.error, locale)}
        </p>
      ) : null}
      <RestoreBanner />
      <div className="du-space-grid">
        <div className="du-space-col">
          <MoodCard />
          <DailyQuestionCard />
          <NudgesCard />
        </div>
        <div className="du-space-col">
          <ProgressCard />
          <DatesCard />
          <RemindersCard />
          <SettingsCard />
        </div>
      </div>
      <DevPanel />
    </div>
  );
}
