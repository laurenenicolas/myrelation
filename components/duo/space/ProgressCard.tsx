'use client';
import Link from 'next/link';
import { useProgrammeStore, effectiveStreak } from '../../../app/[locale]/programme/lib/store';
import { getDimensionsMeta } from '../../../app/[locale]/programme/data/dimensions';
import type { DimensionKey } from '../../../app/[locale]/programme/lib/types';
import styles from '../../../app/[locale]/programme/programme.module.css';
import { useLocale } from '../../i18n/LocaleProvider';
import { localePath, pick } from '../../../lib/i18n';
import { nameOr, todayIso } from '../../../lib/duo/strings';
import { useDuo } from '../DuoProvider';

const STR = {
  fr: {
    title: 'Votre progression',
    sub: 'Chacun avance à son rythme. Ici, un coup d’œil sur vos deux chemins.',
    streak: 'série',
    days: (n: number) => (n > 1 ? 'jours' : 'jour'),
    sessions: 'sessions',
    last: 'dernière session',
    today: 'aujourd’hui',
    yesterday: 'hier',
    never: 'pas encore',
    ago: (n: number) => `il y a ${n} j`,
    both: 'Vous avez tous les deux fait votre session aujourd’hui.',
    partnerNoProg: (n: string) => `${n} n’a pas encore commencé le programme.`,
    compareTitle: 'Vos deux regards',
    compareSub: 'Vos scores au test, dimension par dimension. Ce ne sont pas des notes : chacun décrit la relation telle qu’il ou elle la vit. Les écarts sont des sujets, pas des reproches.',
    me: 'toi',
    same: 'même regard',
    near: 'un peu différent',
    far: 'à discuter',
    noMine: 'Fais le test pour comparer vos regards.',
    noPartner: (n: string) => `${n} n’a pas encore fait le test, ou garde ses scores pour lui ou elle.`,
    takeTest: 'Faire le test',
    attach: 'Attachement',
    attachStyle: { secure: 'sécure', anxious: 'anxieux', avoidant: 'évitant', disorganized: 'désorganisé' } as Record<string, string>,
  },
  en: {
    title: 'Your progress',
    sub: 'Each of you moves at your own pace. Here, a glance at both paths.',
    streak: 'streak',
    days: (n: number) => (n === 1 ? 'day' : 'days'),
    sessions: 'sessions',
    last: 'last session',
    today: 'today',
    yesterday: 'yesterday',
    never: 'not yet',
    ago: (n: number) => `${n} d ago`,
    both: 'You both did your session today.',
    partnerNoProg: (n: string) => `${n} hasn’t started the program yet.`,
    compareTitle: 'Your two perspectives',
    compareSub: 'Your test scores, dimension by dimension. These are not grades: each of you describes the relationship as you live it. Gaps are topics, not blame.',
    me: 'you',
    same: 'same view',
    near: 'a bit different',
    far: 'worth discussing',
    noMine: 'Take the test to compare your perspectives.',
    noPartner: (n: string) => `${n} hasn’t taken the test yet, or keeps their scores private.`,
    takeTest: 'Take the test',
    attach: 'Attachment',
    attachStyle: { secure: 'secure', anxious: 'anxious', avoidant: 'avoidant', disorganized: 'disorganized' } as Record<string, string>,
  },
};

/** Clé du test → dimension du programme (même table que l'accueil). */
const QUIZ_TO_PROGRAM: Record<string, DimensionKey> = {
  communication: 'communication',
  affection_appreciation: 'langages_amour',
  conflits_reparation: 'gestion_conflits',
  intimite: 'intimite_desir',
  confiance_attachement: 'attachement_securite',
  engagement_projet: 'projet_commun',
  soutien_coregulation: 'confiance',
};

function daysSince(iso: string | undefined, today: string): number | null {
  if (!iso) return null;
  const a = new Date(iso + 'T00:00:00Z').getTime();
  const b = new Date(today + 'T00:00:00Z').getTime();
  return Math.round((b - a) / 86400000);
}

export function ProgressCard() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const duo = useDuo();
  const streakDays = useProgrammeStore((st) => st.streakDays);
  const lastSessionDate = useProgrammeStore((st) => st.lastSessionDate);
  const progress = useProgrammeStore((st) => st.progress);
  const quizResults = useProgrammeStore((st) => st.quizResults);
  const today = todayIso();
  const partnerName = nameOr(duo.partner?.display_name, locale);
  const pp = duo.today?.partner_progress?.data ?? null;

  const mySessions = Object.values(progress).reduce((n, d) => n + d.sessionsDone.length, 0);
  const myStreak = effectiveStreak(streakDays, lastSessionDate);
  const partnerStreak = pp ? effectiveStreak(pp.streak, pp.lastSessionDate) : 0;

  const lastLabel = (iso: string | undefined) => {
    const d = daysSince(iso, today);
    if (d === null) return s.never;
    if (d <= 0) return s.today;
    if (d === 1) return s.yesterday;
    return s.ago(d);
  };

  const bothToday = lastSessionDate === today && pp?.lastSessionDate === today;
  const dims = getDimensionsMeta(locale);
  const myScores = quizResults?.dimensionScores ?? null;
  const theirScores = pp?.quiz?.scores ?? null;

  const verdict = (diff: number) => {
    if (diff <= 10) return { cls: 'du-v-same', text: s.same };
    if (diff <= 25) return { cls: 'du-v-near', text: s.near };
    return { cls: 'du-v-far', text: s.far };
  };

  const person = (name: string, streak: number, sessions: number | null, last: string | undefined) => (
    <div className="du-person">
      <p className="du-person-name">{name}</p>
      <div className="du-stats">
        <div className="du-stat">
          <b>{streak}</b>
          <span>
            {s.streak} · {s.days(streak)}
          </span>
        </div>
        <div className="du-stat">
          <b>{sessions ?? '–'}</b>
          <span>{s.sessions}</span>
        </div>
        <div className="du-stat">
          <b style={{ fontSize: 14, lineHeight: '26px' }}>{lastLabel(last)}</b>
          <span>{s.last}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.card}>
      <h3>{s.title}</h3>
      <div className={styles.hSub}>{s.sub}</div>
      <div className="du-two">
        {person(s.me.charAt(0).toUpperCase() + s.me.slice(1), myStreak, mySessions, lastSessionDate)}
        {pp ? person(partnerName, partnerStreak, pp.sessionsDone, pp.lastSessionDate) : (
          <div className="du-person">
            <p className="du-person-name">{partnerName}</p>
            <p className="du-muted" style={{ margin: 0 }}>
              {s.partnerNoProg(partnerName)}
            </p>
          </div>
        )}
      </div>
      {bothToday ? <p className="du-ok" style={{ marginTop: 12 }}>🎉 {s.both}</p> : null}

      <h3 style={{ marginTop: 20 }}>{s.compareTitle}</h3>
      <div className={styles.hSub}>{s.compareSub}</div>
      {!myScores ? (
        <div className="du-row">
          <p className="du-muted" style={{ margin: 0 }}>
            {s.noMine}
          </p>
          <Link href={p('/test')} className="du-btn du-btn-sm du-btn-primary">
            {s.takeTest}
          </Link>
        </div>
      ) : !theirScores ? (
        <p className="du-muted" style={{ margin: 0 }}>
          {s.noPartner(partnerName)}
        </p>
      ) : (
        <>
          <ul className="du-compare">
            {Object.entries(QUIZ_TO_PROGRAM).map(([quizKey, dimKey]) => {
              const meta = dims.find((d) => d.key === dimKey);
              const a = Math.round(myScores[quizKey] ?? 0);
              const b = Math.round(theirScores[quizKey] ?? 0);
              const v = verdict(Math.abs(a - b));
              return (
                <li key={quizKey}>
                  <span className="dot" style={{ background: meta?.color ?? '#ccc' }} />
                  <span className="name">{meta?.label ?? dimKey}</span>
                  <span className={`verdict ${v.cls}`}>{v.text}</span>
                  <div className="bars">
                    <div className="du-bar du-bar-me">
                      <span>{s.me}</span>
                      <i>
                        <b style={{ width: `${a}%` }} />
                      </i>
                      <span>{a}</span>
                    </div>
                    <div className="du-bar du-bar-partner">
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{partnerName}</span>
                      <i>
                        <b style={{ width: `${b}%` }} />
                      </i>
                      <span>{b}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {quizResults?.attachment && pp?.quiz?.attachment ? (
            <p className="du-muted">
              {s.attach} : {s.me} <b>{s.attachStyle[quizResults.attachment.style] ?? quizResults.attachment.style}</b> · {partnerName}{' '}
              <b>{s.attachStyle[pp.quiz.attachment] ?? pp.quiz.attachment}</b>
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
