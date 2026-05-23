'use client';
import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useProgrammeStore } from '../../lib/store';
import { dimensionsMeta } from '../../data/dimensions';
import { program } from '../../lib/program';
import type { DimensionKey } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';

const WEATHERS = [
  { key: 0, label: '⟨épanouie|épanoui⟩' },
  { key: 1, label: 'sereine' },
  { key: 2, label: 'ça va' },
  { key: 3, label: 'distante' },
  { key: 4, label: 'en tension' },
  { key: 5, label: 'à plat' },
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
  const weather = useProgrammeStore((s) => s.weather);
  const setWeather = useProgrammeStore((s) => s.setWeather);
  const streakDays = useProgrammeStore((s) => s.streakDays);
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

  // La zone la plus fragile : score le plus bas, PARMI celles avec du contenu jouable
  const focusDim = useMemo(() => {
    const ready = dimensionsWithScores.filter((d) =>
      program[d.key].niveaux.some((n) => n.ready),
    );
    const sorted = [...(ready.length > 0 ? ready : dimensionsWithScores)].sort(
      (a, b) => a.score - b.score,
    );
    return sorted[0];
  }, [dimensionsWithScores]);

  const focusReadyLevel = program[focusDim.key].niveaux.find((n) => n.ready);
  const finishedIds = prog[focusDim.key]?.sessionsDone ?? [];
  const nextSession = focusReadyLevel?.sessions?.find(
    (s) => !finishedIds.includes(s.id),
  );

  function startDaily() {
    if (!nextSession) return;
    router.push(`/programme/session/${focusDim.key}/${nextSession.id}`);
  }

  // Top 3 fragile (parmi toutes les dimensions, contenu jouable ou pas)
  const top3Fragile = [...dimensionsWithScores]
    .sort((a, b) => a.score - b.score)
    .slice(0, 3);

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
            <span className={styles.fragilePill}>ta zone la plus fragile</span>
            <div className={styles.anchor2}>{focusDim.label}</div>
            <h2>
              {nextSession
                ? genderize(nextSession.title, profile)
                : 'Tout le contenu disponible est fait pour aujourd\'hui'}
            </h2>
            <p className={styles.sub}>
              {nextSession
                ? genderize(nextSession.intro, profile)
                : 'D\'autres modules arrivent bientôt — reviens pour ta prochaine session.'}
            </p>
            <button
              type="button"
              className={styles.heroCta}
              onClick={startDaily}
              disabled={!nextSession}
            >
              {nextSession?.kind === 'quiz' ? 'Lancer le quiz' : 'Commencer la session'}
            </button>
          </div>
          <p className={styles.heroCap}>
            Chaque jour, la session t&apos;emmène là où tu es le plus fragile. Quand tu
            valides un niveau, elle peut basculer sur une autre dimension.
          </p>

          {/* Météo */}
          <div className={`${styles.card} ${styles.weather}`}>
            <p>Comment tu te sens dans le couple aujourd&apos;hui, de ton côté ?</p>
            <div className={styles.wRow}>
              {WEATHERS.map((w) => (
                <button
                  key={w.key}
                  type="button"
                  className={`${styles.wChip} ${weather === w.key ? styles.sel : ''}`}
                  onClick={() => setWeather(w.key)}
                >
                  <WeatherIcon idx={w.key} />
                  {genderize(w.label, profile)}
                </button>
              ))}
            </div>
          </div>

          {/* 7 dimensions avec vrais scores */}
          <div className={styles.card}>
            <h3>Tes 7 dimensions</h3>
            <div className={styles.hSub}>
              Scores établis à partir de ton test. Ton niveau monte avec les sessions.
            </div>
            {dimensionsWithScores.map((d) => (
              <div key={d.key} className={styles.axis}>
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
                    fontWeight: 500,
                    color: d.color,
                    padding: '4px 10px',
                    borderRadius: 30,
                    background: `${d.color}1a`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {d.score >= 71
                    ? 'excellent'
                    : d.score >= 51
                      ? 'solide'
                      : d.score >= 31
                        ? 'à renforcer'
                        : 'fragile'}
                </span>
              </div>
            ))}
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
                {streakDays} <span>{streakDays > 1 ? 'jours' : 'jour'}</span>
              </div>
            </div>
            <div className={`${styles.card} ${styles.tight} ${styles.metric}`}>
              <div className={styles.lab}>en couple depuis</div>
              <div className={styles.big}>
                {duration.value} <span>{duration.label}</span>
              </div>
            </div>
          </div>

          {/* Top 3 axes à renforcer — basé sur les vrais scores */}
          <div className={styles.card}>
            <h3>Tes 3 axes à renforcer</h3>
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
                  onClick={() => router.push('/programme/parcours')}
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
              Pas encore de mémo. Termine ta première session pour en gagner un.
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
        </div>
      </div>

      {/* Bannière modules à venir */}
      <section
        style={{
          marginTop: 28,
          padding: '18px 22px',
          borderRadius: 'var(--r-md)',
          background: 'linear-gradient(160deg, rgba(230,62,92,0.06), rgba(230,62,92,0.12))',
          border: '1px solid rgba(230,62,92,0.18)',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'var(--rose)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            fontSize: 16,
          }}
          aria-hidden="true"
        >
          ✦
        </span>
        <div style={{ flex: 1, minWidth: 200 }}>
          <p style={{ fontSize: 16, fontWeight: 600, margin: 0, color: 'var(--ink)' }}>
            D&apos;autres modules arrivent
          </p>
          <p
            style={{
              fontSize: 12.5,
              color: 'var(--ink-soft)',
              margin: '4px 0 0',
              lineHeight: 1.5,
            }}
          >
            Pour cette version de test, les niveaux 1 de Communication et Intimité sont
            jouables. Les autres dimensions et niveaux suivants arrivent bientôt — tes
            retours nous aident à choisir les prochains.
          </p>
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
