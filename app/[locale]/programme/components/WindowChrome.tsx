'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useProgrammeStore } from '../lib/store';
import { useQuizStore } from '../../test/lib/store';
import { upcoming, startOfDay } from '../lib/dates';
import styles from '../programme.module.css';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import { localePath, pick, stripLocale } from '../../../../lib/i18n';
import { DuoProvider, useDuo } from '../../../../components/duo/DuoProvider';

const STR = {
  fr: {
    homeAria: "Retour à l'accueil MyLoveLab",
    home: 'Accueil',
    program: 'Programme',
    learnings: 'Mes apprentissages',
    calendar: 'Calendrier',
    calendarSoon: 'Une date importante arrive dans la semaine',
    notes: 'Carnet',
    duo: 'Duo',
    duoNew: 'Du nouveau de ton ou ta partenaire',
    results: 'Mes résultats',
    profile: 'Mon profil',
  },
  en: {
    homeAria: 'MyLoveLab, back to home',
    home: 'Home',
    program: 'Program',
    learnings: 'My learnings',
    calendar: 'Calendar',
    calendarSoon: 'An important date is coming up this week',
    notes: 'Notebook',
    duo: 'Duo',
    duoNew: 'Something new from your partner',
    results: 'My results',
    profile: 'My profile',
  },
};

/**
 * En-tête du programme. Plus de "fenêtre de navigateur" : on est dans le même
 * environnement que la landing et le quiz, on partage le fond #FFF8F0 et la
 * typo Roboto. Le brand renvoie à la landing pour pouvoir revenir en arrière.
 *
 * Enveloppe aussi la page dans le DuoProvider (Mode Duo) : session, données
 * partagées et synchronisation douce avec le store local.
 */
export function WindowChrome({ children }: { children: React.ReactNode }) {
  return (
    <DuoProvider>
      <Chrome>{children}</Chrome>
    </DuoProvider>
  );
}

function Chrome({ children }: { children: React.ReactNode }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  // usePathname() renvoie l'URL publique (avec /en en anglais) : on retire le préfixe de langue.
  const pathname = stripLocale(usePathname()).path;
  const profile = useProgrammeStore((st) => st.profile);
  const initial = (profile.firstName || 'L').charAt(0).toUpperCase();
  const duo = useDuo();

  // « Mes résultats » renvoie vers /test, qui n'affiche les résultats que si le
  // store du test est en phase 'results' : on ne montre le lien que dans ce cas
  // (lecture après hydratation, pour rester aligné avec le rendu serveur).
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const quizPhase = useQuizStore((st) => st.phase);
  const hasResults = hydrated && quizPhase === 'results';

  // Pastille sur « Calendrier » quand une date importante tombe dans les 7 jours.
  const dates = useProgrammeStore((st) => st.dates);
  const holidaysOn = useProgrammeStore((st) => st.holidaysOn);
  const hasSoon = hydrated && upcoming([...dates, ...duo.partnerDates], holidaysOn, locale, startOfDay(new Date()), 7).length > 0;

  function active(p: string): string {
    if (p === '/programme' && pathname === '/programme') return styles.on;
    if (p !== '/programme' && pathname.startsWith(p)) return styles.on;
    return '';
  }

  return (
    <div className={styles.programmeRoot} data-clarity-mask="true">
      <header className={styles.appHeader}>
        <div className={styles.appHeaderInner}>
          <a
            href={localePath(locale, '/')}
            className={styles.brandLink}
            aria-label={s.homeAria}
            style={{ display: 'inline-flex', alignItems: 'center' }}
          >
            {/*
              On utilise le logo cœur seul (carré, compact) plutôt que le
              logo-full (cœur + mot mylovelab) qui prenait trop de largeur
              sur mobile et coupait les onglets de nav.
              eslint-disable-next-line @next/next/no-img-element
            */}
            <img
              src="/logo.png"
              alt="MyLoveLab"
              width={38}
              height={38}
              style={{
                display: 'block',
                objectFit: 'contain',
                height: 38,
                width: 38,
              }}
            />
          </a>
          <nav className={styles.appNav}>
            <Link href={localePath(locale, '/programme')} className={active('/programme')}>
              {s.home}
            </Link>
            <Link
              href={localePath(locale, '/programme/parcours')}
              className={active('/programme/parcours')}
            >
              {s.program}
            </Link>
            <Link
              href={localePath(locale, '/programme/apprentissages')}
              className={active('/programme/apprentissages')}
            >
              {s.learnings}
            </Link>
            <Link
              href={localePath(locale, '/programme/calendrier')}
              className={active('/programme/calendrier')}
              title={hasSoon ? s.calendarSoon : undefined}
            >
              {s.calendar}
              {hasSoon ? <span className={styles.navDot} aria-label={s.calendarSoon} /> : null}
            </Link>
            <Link href={localePath(locale, '/programme/carnet')} className={active('/programme/carnet')}>
              {s.notes}
            </Link>
            {duo.status !== 'off' ? (
              <Link
                href={localePath(locale, '/programme/duo')}
                className={active('/programme/duo')}
                title={duo.attention ? s.duoNew : undefined}
                data-testid="nav-duo"
              >
                {s.duo}
                {duo.attention ? <span className={styles.navDot} aria-label={s.duoNew} /> : null}
              </Link>
            ) : null}
            {hasResults && (
              <Link href={localePath(locale, '/test')} className={styles.testLink}>
                {s.results}
              </Link>
            )}
          </nav>
          <Link
            href={localePath(locale, '/programme/profil')}
            className={styles.av}
            aria-label={s.profile}
            title={s.profile}
          >
            {profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.photo} alt="" className={styles.avImg} />
            ) : (
              initial
            )}
          </Link>
        </div>
      </header>
      <div className={styles.app}>{children}</div>
    </div>
  );
}
