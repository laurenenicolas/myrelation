'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { WindowChrome } from '../components/WindowChrome';
import { QuizGateScreen } from '../components/QuizGateScreen';
import { getDimensionsMeta } from '../data/dimensions';
import {
  getProgram,
  nextSessionFor,
  phaseLabel as levelPhaseLabel,
  palierLabel,
} from '../lib/program';
import { useProgrammeStore, effectiveStreak } from '../lib/store';
import { capitalizeFirst } from '../lib/accord';
import type { DimensionKey } from '../lib/types';
import { getPhasesMeta, type PhaseMeta } from '../../test/lib/duration';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import { localePath, pick, type Locale } from '../../../../lib/i18n';
import styles from '../programme.module.css';

const STR = {
  fr: {
    title: 'Ton programme',
    sub: "Tes 7 dimensions, chacune en 10 niveaux. 5 sessions d'apprentissage puis un quiz de validation par niveau.",
    soon: 'bientôt',
    playable: 'jouable',
    dimStatus: (levels: number, sessions: number) =>
      `${levels} niveau${levels > 1 ? 'x' : ''} disponible${levels > 1 ? 's' : ''} · ${sessions} session${sessions > 1 ? 's' : ''} faite${sessions > 1 ? 's' : ''}`,
    resumeBtn: (started: boolean, n: number, isQuiz: boolean, num: string) =>
      `${started ? 'Reprendre' : 'Commencer'} · niveau ${n}, ${isQuiz ? 'quiz' : `session ${num}`}`,
    sessionWord: (n: number) => (n > 1 ? 'sessions' : 'session'),
    andQuiz: ' et un quiz',
    unlockHint: (prev: number) => ` · valide le quiz du niveau ${prev} pour débloquer`,
    replay: 'rejouer',
    locked: 'verrouillé',
    play: 'jouer',
    glanceTitle: "Ton couple en un coup d'œil",
    glanceSub: "Tes 7 dimensions, d'après ton test.",
    overall: 'score global',
    strongest: 'Ton point fort',
    weakest: 'Ta zone fragile',
    progressTitle: 'Ta progression',
    progressSub: 'Depuis le début du programme.',
    sessionsDone: (n: number) => (n > 1 ? 'sessions faites' : 'session faite'),
    levelsValidated: (n: number) => (n > 1 ? 'niveaux validés' : 'niveau validé'),
    streakDays: (n: number) => (n > 1 ? 'jours de série' : 'jour de série'),
    profileTitle: 'Ton profil',
    profileSub: 'Établi à partir de ton test.',
    rowAttachment: "Style d'attachement",
    rowPhase: 'Phase du couple',
    rowSatisfaction: 'Satisfaction globale',
    radarAria: 'Radar de tes 7 dimensions',
    attachment: {
      secure: 'sécure',
      anxious: 'anxieux',
      avoidant: 'évitant',
      disorganized: 'désorganisé',
    } as Record<string, string>,
    satisfaction: {
      1: 'très basse',
      3: 'basse',
      5: 'moyenne',
      7: 'bonne',
      9: 'très bonne',
    } as Record<number, string>,
    pills: { excellent: 'excellent', solid: 'solide', strengthen: 'à renforcer', fragile: 'fragile' },
  },
  en: {
    title: 'Your program',
    sub: 'Your 7 dimensions, each with 10 levels. 5 learning sessions, then a validation quiz for each level.',
    soon: 'coming soon',
    playable: 'playable',
    dimStatus: (levels: number, sessions: number) =>
      `${levels} level${levels === 1 ? '' : 's'} available · ${sessions} session${sessions === 1 ? '' : 's'} done`,
    resumeBtn: (started: boolean, n: number, isQuiz: boolean, num: string) =>
      `${started ? 'Resume' : 'Start'} · level ${n}, ${isQuiz ? 'quiz' : `session ${num}`}`,
    sessionWord: (n: number) => (n === 1 ? 'session' : 'sessions'),
    andQuiz: ' and a quiz',
    unlockHint: (prev: number) => ` · pass the level ${prev} quiz to unlock`,
    replay: 'replay',
    locked: 'locked',
    play: 'play',
    glanceTitle: 'Your relationship at a glance',
    glanceSub: 'Your 7 dimensions, based on your test.',
    overall: 'overall score',
    strongest: 'Your strongest area',
    weakest: 'Your weakest area',
    progressTitle: 'Your progress',
    progressSub: 'Since the start of the program.',
    sessionsDone: (n: number) => (n === 1 ? 'session done' : 'sessions done'),
    levelsValidated: (n: number) => (n === 1 ? 'level passed' : 'levels passed'),
    streakDays: (_n: number) => 'day streak',
    profileTitle: 'Your profile',
    profileSub: 'Based on your test.',
    rowAttachment: 'Attachment style',
    rowPhase: 'Relationship phase',
    rowSatisfaction: 'Overall satisfaction',
    radarAria: 'Radar chart of your 7 dimensions',
    attachment: {
      secure: 'Secure',
      anxious: 'Anxious',
      avoidant: 'Avoidant',
      disorganized: 'Disorganized',
    } as Record<string, string>,
    satisfaction: {
      1: 'very low',
      3: 'low',
      5: 'average',
      7: 'good',
      9: 'very good',
    } as Record<number, string>,
    pills: { excellent: 'excellent', solid: 'solid', strengthen: 'to strengthen', fragile: 'fragile' },
  },
};

/**
 * Mapping dimension du quiz → dimension du programme (identique à AccueilView).
 * Sert à retrouver le score de chaque dimension pour déterminer celle
 * "où tu en es" (le niveau le plus bas), dépliée par défaut.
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

/** Libellé de la phase du couple, même source que l'écran de résultats du test. */
function couplePhaseLabel(phase: string | undefined, locale: Locale): string {
  if (!phase) return '–';
  const meta = (getPhasesMeta(locale) as Record<string, PhaseMeta | undefined>)[phase];
  return meta?.label ?? '–';
}

/**
 * Pills de niveau sémantiques, mêmes seuils que sur l'accueil :
 * rouge pastel → vert pastel selon le score.
 */
function getLevelPill(
  score: number,
  labels: { excellent: string; solid: string; strengthen: string; fragile: string },
): { label: string; bg: string; color: string } {
  if (score >= 71) return { label: labels.excellent, bg: '#C2E0BD', color: '#386B33' };
  if (score >= 51) return { label: labels.solid, bg: '#DCE9C8', color: '#5F7A30' };
  if (score >= 31) return { label: labels.strengthen, bg: '#FCE0CB', color: '#A85C2B' };
  return { label: labels.fragile, bg: '#F8D7D7', color: '#9C3F3F' };
}

export default function ParcoursPage() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const dimensionsMeta = getDimensionsMeta(locale);
  const program = getProgram(locale);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const router = useRouter();
  const prog = useProgrammeStore((s) => s.progress);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);
  const quizResults = useProgrammeStore((s) => s.quizResults);
  const streakDays = useProgrammeStore((s) => s.streakDays);
  const lastSessionDate = useProgrammeStore((s) => s.lastSessionDate);
  const streak = effectiveStreak(streakDays, lastSessionDate);

  // Scores par dimension (depuis le test) : réutilisés par le focus,
  // le radar et le panneau résumé de droite.
  const dimsScored = useMemo(
    () =>
      dimensionsMeta.map((meta) => {
        const quizKey = Object.entries(QUIZ_TO_PROGRAM_DIM).find(
          ([, k]) => k === meta.key,
        )?.[0];
        const score = quizKey ? quizResults?.dimensionScores?.[quizKey] ?? 50 : 50;
        const ready = program[meta.key].niveaux.some((n) => n.ready);
        return { ...meta, score, ready };
      }),
    [quizResults, dimensionsMeta, program],
  );

  // Résumé profil : score global, extrêmes, progression cumulée
  const globalScore = Math.round(
    dimsScored.reduce((a, d) => a + d.score, 0) / dimsScored.length,
  );
  const globalPill = getLevelPill(globalScore, s.pills);
  const strongest = [...dimsScored].sort((a, b) => b.score - a.score)[0];
  const weakest = [...dimsScored].sort((a, b) => a.score - b.score)[0];
  const totalSessionsDone = dimensionsMeta.reduce(
    (a, m) => a + (prog[m.key]?.sessionsDone?.length ?? 0),
    0,
  );
  // Un niveau est validé quand son quiz ("N.6") est dans sessionsDone.
  const totalLevelsValidated = dimensionsMeta.reduce(
    (a, m) =>
      a + (prog[m.key]?.sessionsDone ?? []).filter((id) => id.endsWith('.6')).length,
    0,
  );

  // Accordéon : tout est replié au départ (dimensions ET niveaux),
  // on n'ouvre qu'au clic. Les niveaux verrouillés ne s'ouvrent pas :
  // leur contenu reste invisible tant qu'ils ne sont pas débloqués.
  const [openKeys, setOpenKeys] = useState<Set<string>>(() => new Set());
  const toggleOpen = (key: string) =>
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  // Niveaux dépliés, clé "dimension:niveau"
  const [openLevels, setOpenLevels] = useState<Set<string>>(() => new Set());
  const toggleLevel = (key: string) =>
    setOpenLevels((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // Ancre #dim-<clé> (boutons "voir" de l'accueil, fin de dimension) :
  // on déplie la dimension visée et on la fait défiler à l'écran.
  useEffect(() => {
    if (!hydrated || !hasCompletedQuiz) return;
    const openFromHash = () => {
      const hash = window.location.hash;
      if (!hash.startsWith('#dim-')) return;
      const key = hash.slice('#dim-'.length);
      if (!dimensionsMeta.some((d) => d.key === key)) return;
      setOpenKeys((prev) => {
        if (prev.has(key)) return prev;
        const next = new Set(prev);
        next.add(key);
        return next;
      });
      window.requestAnimationFrame(() => {
        document
          .getElementById(`dim-${key}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, [hydrated, hasCompletedQuiz, dimensionsMeta]);

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz) return <QuizGateScreen />;

  return (
    <WindowChrome>
      <div className={styles.view}>
        <h1 className="page" style={{ fontFamily: 'var(--font-display), Manrope, ui-sans-serif, system-ui, sans-serif', fontSize: 38, margin: '0 0 4px', fontWeight: 700, letterSpacing: '-0.035em' }}>
          {s.title}
        </h1>
        <p className={styles.pageSub}>
          {s.sub}
        </p>

        <div className={styles.grid} style={{ maxWidth: 1100 }}>
          {/* Colonne gauche : l'accordéon des 7 dimensions */}
          <div>
          {dimensionsMeta.map((meta) => {
            const dim = program[meta.key];
            const sessionsDone = prog[meta.key]?.sessionsDone ?? [];
            const readyCount = dim.niveaux.filter((n) => n.ready).length;
            const isReady = readyCount > 0;
            const isOpen = isReady && openKeys.has(meta.key);
            return (
              <div
                key={meta.key}
                id={`dim-${meta.key}`}
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 14,
                  marginBottom: 12,
                  background: '#fff',
                  overflow: 'hidden',
                  scrollMarginTop: 16,
                }}
              >
                <button
                  type="button"
                  onClick={isReady ? () => toggleOpen(meta.key) : undefined}
                  disabled={!isReady}
                  aria-expanded={isReady ? isOpen : undefined}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: 16,
                    width: '100%',
                    background: 'transparent',
                    border: 'none',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                    cursor: isReady ? 'pointer' : 'default',
                  }}
                >
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: '50%',
                      background: meta.color,
                      flexShrink: 0,
                    }}
                  ></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 500 }}>{meta.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--ink-soft)', marginTop: 2 }}>
                      {readyCount > 0
                        ? s.dimStatus(readyCount, sessionsDone.length)
                        : s.soon}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 600,
                      padding: '4px 9px',
                      borderRadius: 30,
                      background:
                        readyCount > 0 ? '#E63E5C' : 'var(--line)',
                      color: readyCount > 0 ? '#fff' : 'var(--ink-soft)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {readyCount > 0 ? s.playable : s.soon}
                  </span>
                  {isReady && (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="var(--ink-soft)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{
                        flexShrink: 0,
                        transition: 'transform 0.2s ease',
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  )}
                </button>

                {isReady && isOpen && (
                  <div style={{ padding: '8px 16px 14px', background: 'var(--cream)' }}>
                    {/* Gros bouton : reprendre directement là où on est rendu */}
                    {(() => {
                      const next = nextSessionFor(meta.key, sessionsDone, locale);
                      if (!next) return null;
                      const started = sessionsDone.length > 0;
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              localePath(locale, `/programme/session/${meta.key}/${next.session.id}`),
                            )
                          }
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 10,
                            width: '100%',
                            padding: '14px 18px',
                            margin: '6px 0 10px',
                            borderRadius: 12,
                            border: 'none',
                            background: '#E63E5C',
                            color: '#fff',
                            fontFamily: 'inherit',
                            fontWeight: 600,
                            fontSize: 14,
                            cursor: 'pointer',
                            boxShadow: '0 10px 24px -10px rgba(230,62,92,0.55)',
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                          {s.resumeBtn(
                            started,
                            next.level.n,
                            next.session.kind === 'quiz',
                            next.session.id.split('.').pop() ?? '',
                          )}
                        </button>
                      );
                    })()}
                    {dim.niveaux
                      .filter((n) => n.ready && n.sessions)
                      .map((lvl) => {
                        // Verrou inter-niveaux : le niveau n se débloque
                        // quand le quiz du niveau n-1 est validé. Un niveau
                        // verrouillé ne se déplie pas : ses sessions restent
                        // invisibles tant qu'il n'est pas débloqué.
                        const levelLocked =
                          lvl.n > 1 && !sessionsDone.includes(`${lvl.n - 1}.6`);
                        const lvlKey = `${meta.key}:${lvl.n}`;
                        const lvlOpen = !levelLocked && openLevels.has(lvlKey);
                        // "5 sessions et un quiz" : le quiz n'est pas compté
                        // comme une session d'apprentissage.
                        const learnCount = (lvl.sessions ?? []).filter(
                          (s) => s.kind === 'learn',
                        ).length;
                        const hasQuiz = (lvl.sessions ?? []).some((s) => s.kind === 'quiz');
                        return (
                        <div key={lvl.n} style={{ marginBottom: lvlOpen ? 12 : 0 }}>
                          <button
                            type="button"
                            disabled={levelLocked}
                            onClick={() => toggleLevel(lvlKey)}
                            aria-expanded={levelLocked ? undefined : lvlOpen}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              padding: '10px 0',
                              width: '100%',
                              background: 'transparent',
                              border: 'none',
                              borderTop: '1px solid var(--line)',
                              textAlign: 'left',
                              fontFamily: 'inherit',
                              cursor: levelLocked ? 'default' : 'pointer',
                              opacity: levelLocked ? 0.55 : 1,
                            }}
                          >
                            <div
                              style={{
                                width: 26,
                                height: 26,
                                borderRadius: '50%',
                                border: `2px solid ${meta.color}`,
                                color: meta.deep,
                                background: meta.tint,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: 12,
                                fontFamily: 'var(--font-display), Manrope, sans-serif',
                                flexShrink: 0,
                              }}
                            >
                              {lvl.n}
                            </div>
                            <div style={{ flex: 1, fontSize: 13.5, minWidth: 0 }}>
                              <b style={{ fontWeight: 500 }}>{capitalizeFirst(lvl.title)}</b>
                              <span
                                style={{
                                  display: 'block',
                                  fontSize: 11,
                                  color: 'var(--ink-soft)',
                                }}
                              >
                                {levelPhaseLabel(lvl.phase, locale)} · {palierLabel(lvl.palier, locale)} · {learnCount}{' '}
                                {s.sessionWord(learnCount)}
                                {hasQuiz && s.andQuiz}
                                {levelLocked && s.unlockHint(lvl.n - 1)}
                              </span>
                            </div>
                            {levelLocked ? (
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="var(--ink-soft)"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                style={{ flexShrink: 0 }}
                              >
                                <rect x="4.5" y="11" width="15" height="9.5" rx="2" />
                                <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
                              </svg>
                            ) : (
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="var(--ink-soft)"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                                style={{
                                  flexShrink: 0,
                                  transition: 'transform 0.2s ease',
                                  transform: lvlOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                }}
                              >
                                <path d="M6 9l6 6 6-6" />
                              </svg>
                            )}
                          </button>
                          {lvlOpen && lvl.sessions?.map((ses, si) => {
                            const done = sessionsDone.includes(ses.id);
                            // Progression séquentielle : la session n+1 se
                            // débloque quand la n est terminée, et le niveau
                            // entier quand le quiz du niveau précédent est validé.
                            const prev = lvl.sessions?.[si - 1];
                            const locked =
                              levelLocked ||
                              (si > 0 &&
                                prev !== undefined &&
                                !sessionsDone.includes(prev.id) &&
                                !done);
                            return (
                              <button
                                key={ses.id}
                                type="button"
                                disabled={locked}
                                onClick={() =>
                                  router.push(localePath(locale, `/programme/session/${meta.key}/${ses.id}`))
                                }
                                style={{
                                  display: 'flex',
                                  width: '100%',
                                  alignItems: 'center',
                                  gap: 10,
                                  padding: '9px 0',
                                  borderTop: '1px solid var(--line)',
                                  background: 'transparent',
                                  cursor: locked ? 'default' : 'pointer',
                                  opacity: locked ? 0.45 : 1,
                                  textAlign: 'left',
                                  fontFamily: 'inherit',
                                }}
                              >
                                <div
                                  style={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: '50%',
                                    border: `1.5px solid ${
                                      ses.kind === 'quiz' ? 'var(--rose)' : 'var(--line)'
                                    }`,
                                    background: done ? meta.color : 'transparent',
                                    color: done
                                      ? '#fff'
                                      : ses.kind === 'quiz'
                                      ? 'var(--rose)'
                                      : 'var(--ink-faint)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 11,
                                  }}
                                >
                                  {done ? '✓' : ses.kind === 'quiz' ? 'Q' : ses.id.split('.').pop()}
                                </div>
                                <div style={{ flex: 1, fontSize: 12.5 }}>
                                  {capitalizeFirst(ses.title)}
                                </div>
                                {/* Vrai badge-bouton, bien visible et tapable */}
                                <span
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 600,
                                    padding: '6px 13px',
                                    borderRadius: 30,
                                    whiteSpace: 'nowrap',
                                    background: locked
                                      ? 'var(--line)'
                                      : done
                                      ? '#fff'
                                      : '#E63E5C',
                                    color: locked
                                      ? 'var(--ink-faint)'
                                      : done
                                      ? '#E63E5C'
                                      : '#fff',
                                    border:
                                      done && !locked
                                        ? '1.5px solid #E63E5C'
                                        : '1px solid transparent',
                                    boxShadow:
                                      !locked && !done
                                        ? '0 6px 14px -6px rgba(230,62,92,0.5)'
                                        : 'none',
                                  }}
                                >
                                  {done ? s.replay : locked ? s.locked : s.play}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        );
                      })}
                  </div>
                )}
              </div>
            );
          })}
          </div>

          {/* Colonne droite : résumé visuel du profil et des dimensions.
              alignSelf stretch + inner sticky : le panneau suit le scroll
              sur desktop ; en mobile la grille passe en une colonne. */}
          <aside style={{ alignSelf: 'stretch' }}>
            <div
              style={{
                position: 'sticky',
                top: 20,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              {/* Radar des 7 dimensions + score global */}
              <div className={styles.card}>
                <h3>{s.glanceTitle}</h3>
                <div className={styles.hSub}>
                  {s.glanceSub}
                </div>
                <RadarChart dims={dimsScored} />
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'center',
                    gap: 10,
                    marginTop: 6,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif',
                      fontSize: 30,
                      fontWeight: 500,
                      color: 'var(--ink)',
                      lineHeight: 1,
                    }}
                  >
                    {globalScore}
                    <span
                      style={{
                        fontSize: 13,
                        color: 'var(--ink-soft)',
                        fontWeight: 400,
                      }}
                    >
                      {' '}
                      /100
                    </span>
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: globalPill.color,
                      padding: '4px 10px',
                      borderRadius: 30,
                      background: globalPill.bg,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {globalPill.label}
                  </span>
                </div>
                <div
                  style={{
                    textAlign: 'center',
                    fontSize: 11,
                    color: 'var(--ink-soft)',
                    marginTop: 4,
                  }}
                >
                  {s.overall}
                </div>
                <div
                  style={{
                    marginTop: 14,
                    borderTop: '1px solid var(--line)',
                    paddingTop: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 9,
                  }}
                >
                  {[
                    { t: s.strongest, d: strongest },
                    { t: s.weakest, d: weakest },
                  ].map((r) => (
                    <div
                      key={r.t}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 12.5,
                      }}
                    >
                      <span
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: '50%',
                          background: r.d.color,
                          flexShrink: 0,
                        }}
                      ></span>
                      <span style={{ color: 'var(--ink-soft)', flex: 1 }}>{r.t}</span>
                      <span style={{ fontWeight: 600 }}>{r.d.shortLabel}</span>
                      <span style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>
                        {r.d.score}/100
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progression cumulée dans le programme */}
              <div className={styles.card}>
                <h3>{s.progressTitle}</h3>
                <div className={styles.hSub}>{s.progressSub}</div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 10,
                    textAlign: 'center',
                  }}
                >
                  {[
                    {
                      v: totalSessionsDone,
                      l: s.sessionsDone(totalSessionsDone),
                    },
                    {
                      v: totalLevelsValidated,
                      l: s.levelsValidated(totalLevelsValidated),
                    },
                    {
                      v: streak,
                      l: s.streakDays(streak),
                    },
                  ].map((m) => (
                    <div
                      key={m.l}
                      style={{
                        background: 'var(--cream)',
                        borderRadius: 12,
                        padding: '12px 6px',
                      }}
                    >
                      <div
                        style={{
                          fontFamily:
                            'Roboto, ui-sans-serif, system-ui, sans-serif',
                          fontSize: 24,
                          lineHeight: 1,
                          color: 'var(--ink)',
                        }}
                      >
                        {m.v}
                      </div>
                      <div
                        style={{
                          fontSize: 10.5,
                          color: 'var(--ink-soft)',
                          marginTop: 5,
                        }}
                      >
                        {m.l}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Repères de profil issus du test */}
              <div className={styles.card}>
                <h3>{s.profileTitle}</h3>
                <div className={styles.hSub}>{s.profileSub}</div>
                {[
                  {
                    k: s.rowAttachment,
                    v:
                      s.attachment[quizResults?.attachment?.style ?? ''] ??
                      '–',
                  },
                  {
                    k: s.rowPhase,
                    v: couplePhaseLabel(quizResults?.relationshipPhase, locale),
                  },
                  {
                    k: s.rowSatisfaction,
                    v: quizResults
                      ? s.satisfaction[quizResults.satisfactionGlobale] ??
                        String(quizResults.satisfactionGlobale)
                      : '–',
                  },
                ].map((r, i) => (
                  <div
                    key={r.k}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '9px 0',
                      borderTop: i > 0 ? '1px solid var(--line)' : 'none',
                      fontSize: 12.5,
                    }}
                  >
                    <span style={{ color: 'var(--ink-soft)' }}>{r.k}</span>
                    <span style={{ fontWeight: 600, color: 'var(--ink)' }}>
                      {r.v}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </WindowChrome>
  );
}

/**
 * Radar (graphique araignée) des 7 dimensions, en SVG pur sans librairie.
 * Anneaux à 25/50/75/100 %, polygone rose de marque, étiquettes courtes
 * autour. Un plancher visuel de 4 % évite qu'un score nul écrase le tracé.
 */
function RadarChart({
  dims,
}: {
  dims: Array<{ key: string; shortLabel: string; score: number }>;
}) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const CX = 170;
  const CY = 148;
  const R = 96;
  const n = dims.length;
  const angle = (i: number) => ((-90 + (i * 360) / n) * Math.PI) / 180;
  const pt = (i: number, r: number) => ({
    x: CX + r * Math.cos(angle(i)),
    y: CY + r * Math.sin(angle(i)),
  });
  const ringPts = (frac: number) =>
    dims
      .map((_, i) => {
        const p = pt(i, R * frac);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');
  const dataPts = dims
    .map((d, i) => {
      const p = pt(i, (Math.max(d.score, 4) / 100) * R);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg
      viewBox="0 0 340 300"
      width="100%"
      role="img"
      aria-label={s.radarAria}
    >
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <polygon
          key={f}
          points={ringPts(f)}
          fill="none"
          stroke="var(--line)"
          strokeWidth={f === 1 ? 1.4 : 1}
        />
      ))}
      {dims.map((d, i) => {
        const p = pt(i, R);
        return (
          <line
            key={d.key}
            x1={CX}
            y1={CY}
            x2={p.x}
            y2={p.y}
            stroke="var(--line)"
            strokeWidth="1"
          />
        );
      })}
      <polygon
        points={dataPts}
        fill="rgba(230,62,92,0.16)"
        stroke="#E63E5C"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {dims.map((d, i) => {
        const p = pt(i, (Math.max(d.score, 4) / 100) * R);
        return (
          <circle
            key={d.key}
            cx={p.x}
            cy={p.y}
            r="3.4"
            fill="#E63E5C"
            stroke="#fff"
            strokeWidth="1.5"
          />
        );
      })}
      {dims.map((d, i) => {
        const a = angle(i);
        const lp = pt(i, R + 22);
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end';
        const dy = sin > 0.7 ? 11 : sin < -0.7 ? -4 : 4;
        return (
          <text
            key={d.key}
            x={lp.x}
            y={lp.y + dy}
            textAnchor={anchor}
            style={{ fontSize: 10.5, fill: 'var(--ink-soft)', fontFamily: 'inherit' }}
          >
            {d.shortLabel}
          </text>
        );
      })}
    </svg>
  );
}
