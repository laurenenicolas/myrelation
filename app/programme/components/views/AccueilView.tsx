'use client';
import { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProgrammeStore, effectiveStreak } from '../../lib/store';
import { METEO_OPTIONS, METEO_QUESTION } from '../../lib/meteo';
import { dimensionsMeta } from '../../data/dimensions';
import { program, nextSessionFor } from '../../lib/program';
import type { DimensionKey } from '../../lib/types';
import { genderize, capitalizeFirst } from '../../lib/accord';
import styles from '../../programme.module.css';

/**
 * Pills de niveau sémantiques : rouge pastel → vert pastel,
 * indépendantes des couleurs de dimension. Plus le score est faible,
 * plus c'est rouge ; plus il est élevé, plus c'est vert.
 */
function getLevelPill(score: number): { label: string; bg: string; color: string } {
  if (score >= 71) return { label: 'excellent', bg: '#C2E0BD', color: '#386B33' };
  if (score >= 51) return { label: 'solide', bg: '#DCE9C8', color: '#5F7A30' };
  if (score >= 31) return { label: 'à renforcer', bg: '#FCE0CB', color: '#A85C2B' };
  return { label: 'fragile', bg: '#F8D7D7', color: '#9C3F3F' };
}

/**
 * Les autres modules de MyLoveLab. Ceux qui ont un `href` sont déjà en
 * ligne (lien réel) ; les autres s'affichent en "locked" avec un cadenas.
 */
type ModuleItem = {
  key: string;
  title: string;
  desc: string;
  icon: React.ReactNode;
  /** Page réelle si le module est disponible */
  href?: string;
};

const UPCOMING_MODULES: ModuleItem[] = [
  {
    key: 'jeux',
    title: 'Jeux en couple',
    desc: 'À deux, sans téléphone',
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
    title: 'Masterclass',
    desc: 'Des thérapeutes, en vidéo',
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
    title: 'Podcasts',
    desc: 'À écouter en voiture',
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
    title: 'Mode couple',
    desc: 'Vos deux profils en miroir',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="8" cy="9" r="3" />
        <circle cx="16" cy="9" r="3" />
        <path d="M3 20c0-3 2-5 5-5s5 2 5 5M11 20c0-3 2-5 5-5s5 2 5 5" />
      </svg>
    ),
  },
];

function formatTodayFr(): string {
  const d = new Date();
  const days = [
    'dimanche',
    'lundi',
    'mardi',
    'mercredi',
    'jeudi',
    'vendredi',
    'samedi',
  ];
  const months = [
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
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;
}

function formatDuration(months: number | undefined): { value: string; label: string } {
  if (months === undefined || months < 1)
    return { value: '–', label: 'pas encore renseigné' };
  if (months < 12) return { value: String(months), label: months > 1 ? 'mois' : 'mois' };
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (rest === 0)
    return {
      value: String(years),
      label: years > 1 ? 'ans' : 'an',
    };
  return {
    value: String(years),
    label: years > 1 ? `ans · ${rest} mois` : `an · ${rest} mois`,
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
  const router = useRouter();
  const profile = useProgrammeStore((s) => s.profile);
  const quizResults = useProgrammeStore((s) => s.quizResults);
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
    return dimensionsMeta.map((meta) => {
      // Trouve le score correspondant dans le quiz
      const quizKey = Object.entries(QUIZ_TO_PROGRAM_DIM).find(
        ([, k]) => k === meta.key,
      )?.[0];
      const score = quizKey
        ? quizResults?.dimensionScores?.[quizKey] ?? 50
        : 50;
      const level = Math.max(1, Math.min(10, Math.round(score / 10)));
      return { ...meta, score, level };
    });
  }, [quizResults]);

  // Dimension du jour : la plus fragile (score le plus bas) qui a encore
  // une session non faite. Quand elle est terminée, on passe à la suivante
  // par score croissant. Si les 7 sont finies, nextSession reste vide.
  const { focusDim, nextSession } = useMemo(() => {
    const sorted = [...dimensionsWithScores].sort((a, b) => a.score - b.score);
    for (const d of sorted) {
      const finished = prog[d.key]?.sessionsDone ?? [];
      const next = nextSessionFor(d.key, finished);
      // nextSessionFor retombe sur une session déjà faite quand la
      // dimension est entièrement terminée → on passe à la suivante.
      if (next && !finished.includes(next.session.id)) {
        return { focusDim: d, nextSession: next.session };
      }
    }
    return { focusDim: sorted[0], nextSession: undefined };
  }, [dimensionsWithScores, prog]);

  function startDaily() {
    if (!nextSession) {
      router.push('/programme/parcours');
      return;
    }
    router.push(`/programme/session/${focusDim.key}/${nextSession.id}`);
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
  }, [prog]);

  // Durée du couple depuis le quiz
  const duration = formatDuration(quizResults?.relationshipDurationMonths);

  return (
    <div className={styles.view}>
      <h1 className={styles.greet}>
        Bonjour {profile.firstName}
        <small>{formatTodayFr()}</small>
      </h1>

      <div className={styles.grid}>
        <div className={styles.col}>
          {/* Hero session du jour */}
          <div className={styles.hero}>
            <span className={styles.fragilePill}>
              {focusIsWeakest ? 'ta zone la plus fragile' : 'ta prochaine dimension'}
            </span>
            <div className={styles.anchor2}>{focusDim.label}</div>
            <h2>
              {nextSession
                ? capitalizeFirst(genderize(nextSession.title, profile))
                : 'Tu as terminé les 7 dimensions'}
            </h2>
            <p className={styles.sub}>
              {nextSession
                ? capitalizeFirst(genderize(nextSession.intro, profile))
                : 'Bravo. Tu peux rejouer n\'importe quelle session depuis ton programme.'}
            </p>
            <button type="button" className={styles.heroCta} onClick={startDaily}>
              {!nextSession
                ? 'Voir mon programme'
                : nextSession.kind === 'quiz'
                ? 'Lancer le quiz'
                : 'Commencer la session'}
            </button>
          </div>
          <p className={styles.heroCap}>
            Chaque jour, la session t&apos;emmène là où tu es le plus fragile. Quand tu
            valides un niveau, elle peut basculer sur une autre dimension.
          </p>

          {/* Météo */}
          <div className={`${styles.card} ${styles.weather}`}>
            <p>{METEO_QUESTION}</p>
            <div className={styles.wRow}>
              {METEO_OPTIONS.map((w) => (
                <button
                  key={w.key}
                  type="button"
                  className={`${styles.wChip} ${todayMeteo === w.key ? styles.sel : ''}`}
                  onClick={() => addMeteo(w.key)}
                >
                  <WeatherIcon idx={w.key} />
                  {genderize(w.label, profile)}
                </button>
              ))}
            </div>
          </div>

          {/* 7 dimensions avec vrais scores, cliquer lance directement
              la prochaine session jouable de la dimension */}
          <div className={styles.card}>
            <h3>Tes 7 dimensions</h3>
            <div className={styles.hSub}>
              Scores établis à partir de ton test. Le bouton rose marque la
              dimension à jouer aujourd&apos;hui ; les autres restent jouables
              si tu préfères.
            </div>
            {dimensionsWithScores.map((d) => {
              const pill = getLevelPill(d.score);
              const playable = program[d.key].niveaux.some((n) => n.ready);
              // Seule la dimension du jour (la plus fragile) a le bouton
              // rose : c'est celle à jouer aujourd'hui. Les autres restent
              // cliquables mais leur bouton est discret.
              const isFocus = playable && d.key === focusDim.key;
              const goPlay = () => {
                if (!playable) return;
                const next = nextSessionFor(d.key, prog[d.key]?.sessionsDone ?? []);
                if (next)
                  router.push(`/programme/session/${d.key}/${next.session.id}`);
                else router.push(`/programme/parcours#dim-${d.key}`);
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
                      ? `Lancer la prochaine session de ${d.label}`
                      : `${d.label}, bientôt disponible`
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
                      niveau {d.level} sur 10 · score {d.score}/100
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
                série
              </div>
              <div className={styles.big}>
                {streak} <span>{streak > 1 ? 'jours' : 'jour'}</span>
              </div>
            </div>
            <div className={`${styles.card} ${styles.tight} ${styles.metric}`}>
              <div className={styles.lab}>en couple depuis</div>
              <div className={styles.big}>
                {duration.value} <span>{duration.label}</span>
              </div>
            </div>
          </div>

          {/* Top 3 dimensions à renforcer, basé sur les vrais scores */}
          <div className={styles.card}>
            <h3>Tes 3 dimensions à renforcer</h3>
            <div className={styles.hSub}>Là où tes scores sont les plus bas.</div>
            {top3Fragile.map((d) => (
              <div key={d.key} className={styles.axis}>
                <span className={styles.dot} style={{ background: d.color }}></span>
                <div className={styles.body}>
                  <div className={styles.name}>{d.label}</div>
                  <div className={styles.lvl}>
                    score {d.score}/100 · niveau {d.level} sur 10
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.go}
                  onClick={() => router.push(`/programme/parcours#dim-${d.key}`)}
                >
                  voir
                </button>
              </div>
            ))}
          </div>

          {/* Mémos */}
          <div className={styles.card}>
            <h3>Mes apprentissages</h3>
            <div className={styles.hSub}>
              Tes mémos s&apos;accumulent ici, niveau après niveau.
            </div>
            <p
              style={{
                fontSize: 12.5,
                color: 'var(--ink-soft)',
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              {memoCount === 0
                ? 'Pas encore de mémo. Termine ta première session pour en gagner un.'
                : memoCount === 1
                ? '1 mémo collecté'
                : `${memoCount} mémos collectés`}
            </p>
            <button
              type="button"
              className={styles.link}
              onClick={() => router.push('/programme/apprentissages')}
              style={{ marginTop: 10 }}
            >
              Voir mes mémos
            </button>
          </div>

          {/* Les autres modules : disponibles (lien) ou verrouillés (cadenas) */}
          <div className={styles.card}>
            <h3>Les autres modules</h3>
            <div className={styles.hSub}>Déjà là ou bientôt disponibles dans MyLoveLab.</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {UPCOMING_MODULES.map((m) => {
                const available = m.href !== undefined;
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
                        {m.title}
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: 'var(--ink-soft)',
                          marginTop: 2,
                        }}
                      >
                        {m.desc}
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
                        Écouter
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
                        aria-label="Bientôt disponible"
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
                        Bientôt
                      </span>
                    )}
                  </>
                );
                return m.href !== undefined ? (
                  <Link key={m.key} href={m.href} style={rowStyle}>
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
          Bêta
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
          Envie d&apos;aller plus loin&nbsp;?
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
          MyLoveLab est en bêta : les 7 dimensions et les 70 niveaux sont disponibles
          gratuitement, et on continue de les améliorer. Inscris-toi pour être prévenu·e
          des nouveautés, et si tu as quelques minutes, ton avis nous aide énormément.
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
            S&apos;inscrire à la bêta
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
            Donner mon avis
          </a>
        </div>
      </section>
    </div>
  );
}

function WeatherIcon({ idx }: { idx: number }) {
  const icons = [
    <svg key="0" viewBox="0 0 24 24" fill="none" stroke="#E0A93B" strokeWidth="2">
      <circle cx="12" cy="12" r="4.5" />
      <path
        d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        strokeLinecap="round"
      />
    </svg>,
    <svg key="1" viewBox="0 0 24 24" fill="none" stroke="#D9A23C" strokeWidth="2">
      <circle cx="9" cy="8" r="3" />
      <path d="M9 2.5v1.5M3.5 8H5M3.6 4.1l1 1M14.4 4.1l-1 1" strokeLinecap="round" />
      <path
        d="M18 20a3 3 0 0 0 0-6 4 4 0 0 0-7.7 1A2.6 2.6 0 0 0 10 20z"
        stroke="#B6AE9F"
        strokeLinejoin="round"
      />
    </svg>,
    <svg key="2" viewBox="0 0 24 24" fill="none" stroke="#C99A2E" strokeWidth="2">
      <circle cx="8" cy="9" r="3.2" />
      <path d="M8 3.5v1.5M3.5 9H5M2.6 4.6l1 1" strokeLinecap="round" />
      <path
        d="M17.5 19a3.5 3.5 0 0 0 0-7 4.5 4.5 0 0 0-8.7 1.2A3 3 0 0 0 9 19z"
        stroke="#9AA6B0"
        strokeLinejoin="round"
      />
    </svg>,
    <svg key="3" viewBox="0 0 24 24" fill="none" stroke="#8C9AA6" strokeWidth="2">
      <path
        d="M17.5 18a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 8 18z"
        strokeLinejoin="round"
      />
    </svg>,
    <svg key="4" viewBox="0 0 24 24" fill="none" stroke="#7E8794" strokeWidth="2">
      <path
        d="M17.5 15a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 8 15z"
        strokeLinejoin="round"
      />
      <path
        d="M12 14l-2 4h3l-1.5 3.5"
        stroke="#C2683F"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>,
    <svg key="5" viewBox="0 0 24 24" fill="none" stroke="#8893A0" strokeWidth="2">
      <path
        d="M17.5 15a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 8 15z"
        strokeLinejoin="round"
      />
      <path
        d="M9 18l-1 3M13 18l-1 3M16 18l-1 3"
        stroke="#5E7E9B"
        strokeLinecap="round"
      />
    </svg>,
  ];
  return icons[idx] ?? icons[2];
}
