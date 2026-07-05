'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { WindowChrome } from '../components/WindowChrome';
import { QuizGateScreen } from '../components/QuizGateScreen';
import { dimensionsMeta } from '../data/dimensions';
import { program, nextSessionFor } from '../lib/program';
import { useProgrammeStore } from '../lib/store';
import { capitalizeFirst } from '../lib/accord';
import type { DimensionKey } from '../lib/types';
import styles from '../programme.module.css';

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

export default function ParcoursPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const router = useRouter();
  const prog = useProgrammeStore((s) => s.progress);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);
  const quizResults = useProgrammeStore((s) => s.quizResults);

  // Dimension "où tu en es" : le niveau le plus bas (score le plus faible)
  // parmi les dimensions jouables. C'est la seule dépliée par défaut.
  const focusKey = useMemo<DimensionKey | undefined>(() => {
    const scored = dimensionsMeta.map((meta) => {
      const quizKey = Object.entries(QUIZ_TO_PROGRAM_DIM).find(
        ([, k]) => k === meta.key,
      )?.[0];
      const score = quizKey ? quizResults?.dimensionScores?.[quizKey] ?? 50 : 50;
      const ready = program[meta.key].niveaux.some((n) => n.ready);
      return { key: meta.key, score, ready };
    });
    const readyDims = scored.filter((d) => d.ready);
    const pool = readyDims.length > 0 ? readyDims : scored;
    return [...pool].sort((a, b) => a.score - b.score)[0]?.key;
  }, [quizResults]);

  // Accordéon : une seule dimension dépliée au départ (la focus).
  // `null` = état initial jamais touché → on déplie la focus.
  // Dès que l'utilisateur clique, on suit ses choix explicites.
  const [openKeys, setOpenKeys] = useState<Set<string> | null>(null);
  const effectiveOpen = openKeys ?? new Set<string>(focusKey ? [focusKey] : []);
  const toggleOpen = (key: string) =>
    setOpenKeys((prev) => {
      const base = prev ?? new Set<string>(focusKey ? [focusKey] : []);
      const next = new Set(base);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz) return <QuizGateScreen />;

  return (
    <WindowChrome>
      <div className={styles.view}>
        <h1 className="page" style={{ fontFamily: 'var(--font-display), Manrope, ui-sans-serif, system-ui, sans-serif', fontSize: 38, margin: '0 0 4px', fontWeight: 700, letterSpacing: '-0.035em' }}>
          Ton programme
        </h1>
        <p className={styles.pageSub}>
          Tes 7 dimensions, chacune en 10 niveaux. 5 sessions d&apos;apprentissage puis un
          quiz de validation par niveau.
        </p>

        <div style={{ maxWidth: 720 }}>
          {dimensionsMeta.map((meta) => {
            const dim = program[meta.key];
            const sessionsDone = prog[meta.key]?.sessionsDone ?? [];
            const readyCount = dim.niveaux.filter((n) => n.ready).length;
            const isReady = readyCount > 0;
            const isOpen = isReady && effectiveOpen.has(meta.key);
            return (
              <div
                key={meta.key}
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 14,
                  marginBottom: 12,
                  background: '#fff',
                  overflow: 'hidden',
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
                        ? `${readyCount} niveau${readyCount > 1 ? 'x' : ''} disponible${readyCount > 1 ? 's' : ''} · ${sessionsDone.length} session${sessionsDone.length > 1 ? 's' : ''} faite${sessionsDone.length > 1 ? 's' : ''}`
                        : 'Bientôt'}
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
                    {readyCount > 0 ? 'jouable' : 'bientôt'}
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
                      const next = nextSessionFor(meta.key, sessionsDone);
                      if (!next) return null;
                      const started = sessionsDone.length > 0;
                      return (
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/programme/session/${meta.key}/${next.session.id}`,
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
                          {started ? 'Reprendre' : 'Commencer'} · niveau{' '}
                          {next.level.n}, session {next.session.id.split('.').pop()}
                        </button>
                      );
                    })()}
                    {dim.niveaux
                      .filter((n) => n.ready && n.sessions)
                      .map((lvl) => {
                        // Verrou inter-niveaux : le niveau n se débloque
                        // quand le quiz du niveau n-1 est validé.
                        const levelLocked =
                          lvl.n > 1 && !sessionsDone.includes(`${lvl.n - 1}.6`);
                        return (
                        <div key={lvl.n} style={{ marginBottom: 12 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              padding: '10px 0',
                              borderTop: '1px solid var(--line)',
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
                              }}
                            >
                              {lvl.n}
                            </div>
                            <div style={{ flex: 1, fontSize: 13.5 }}>
                              <b style={{ fontWeight: 500 }}>{capitalizeFirst(lvl.title)}</b>
                              <span
                                style={{
                                  display: 'block',
                                  fontSize: 11,
                                  color: 'var(--ink-soft)',
                                }}
                              >
                                {lvl.phase} · {lvl.palier} · {lvl.sessions?.length ?? 0}{' '}
                                sessions
                                {levelLocked &&
                                  ` · valide le quiz du niveau ${lvl.n - 1} pour débloquer`}
                              </span>
                            </div>
                          </div>
                          {lvl.sessions?.map((s, si) => {
                            const done = sessionsDone.includes(s.id);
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
                                key={s.id}
                                type="button"
                                disabled={locked}
                                onClick={() =>
                                  router.push(`/programme/session/${meta.key}/${s.id}`)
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
                                      s.kind === 'quiz' ? 'var(--rose)' : 'var(--line)'
                                    }`,
                                    background: done ? meta.color : 'transparent',
                                    color: done
                                      ? '#fff'
                                      : s.kind === 'quiz'
                                      ? 'var(--rose)'
                                      : 'var(--ink-faint)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 11,
                                  }}
                                >
                                  {done ? '✓' : s.kind === 'quiz' ? 'Q' : s.id.split('.').pop()}
                                </div>
                                <div style={{ flex: 1, fontSize: 12.5 }}>
                                  {capitalizeFirst(s.title)}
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
                                  {done ? 'rejouer' : locked ? 'verrouillé' : 'jouer'}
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
      </div>
    </WindowChrome>
  );
}
