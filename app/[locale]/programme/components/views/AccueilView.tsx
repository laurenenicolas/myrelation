'use client';
import { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProgrammeStore, effectiveStreak } from '../../lib/store';
import { getMeteo } from '../../lib/meteo';
import { getDimensionsMeta } from '../../data/dimensions';
import { getProgram, nextSessionFor } from '../../lib/program';
import type { DimensionKey } from '../../lib/types';
import { genderize, capitalizeFirst } from '../../lib/accord';
import { upcoming, startOfDay, daysBetween, countdownLabel, formatLongDate } from '../../lib/dates';
import { sortNotes, categoryMeta } from '../../lib/notes';
import { localePath, pick } from '../../../../../lib/i18n';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { useDuo } from '../../../../../components/duo/DuoProvider';
import { backendMode } from '../../../../../lib/duo/config';
import { nameOr } from '../../../../../lib/duo/strings';
import { WeatherIcon } from '../WeatherIcon';
import styles from '../../programme.module.css';

const FR_DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const FR_MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];
const EN_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const STR = {
  fr: {
    pillExcellent: 'excellent',
    pillSolid: 'solide',
    pillToStrengthen: 'à renforcer',
    pillFragile: 'fragile',
    modJeuxTitle: 'Jeux à deux',
    modJeuxDesc: 'Sur un seul téléphone, dans la même pièce',
    modMasterTitle: 'Masterclass',
    modMasterDesc: 'Des thérapeutes, en vidéo',
    modPodcastsTitle: 'Podcasts',
    modPodcastsDesc: 'À écouter en voiture',
    modCoupleTitle: 'Mode Duo',
    modCoupleDesc: 'Vos deux comptes reliés, chacun sur son téléphone',
    modCalTitle: 'Notre calendrier',
    modCalDesc: 'Anniversaires, fêtes, rappels',
    open: 'Ouvrir',
    duoMeteoPartner: (n: string, label: string) => `${n} se sent ${label} aujourd’hui.`,
    duoMeteoNone: (n: string) => `${n} n’a pas encore donné sa météo aujourd’hui.`,
    duoMeteoSolo: 'Relie ton compte à celui de ton ou ta partenaire pour voir sa météo ici.',
    duoOpen: 'Ouvrir le Duo',
    upcomingTitle: 'À venir',
    upcomingSub: 'Les dates qui comptent, dans les 60 prochains jours.',
    upcomingEmpty: 'Rien de prévu bientôt. Ajoute vos dates dans le calendrier.',
    seeCalendar: 'Voir le calendrier',
    notesTitle: 'Carnet',
    notesSub: 'Tes idées cadeaux, sorties, envies, pense-bêtes liés à une date.',
    notesEmpty: 'Rien de noté pour l’instant. Une idée de cadeau, un resto à tester ? Note-le dans le carnet.',
    notesCount: (n: number) => (n === 1 ? '1 note en cours' : `${n} notes en cours`),
    seeNotes: 'Ouvrir le carnet',
    today: (d: Date) => `${FR_DAYS[d.getDay()]} ${d.getDate()} ${FR_MONTHS[d.getMonth()]}`,
    durNone: 'pas encore renseigné',
    durMonths: (_n: number) => 'mois',
    durYears: (years: number) => (years > 1 ? 'ans' : 'an'),
    durYearsMonths: (years: number, rest: number) =>
      years > 1 ? `ans · ${rest} mois` : `an · ${rest} mois`,
    hello: 'Bonjour',
    weakestZone: 'ta zone la plus fragile',
    nextDimension: 'ta prochaine dimension',
    allDone: 'Tu as terminé les 7 dimensions',
    allDoneSub: "Bravo. Tu peux rejouer n'importe quelle session depuis ton programme.",
    seeProgram: 'Voir mon programme',
    startQuiz: 'Lancer le quiz',
    startSession: 'Commencer la session',
    heroCap:
      "Chaque jour, la session t'emmène là où tu es le plus fragile. Quand tu valides un niveau, elle peut basculer sur une autre dimension.",
    your7: 'Tes 7 dimensions',
    your7Sub:
      "Scores établis à partir de ton test. Le bouton rose marque la dimension à jouer aujourd'hui ; les autres restent jouables si tu préfères.",
    ariaLaunchNext: (label: string) => `Lancer la prochaine session de ${label}`,
    ariaSoon: (label: string) => `${label}, bientôt disponible`,
    levelScore: (level: number, score: number) => `niveau ${level} sur 10 · score ${score}/100`,
    scoreLevel: (level: number, score: number) => `score ${score}/100 · niveau ${level} sur 10`,
    streakLabel: 'série',
    days: (n: number) => (n > 1 ? 'jours' : 'jour'),
    togetherSince: 'en couple depuis',
    top3: 'Tes 3 dimensions à renforcer',
    top3Sub: 'Là où tes scores sont les plus bas.',
    view: 'voir',
    myLearnings: 'Mes apprentissages',
    memosSub: "Tes mémos s'accumulent ici, niveau après niveau.",
    noMemo: 'Pas encore de mémo. Termine ta première session pour en gagner un.',
    oneMemo: '1 mémo collecté',
    manyMemos: (n: number) => `${n} mémos collectés`,
    seeMemos: 'Voir mes mémos',
    otherModules: 'Les autres modules',
    otherModulesSub: 'Déjà là ou bientôt disponibles dans MyLoveLab.',
    listen: 'Écouter',
    comingSoon: 'Bientôt disponible',
    soon: 'Bientôt',
    beta: 'Bêta',
    goFurther: "Envie d'aller plus loin ?",
    betaText:
      'MyLoveLab est en bêta : les 7 dimensions et les 70 niveaux sont disponibles gratuitement, et on continue de les améliorer. Inscris-toi pour être prévenu·e des nouveautés, et si tu as quelques minutes, ton avis nous aide énormément.',
    joinBeta: "S'inscrire à la bêta",
    giveFeedback: 'Donner mon avis',
  },
  en: {
    pillExcellent: 'excellent',
    pillSolid: 'solid',
    pillToStrengthen: 'to strengthen',
    pillFragile: 'fragile',
    modJeuxTitle: 'Games for two',
    modJeuxDesc: 'On a single phone, in the same room',
    modMasterTitle: 'Masterclass',
    modMasterDesc: 'Therapists, on video',
    modPodcastsTitle: 'Podcasts',
    modPodcastsDesc: 'To listen to in the car',
    modCoupleTitle: 'Duo mode',
    modCoupleDesc: 'Your two accounts linked, each on your own phone',
    modCalTitle: 'Our calendar',
    modCalDesc: 'Anniversaries, holidays, reminders',
    open: 'Open',
    duoMeteoPartner: (n: string, label: string) => `${n} feels ${label} today.`,
    duoMeteoNone: (n: string) => `${n} hasn’t shared their weather today yet.`,
    duoMeteoSolo: 'Link your account to your partner’s to see their weather here.',
    duoOpen: 'Open the Duo',
    upcomingTitle: 'Coming up',
    upcomingSub: 'The dates that matter, in the next 60 days.',
    upcomingEmpty: 'Nothing coming up. Add your dates in the calendar.',
    seeCalendar: 'See the calendar',
    notesTitle: 'Notebook',
    notesSub: 'Your gift ideas, outings, wishes, reminders tied to a date.',
    notesEmpty: 'Nothing noted yet. A gift idea, a restaurant to try? Write it in the notebook.',
    notesCount: (n: number) => (n === 1 ? '1 note in progress' : `${n} notes in progress`),
    seeNotes: 'Open the notebook',
    today: (d: Date) => `${EN_DAYS[d.getDay()]}, ${EN_MONTHS[d.getMonth()]} ${d.getDate()}`,
    durNone: 'not filled in yet',
    durMonths: (n: number) => (n === 1 ? 'month' : 'months'),
    durYears: (years: number) => (years > 1 ? 'years' : 'year'),
    durYearsMonths: (years: number, rest: number) =>
      `${years > 1 ? 'years' : 'year'} · ${rest} ${rest === 1 ? 'month' : 'months'}`,
    hello: 'Hello',
    weakestZone: 'your weakest area',
    nextDimension: 'your next dimension',
    allDone: 'You finished all 7 dimensions',
    allDoneSub: 'Well done. You can replay any session from your program.',
    seeProgram: 'See my program',
    startQuiz: 'Start the quiz',
    startSession: 'Start the session',
    heroCap:
      "Every day, the session takes you to where you're most fragile. When you pass a level, it may switch to another dimension.",
    your7: 'Your 7 dimensions',
    your7Sub:
      'Scores based on your test. The pink button marks the dimension to play today. The others stay playable if you prefer.',
    ariaLaunchNext: (label: string) => `Start the next session of ${label}`,
    ariaSoon: (label: string) => `${label}, coming soon`,
    levelScore: (level: number, score: number) => `level ${level} of 10 · score ${score}/100`,
    scoreLevel: (level: number, score: number) => `score ${score}/100 · level ${level} of 10`,
    streakLabel: 'streak',
    days: (n: number) => (n === 1 ? 'day' : 'days'),
    togetherSince: 'together for',
    top3: 'Your 3 dimensions to strengthen',
    top3Sub: 'Where your scores are lowest.',
    view: 'view',
    myLearnings: 'My learnings',
    memosSub: 'Your memos pile up here, level after level.',
    noMemo: 'No memos yet. Finish your first session to earn one.',
    oneMemo: '1 memo collected',
    manyMemos: (n: number) => `${n} memos collected`,
    seeMemos: 'See my memos',
    otherModules: 'More modules',
    otherModulesSub: 'Already here or coming soon to MyLoveLab.',
    listen: 'Listen',
    comingSoon: 'Coming soon',
    soon: 'Soon',
    beta: 'Beta',
    goFurther: 'Want to go further?',
    betaText:
      "MyLoveLab is in beta: all 7 dimensions and 70 levels are free to use, and we keep improving them. Sign up to hear about what's new, and if you have a few minutes, your feedback helps us enormously.",
    joinBeta: 'Join the beta',
    giveFeedback: 'Give my feedback',
  },
};

/**
 * Pills de niveau sémantiques : rouge pastel → vert pastel,
 * indépendantes des couleurs de dimension. Plus le score est faible,
 * plus c'est rouge ; plus il est élevé, plus c'est vert.
 */
function getLevelPill(
  score: number,
  labels: { excellent: string; solid: string; toStrengthen: string; fragile: string },
): { label: string; bg: string; color: string } {
  if (score >= 71) return { label: labels.excellent, bg: '#C2E0BD', color: '#386B33' };
  if (score >= 51) return { label: labels.solid, bg: '#DCE9C8', color: '#5F7A30' };
  if (score >= 31) return { label: labels.toStrengthen, bg: '#FCE0CB', color: '#A85C2B' };
  return { label: labels.fragile, bg: '#F8D7D7', color: '#9C3F3F' };
}

/**
 * Les autres modules de MyLoveLab. Ceux qui ont un `href` sont déjà en
 * ligne (lien réel) ; les autres s'affichent en "locked" avec un cadenas.
 */
type ModuleItem = {
  key: 'calendrier' | 'jeux' | 'masterclass' | 'podcasts' | 'mode-couple';
  icon: React.ReactNode;
  /** Page réelle si le module est disponible */
  href?: string;
};

const UPCOMING_MODULES: ModuleItem[] = [
  {
    key: 'calendrier',
    href: '/programme/calendrier',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2.5" />
        <path d="M3 10h18M8 3v4M16 3v4" />
        <path d="M12 13.5c.8-1.4 3-1.2 3 .6 0 1.3-1.8 2.4-3 3.4-1.2-1-3-2.1-3-3.4 0-1.8 2.2-2 3-.6z" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: 'jeux',
    href: '/jeux',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="6" width="9" height="9" rx="2" />
        <rect x="12" y="9" width="9" height="9" rx="2" />
        <circle cx="7.5" cy="10.5" r="0.8" fill="currentColor" />
        <circle cx="16.5" cy="13.5" r="0.8" fill="currentColor" />
      </svg>
    ),
  },
  {
    key: 'masterclass',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2.5" y="5" width="19" height="12" rx="2" />
        <path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
  },
  {
    key: 'podcasts',
    href: '/podcasts',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="9" y="3" width="6" height="11" rx="3" />
        <path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3" />
      </svg>
    ),
  },
  {
    key: 'mode-couple',
    href: '/programme/duo',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="8" cy="9" r="3" />
        <circle cx="16" cy="9" r="3" />
        <path d="M3 20c0-3 2-5 5-5s5 2 5 5M11 20c0-3 2-5 5-5s5 2 5 5" />
      </svg>
    ),
  },
];

function formatDuration(
  months: number | undefined,
  s: (typeof STR)['fr'] | (typeof STR)['en'],
): { value: string; label: string } {
  if (months === undefined || months < 1)
    return { value: '–', label: s.durNone };
  if (months < 12) return { value: String(months), label: s.durMonths(months) };
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (rest === 0)
    return {
      value: String(years),
      label: s.durYears(years),
    };
  return {
    value: String(years),
    label: s.durYearsMonths(years, rest),
  };
}

/**
 * Mapping dimension du quiz → dimension du programme.
 * Le quiz utilise 'confiance_attachement', le programme distingue
 * 'confiance' et 'attachement_securite'. On choisit le mapping le
 * plus naturel pour MVP.
 */
const QUIZ_TO_PROGRAM_DIM: Record<string, DimensionKey> = {
  communication: 'communication',
  affection_appreciation: 'langages_amour',
  conflits_reparation: 'gestion_conflits',
  intimite: 'intimite_desir',
  confiance_attachement: 'attachement_securite',
  engagement_projet: 'projet_commun',
  soutien_coregulation: 'confiance',
};

export function AccueilView() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (x: string) => localePath(locale, x);
  const program = getProgram(locale);
  const meteo = getMeteo(locale);
  const moduleTexts = {
    calendrier: { title: s.modCalTitle, desc: s.modCalDesc },
    jeux: { title: s.modJeuxTitle, desc: s.modJeuxDesc },
    masterclass: { title: s.modMasterTitle, desc: s.modMasterDesc },
    podcasts: { title: s.modPodcastsTitle, desc: s.modPodcastsDesc },
    'mode-couple': { title: s.modCoupleTitle, desc: s.modCoupleDesc },
  };
  const pillLabels = {
    excellent: s.pillExcellent,
    solid: s.pillSolid,
    toStrengthen: s.pillToStrengthen,
    fragile: s.pillFragile,
  };
  const router = useRouter();
  const profile = useProgrammeStore((s) => s.profile);
  const quizResults = useProgrammeStore((s) => s.quizResults);
  // Calendrier du couple : les 3 prochaines dates dans les 60 jours.
  const storedDates = useProgrammeStore((s) => s.dates);
  const holidaysOn = useProgrammeStore((s) => s.holidaysOn);
  const todayDate = startOfDay(new Date());
  const upcomingDates = upcoming(storedDates, holidaysOn, locale, todayDate, 60).slice(0, 3);
  // Pense-bête : les 3 idées les plus récentes non faites (épinglées d'abord).
  const notes = useProgrammeStore((s) => s.notes);
  const pendingNotes = sortNotes(notes).filter((n) => !n.done);
  const latestNotes = pendingNotes.slice(0, 3);
  const meteoHistory = useProgrammeStore((s) => s.meteoHistory);
  const addMeteo = useProgrammeStore((s) => s.addMeteo);
  // Météo du jour uniquement : hier ne compte plus, et la saisie faite
  // dans une session s'affiche ici automatiquement (source commune).
  const today = new Date().toISOString().slice(0, 10);
  const todayMeteo =
    meteoHistory.find((m) => m.date === today)?.value ?? null;
  const streakDays = useProgrammeStore((s) => s.streakDays);
  const lastSessionDate = useProgrammeStore((s) => s.lastSessionDate);
  const streak = effectiveStreak(streakDays, lastSessionDate);
  const prog = useProgrammeStore((s) => s.progress);

  // Construit une liste enrichie : meta du programme + score réel du quiz
  const dimensionsWithScores = useMemo(() => {
    return getDimensionsMeta(locale).map((meta) => {
      // Trouve le score correspondant dans le quiz
      const quizKey = Object.entries(QUIZ_TO_PROGRAM_DIM).find(
        ([, k]) => k === meta.key,
      )?.[0];
      const score = quizKey
        ? quizResults?.dimensionScores?.[quizKey] ?? 50
        : 50;
      // Niveau réellement atteint dans le programme (1 au départ), le même
      // que celui affiché dans la session et le parcours.
      const level = Math.max(1, Math.min(10, prog[meta.key]?.level ?? 1));
      return { ...meta, score, level };
    });
  }, [quizResults, locale, prog]);

  // Dimension du jour : la plus fragile (score le plus bas) qui a encore
  // une session non faite. Quand elle est terminée, on passe à la suivante
  // par score croissant. Si les 7 sont finies, nextSession reste vide.
  const { focusDim, nextSession } = useMemo(() => {
    const sorted = [...dimensionsWithScores].sort((a, b) => a.score - b.score);
    for (const d of sorted) {
      const finished = prog[d.key]?.sessionsDone ?? [];
      const next = nextSessionFor(d.key, finished, locale);
      // nextSessionFor retombe sur une session déjà faite quand la
      // dimension est entièrement terminée → on passe à la suivante.
      if (next && !finished.includes(next.session.id)) {
        return { focusDim: d, nextSession: next.session };
      }
    }
    return { focusDim: sorted[0], nextSession: undefined };
  }, [dimensionsWithScores, prog, locale]);

  function startDaily() {
    if (!nextSession) {
      router.push(p('/programme/parcours'));
      return;
    }
    router.push(p(`/programme/session/${focusDim.key}/${nextSession.id}`));
  }

  // Top 3 fragile (parmi toutes les dimensions)
  const top3Fragile = [...dimensionsWithScores]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);
  const focusIsWeakest = focusDim.key === top3Fragile[0]?.key;

  // Mémos réellement collectés : une session terminée = un mémo
  // (même règle que la page Mes apprentissages).
  const memoCount = useMemo(() => {
    let n = 0;
    for (const dim of Object.values(program)) {
      const done = prog[dim.key]?.sessionsDone ?? [];
      for (const lvl of dim.niveaux) {
        for (const s of lvl.sessions ?? []) {
          if (s.memo && done.includes(s.id)) n += 1;
        }
      }
    }
    return n;
  }, [prog, program]);

  // Durée du couple depuis le quiz
  const duration = formatDuration(quizResults?.relationshipDurationMonths, s);

  return (
    <div className={styles.view}>
      <h1 className={styles.greet}>
        {s.hello} {locale === 'en' && profile.firstName === 'toi' ? 'you' : profile.firstName}
        <small>{s.today(new Date())}</small>
      </h1>

      <div className={styles.grid}>
        <div className={styles.col}>
          {/* Hero session du jour */}
          <div className={styles.hero}>
            <span className={styles.fragilePill}>
              {focusIsWeakest ? s.weakestZone : s.nextDimension}
            </span>
            <div className={styles.anchor2}>{focusDim.label}</div>
            <h2>
              {nextSession
                ? capitalizeFirst(genderize(nextSession.title, profile, locale))
                : s.allDone}
            </h2>
            <p className={styles.sub}>
              {nextSession
                ? capitalizeFirst(genderize(nextSession.intro, profile, locale))
                : s.allDoneSub}
            </p>
            <button type="button" className={styles.heroCta} onClick={startDaily}>
              {!nextSession
                ? s.seeProgram
                : nextSession.kind === 'quiz'
                ? s.startQuiz
                : s.startSession}
            </button>
          </div>
          <p className={styles.heroCap}>{s.heroCap}</p>

          {/* Météo */}
          <div className={`${styles.card} ${styles.weather}`}>
            <p>{meteo.question}</p>
            <div className={styles.wRow}>
              {meteo.options.map((w) => (
                <button
                  key={w.key}
                  type="button"
                  className={`${styles.wChip} ${todayMeteo === w.key ? styles.sel : ''}`}
                  onClick={() => addMeteo(w.key)}
                >
                  <WeatherIcon idx={w.key} />
                  {genderize(w.label, profile, locale)}
                </button>
              ))}
            </div>
            <DuoMeteoLine
              texts={{ partner: s.duoMeteoPartner, none: s.duoMeteoNone, solo: s.duoMeteoSolo, open: s.duoOpen }}
              labels={meteo.options}
              href={p('/programme/duo')}
            />
          </div>

          {/* 7 dimensions avec vrais scores, cliquer lance directement
              la prochaine session jouable de la dimension */}
          <div className={styles.card}>
            <h3>{s.your7}</h3>
            <div className={styles.hSub}>{s.your7Sub}</div>
            {dimensionsWithScores.map((d) => {
              const pill = getLevelPill(d.score, pillLabels);
              const playable = program[d.key].niveaux.some((n) => n.ready);
              // Seule la dimension du jour (la plus fragile) a le bouton
              // rose : c'est celle à jouer aujourd'hui. Les autres restent
              // cliquables mais leur bouton est discret.
              const isFocus = playable && d.key === focusDim.key;
              const goPlay = () => {
                if (!playable) return;
                const next = nextSessionFor(d.key, prog[d.key]?.sessionsDone ?? [], locale);
                if (next)
                  router.push(p(`/programme/session/${d.key}/${next.session.id}`));
                else router.push(p(`/programme/parcours#dim-${d.key}`));
              };
              return (
                <button
                  key={d.key}
                  type="button"
                  className={styles.axis}
                  onClick={goPlay}
                  disabled={!playable}
                  aria-label={
                    playable
                      ? s.ariaLaunchNext(d.label)
                      : s.ariaSoon(d.label)
                  }
                  style={{
                    width: '100%',
                    background: 'transparent',
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderBottom: 'none',
                    cursor: playable ? 'pointer' : 'default',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                  }}
                >
                  <span className={styles.dot} style={{ background: d.color }}></span>
                  <div className={styles.body}>
                    <div className={styles.name}>{d.label}</div>
                    <div className={styles.lvl}>
                      {s.levelScore(d.level, d.score)}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: pill.color,
                      padding: '4px 10px',
                      borderRadius: 30,
                      background: pill.bg,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {pill.label}
                  </span>
                  {playable && (
                    <span
                      aria-hidden="true"
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: isFocus ? '#E63E5C' : '#fff',
                        color: isFocus ? '#fff' : 'var(--ink-faint, #B6AE9F)',
                        border: isFocus ? 'none' : '1.5px solid var(--line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        boxShadow: isFocus
                          ? '0 6px 14px -6px rgba(230,62,92,0.55)'
                          : 'none',
                      }}
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.col}>
          <div className={styles.duo}>
            <div className={`${styles.card} ${styles.tight} ${styles.metric}`}>
              <div className={styles.lab}>
                <svg className={styles.flame} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2c1 3-1 4.5-1 7 0 1.5 1 2 2 2s2-1 1.5-3c2 1.5 3.5 4 3.5 6.5A6 6 0 1 1 7 14c0-2 1-3 1.5-4.5C9 11 10 11.5 10.5 11 9 8 11 4 12 2z" />
                </svg>
                {s.streakLabel}
              </div>
              <div className={styles.big}>
                {streak} <span>{s.days(streak)}</span>
              </div>
            </div>
            <div className={`${styles.card} ${styles.tight} ${styles.metric}`}>
              <div className={styles.lab}>{s.togetherSince}</div>
              <div className={styles.big}>
                {duration.value} <span>{duration.label}</span>
              </div>
            </div>
          </div>

          {/* Top 3 dimensions à renforcer, basé sur les vrais scores */}
          <div className={styles.card}>
            <h3>{s.top3}</h3>
            <div className={styles.hSub}>{s.top3Sub}</div>
            {top3Fragile.map((d) => (
              <div key={d.key} className={styles.axis}>
                <span className={styles.dot} style={{ background: d.color }}></span>
                <div className={styles.body}>
                  <div className={styles.name}>{d.label}</div>
                  <div className={styles.lvl}>
                    {s.scoreLevel(d.level, d.score)}
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.go}
                  onClick={() => router.push(p(`/programme/parcours#dim-${d.key}`))}
                >
                  {s.view}
                </button>
              </div>
            ))}
          </div>

          {/* Mémos */}
          <div className={styles.card}>
            <h3>{s.myLearnings}</h3>
            <div className={styles.hSub}>{s.memosSub}</div>
            <p
              style={{
                fontSize: 12.5,
                color: 'var(--ink-soft)',
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              {memoCount === 0
                ? s.noMemo
                : memoCount === 1
                ? s.oneMemo
                : s.manyMemos(memoCount)}
            </p>
            <button
              type="button"
              className={styles.link}
              onClick={() => router.push(p('/programme/apprentissages'))}
              style={{ marginTop: 10 }}
            >
              {s.seeMemos}
            </button>
          </div>

          {/* Dates à venir (calendrier du couple) */}
          <div className={styles.card}>
            <h3>{s.upcomingTitle}</h3>
            <div className={styles.hSub}>{s.upcomingSub}</div>
            {upcomingDates.length === 0 ? (
              <p style={{ fontSize: 12.5, color: 'var(--ink-soft)', margin: 0, lineHeight: 1.5 }}>{s.upcomingEmpty}</p>
            ) : (
              <ul className={styles.calList}>
                {upcomingDates.map((o) => {
                  const days = daysBetween(todayDate, o.date);
                  return (
                    <li key={`${o.iso}-${o.title}`} className={styles.calRow} style={{ padding: '9px 11px' }}>
                      <span className={styles.calEmoji} style={{ background: '#FCEDEF', width: 32, height: 32, fontSize: 16 }} aria-hidden="true">
                        {o.emoji}
                      </span>
                      <div className={styles.calRowBody}>
                        <div className={styles.calRowTitle} style={{ fontSize: 13.5 }}>{o.title}</div>
                        <div className={styles.calRowMeta}>{formatLongDate(o.date, locale)}</div>
                      </div>
                      <span className={styles.calCountdown} style={{ background: '#FCEDEF', color: '#B12541' }}>
                        {countdownLabel(days, locale)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            <button
              type="button"
              className={styles.link}
              onClick={() => router.push(p('/programme/calendrier'))}
              style={{ marginTop: 10 }}
            >
              {s.seeCalendar}
            </button>
          </div>

          {/* Pense-bête : idées en attente */}
          <div className={styles.card}>
            <h3>{s.notesTitle}</h3>
            <div className={styles.hSub}>{s.notesSub}</div>
            {latestNotes.length === 0 ? (
              <p style={{ fontSize: 12.5, color: 'var(--ink-soft)', margin: 0, lineHeight: 1.5 }}>{s.notesEmpty}</p>
            ) : (
              <>
                <ul className={styles.calList}>
                  {latestNotes.map((n) => {
                    const c = categoryMeta(n.category);
                    return (
                      <li key={n.id} className={styles.calRow} style={{ padding: '9px 11px' }}>
                        <span className={styles.calEmoji} style={{ background: c.bg, width: 32, height: 32, fontSize: 16 }} aria-hidden="true">
                          {c.emoji}
                        </span>
                        <div className={styles.calRowBody}>
                          <div className={styles.calRowTitle} style={{ fontSize: 13.5, whiteSpace: 'normal' }}>{n.text}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p style={{ fontSize: 12, color: 'var(--ink-soft)', margin: '8px 0 0' }}>{s.notesCount(pendingNotes.length)}</p>
              </>
            )}
            <button
              type="button"
              className={styles.link}
              onClick={() => router.push(p('/programme/carnet'))}
              style={{ marginTop: 10 }}
            >
              {s.seeNotes}
            </button>
          </div>

          {/* Les autres modules : disponibles (lien) ou verrouillés (cadenas) */}
          <div className={styles.card}>
            <h3>{s.otherModules}</h3>
            <div className={styles.hSub}>{s.otherModulesSub}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {UPCOMING_MODULES.map((m) => {
                // Mode Duo : « Bientôt » tant qu'il n'est pas activé sur le site.
                const available =
                  m.href !== undefined && !(m.key === 'mode-couple' && backendMode() === 'off');
                const rowStyle: React.CSSProperties = {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: '1px solid var(--line)',
                  background: available ? '#fff' : 'var(--warm-dark, #F3ECE4)',
                  color: 'inherit',
                  textDecoration: 'none',
                };
                const inner = (
                  <>
                    <span
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: available ? '#FCEDEF' : '#fff',
                        border: available ? 'none' : '1px solid var(--line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: available ? '#E63E5C' : '#9A9088',
                        flexShrink: 0,
                      }}
                    >
                      {m.icon}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13.5,
                          fontWeight: 500,
                          color: 'var(--ink)',
                        }}
                      >
                        {moduleTexts[m.key].title}
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: 'var(--ink-soft)',
                          marginTop: 2,
                        }}
                      >
                        {moduleTexts[m.key].desc}
                      </div>
                    </div>
                    {available ? (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 10.5,
                          fontWeight: 600,
                          color: '#fff',
                          background: '#E63E5C',
                          padding: '4px 10px',
                          borderRadius: 30,
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          boxShadow: '0 6px 14px -6px rgba(230,62,92,0.5)',
                        }}
                      >
                        {m.key === 'podcasts' ? s.listen : s.open}
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14m0 0-5-5m5 5-5 5" />
                        </svg>
                      </span>
                    ) : (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 10.5,
                          fontWeight: 600,
                          color: '#9A9088',
                          background: 'rgba(154,144,136,0.14)',
                          padding: '4px 9px',
                          borderRadius: 30,
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                        }}
                        aria-label={s.comingSoon}
                      >
                        <svg
                          width="11"
                          height="11"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="4.5" y="11" width="15" height="9.5" rx="2" />
                          <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
                        </svg>
                        {s.soon}
                      </span>
                    )}
                  </>
                );
                return m.href !== undefined ? (
                  <Link key={m.key} href={p(m.href)} style={rowStyle}>
                    {inner}
                  </Link>
                ) : (
                  <div key={m.key} style={rowStyle}>
                    {inner}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Beta CTA, invitation à s'inscrire à la bêta + donner un avis
          (identique à la section sur l'écran de résultats du quiz) */}
      <section
        style={{
          marginTop: 28,
          padding: 'clamp(24px, 4vw, 32px)',
          borderRadius: 'var(--r-lg, 22px)',
          background: '#fff',
          border: '1px solid var(--line)',
          textAlign: 'center',
        }}
      >
        <span
          style={{
            display: 'inline-block',
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#E63E5C',
            marginBottom: 12,
          }}
        >
          {s.beta}
        </span>
        <h3
          style={{
            fontFamily: 'var(--font-display), Manrope, sans-serif',
            fontSize: 'clamp(22px, 3vw, 28px)',
            fontWeight: 700,
            letterSpacing: '-0.035em',
            color: 'var(--ink)',
            margin: '0 0 12px',
            textWrap: 'balance',
          }}
        >
          {s.goFurther}
        </h3>
        <p
          style={{
            fontSize: 15,
            color: 'var(--ink-soft)',
            lineHeight: 1.55,
            maxWidth: 540,
            margin: '0 auto 22px',
          }}
        >
          {s.betaText}
        </p>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            alignItems: 'stretch',
            justifyContent: 'center',
          }}
          className={styles.betaActions}
        >
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSf4o8riFAcXMrFq8-rhCqSqaMVZAZk2hPsWXhh8o8kpkAXRAQ/viewform"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '14px 28px',
              borderRadius: 999,
              fontFamily: 'inherit',
              fontWeight: 600,
              fontSize: 15,
              textDecoration: 'none',
              minHeight: 52,
              background: '#E63E5C',
              color: '#fff',
              boxShadow: '0 12px 28px -10px rgba(230,62,92,0.55)',
            }}
          >
            {s.joinBeta}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12h14m0 0-5-5m5 5-5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSfqXXAj87UlxTObWnGf01gQInKBiTzZFSwdQoomm-PEFKTqVw/viewform"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '14px 28px',
              borderRadius: 999,
              fontFamily: 'inherit',
              fontWeight: 600,
              fontSize: 15,
              textDecoration: 'none',
              minHeight: 52,
              background: '#fff',
              color: '#E63E5C',
              border: '1.5px solid #E63E5C',
            }}
          >
            {s.giveFeedback}
          </a>
        </div>
      </section>
    </div>
  );
}

/**
 * Mode Duo : sous les chips de météo, la météo du jour de l'autre (ou une
 * invitation à relier les comptes). Rien n'est affiché sans compte.
 */
function DuoMeteoLine({
  texts,
  labels,
  href,
}: {
  texts: { partner: (n: string, label: string) => string; none: (n: string) => string; solo: string; open: string };
  labels: { key: number; label: string }[];
  href: string;
}) {
  const duo = useDuo();
  const locale = useLocale();
  if (duo.status !== 'linked' && duo.status !== 'solo') return null;
  const name = nameOr(duo.partner?.display_name, locale);
  const value = duo.today?.partner_mood?.value ?? null;
  const raw = value === null ? null : labels.find((l) => l.key === value)?.label ?? null;
  // Forme neutre pour l'autre (genre inconnu) : masculin + point médian.
  const neutral = raw ? raw.replace(/⟨([^|⟩]*)\|([^⟩]*)⟩/g, (_, fem: string, masc: string) => (fem === masc ? masc : `${masc}·e`)) : null;
  const text = duo.status === 'solo' ? texts.solo : neutral ? texts.partner(name, neutral) : texts.none(name);
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', margin: '12px 0 0', fontSize: 12.5, color: 'var(--ink-soft)' }}>
      {value !== null && duo.status === 'linked' ? (
        <span style={{ width: 20, height: 20, display: 'inline-flex', flexShrink: 0 }} aria-hidden="true">
          <WeatherIcon idx={value} />
        </span>
      ) : null}
      <span style={{ flex: 1, minWidth: 120 }}>{text}</span>
      <Link href={href} className={styles.link} style={{ fontSize: 12.5 }}>
        {texts.open}
      </Link>
    </p>
  );
}
