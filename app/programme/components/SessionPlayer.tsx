'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  Card,
  DimensionKey,
  LevelData,
  QcmCard,
  SessionData,
  UserProfile,
} from '../lib/types';
import { useProgrammeStore } from '../lib/store';
import { getDimensionMeta } from '../data/dimensions';
import { genderize } from '../lib/accord';
import { CardRenderer, type CardAnswerPayload } from './cards/CardRenderer';
import { DimensionIcon } from './DimensionIcon';
import styles from '../programme.module.css';

type Step =
  | { kind: 'intro'; isQuiz: boolean }
  | { kind: 'card'; index: number; isReview: boolean }
  | { kind: 'banner-review' }
  | { kind: 'closing' }
  | { kind: 'result'; score: number; max: number };

export function SessionPlayer({
  session,
  level,
  dimensionKey,
}: {
  session: SessionData;
  level: LevelData;
  dimensionKey: DimensionKey;
}) {
  const router = useRouter();
  const profile = useProgrammeStore((s) => s.profile);
  const markSessionFinished = useProgrammeStore((s) => s.markSessionFinished);
  const streakDays = useProgrammeStore((s) => s.streakDays);
  const dimMeta = getDimensionMeta(dimensionKey);

  const isQuiz = session.kind === 'quiz';
  const [step, setStep] = useState<Step>({ kind: 'intro', isQuiz });
  /** Cartes ratées en mode learn, à rejouer en révision */
  const [toReview, setToReview] = useState<number[]>([]);
  /** Score quiz */
  const [quizScore, setQuizScore] = useState(0);
  const [quizMax, setQuizMax] = useState(0);
  /** Carte courante : peut-on cliquer "Continuer" ? */
  const [canContinue, setCanContinue] = useState(false);
  /** Cartes capsule sont auto-validables */
  const [pendingPayload, setPendingPayload] = useState<CardAnswerPayload | null>(null);

  const cards = session.cards;
  const totalForProgress = cards.length;

  const currentCard: Card | null = useMemo(() => {
    if (step.kind !== 'card') return null;
    return cards[step.index] ?? null;
  }, [step, cards]);

  // Reset interaction state on card change
  const cardKey =
    step.kind === 'card' ? `${step.index}-${step.isReview ? 'r' : 'n'}` : step.kind;
  // (re-init via useState wouldn't trigger; use a derived key in CardRenderer wrapper below)

  function progressPct(): number {
    if (step.kind === 'intro') return 4;
    if (step.kind === 'banner-review') return 80;
    if (step.kind === 'closing') return 100;
    if (step.kind === 'result') return 100;
    if (step.kind === 'card') {
      const done = step.index + 1;
      return Math.min(100, Math.round((done / Math.max(1, totalForProgress)) * 92) + 4);
    }
    return 0;
  }

  function handleAnswered(payload: CardAnswerPayload) {
    setPendingPayload(payload);
    // Auto-advance pour capsule (déjà validée), sinon enable Continuer
    if (payload.type === 'capsule') {
      setCanContinue(true);
    } else if (payload.type === 'qcm') {
      setCanContinue(true);
    } else if (payload.type === 'multi') {
      setCanContinue(payload.picks.length > 0);
    } else if (payload.type === 'text') {
      setCanContinue(true); // texte optionnel
    } else {
      setCanContinue(true);
    }
  }

  function advance() {
    if (step.kind === 'intro') {
      // Première carte
      if (cards.length === 0) {
        finishSession();
        return;
      }
      setStep({ kind: 'card', index: 0, isReview: false });
      resetCardState();
      // Si c'est une capsule, on auto-active
      maybeAutoEnable(cards[0]);
      return;
    }

    if (step.kind === 'card') {
      // Enregistrer le résultat (QCM raté en learn → à rejouer)
      const card = cards[step.index];
      if (
        !isQuiz &&
        !step.isReview &&
        card?.type === 'qcm' &&
        pendingPayload?.type === 'qcm' &&
        pendingPayload.correct === false
      ) {
        setToReview((prev) =>
          prev.includes(step.index) ? prev : [...prev, step.index],
        );
      }

      // Quiz : compte le score
      if (isQuiz && card?.type === 'qcm' && pendingPayload?.type === 'qcm') {
        const qcm = card as QcmCard;
        const pts = qcm.score ?? 1;
        setQuizMax((m) => m + pts);
        if (pendingPayload.correct) setQuizScore((s) => s + pts);
      }
      if (isQuiz && card?.type === 'text') {
        // Le text ne compte pas au score
      }

      // Carte suivante normale
      if (step.isReview) {
        // Si on est en révision et la réponse est correcte, on retire de toReview
        // sinon on garde et on continue
        let nextReview = toReview;
        if (
          card?.type === 'qcm' &&
          pendingPayload?.type === 'qcm' &&
          pendingPayload.correct
        ) {
          nextReview = toReview.filter((i) => i !== step.index);
          setToReview(nextReview);
        }
        // Trouver la prochaine carte à réviser
        const nextIdx = nextReview.find((i) => i !== step.index);
        if (nextIdx !== undefined) {
          setStep({ kind: 'card', index: nextIdx, isReview: true });
          resetCardState();
          maybeAutoEnable(cards[nextIdx]);
        } else {
          finishSession();
        }
        return;
      }

      const nextIdx = step.index + 1;
      if (nextIdx < cards.length) {
        setStep({ kind: 'card', index: nextIdx, isReview: false });
        resetCardState();
        maybeAutoEnable(cards[nextIdx]);
        return;
      }

      // Fin des cartes principales
      if (!isQuiz && toReview.length > 0) {
        setStep({ kind: 'banner-review' });
        resetCardState();
        return;
      }

      finishSession();
      return;
    }

    if (step.kind === 'banner-review') {
      const firstReview = toReview[0];
      if (firstReview !== undefined) {
        setStep({ kind: 'card', index: firstReview, isReview: true });
        resetCardState();
        maybeAutoEnable(cards[firstReview]);
      } else {
        finishSession();
      }
      return;
    }

    if (step.kind === 'closing' || step.kind === 'result') {
      // Retour à l'accueil
      router.push('/programme');
    }
  }

  function resetCardState() {
    setCanContinue(false);
    setPendingPayload(null);
  }

  function maybeAutoEnable(card: Card | undefined) {
    if (!card) return;
    if (card.type === 'capsule') {
      // Auto-validable
      setCanContinue(true);
      setPendingPayload({ type: 'capsule' });
    }
  }

  function finishSession() {
    markSessionFinished(dimensionKey, session.id);
    if (isQuiz) {
      setStep({ kind: 'result', score: quizScore, max: quizMax });
    } else {
      setStep({ kind: 'closing' });
    }
  }

  function closeAndExit() {
    router.push('/programme');
  }

  // Anchor : "Dimension · Niveau X" format per HANDOFF
  const anchor = isQuiz
    ? `${(dimMeta?.shortLabel ?? '').toUpperCase()} · QUIZ NIVEAU ${level.n}`
    : `${(dimMeta?.shortLabel ?? '').toUpperCase()} · NIVEAU ${level.n}`;

  // Compteur "X / Y" pour les cartes (le X coloré dans la couleur dim)
  const counter =
    step.kind === 'card'
      ? { current: step.index + 1, total: cards.length }
      : null;

  return (
    <div
      className={styles.session}
      style={{ ['--d1' as string]: dimMeta?.color ?? '#E63E5C' }}
    >
      <div className={styles.sTop}>
        <div className={styles.sBar}>
          <button
            type="button"
            className={styles.sX}
            onClick={closeAndExit}
            aria-label="Fermer la session"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
          <div className={styles.sprog}>
            <i style={{ width: `${progressPct()}%` }} />
          </div>
          {counter ? (
            <span className={styles.sCount}>
              <b>{counter.current}</b> / {counter.total}
            </span>
          ) : (
            <span className={styles.sCount}></span>
          )}
        </div>
        <div className={styles.sAnchor}>{anchor}</div>
      </div>

      <div className={styles.sBody}>
        <div key={cardKey} className={styles.sInner}>
          {step.kind === 'intro' && (
            <IntroScreen
              session={session}
              level={level}
              profile={profile}
              dimensionKey={dimensionKey}
            />
          )}
          {step.kind === 'card' && currentCard && (
            <CardRenderer
              card={currentCard}
              profile={profile}
              onAnswered={handleAnswered}
            />
          )}
          {step.kind === 'banner-review' && (
            <ReviewBanner count={toReview.length} dimColor={dimMeta?.color ?? '#C2683F'} />
          )}
          {step.kind === 'closing' && (
            <ClosingScreen
              session={session}
              profile={profile}
              streakDays={streakDays}
              dimColor={dimMeta?.color ?? '#C2683F'}
            />
          )}
          {step.kind === 'result' && (
            <QuizResultScreen
              session={session}
              score={step.score}
              max={step.max}
              level={level}
              profile={profile}
            />
          )}
        </div>
      </div>

      <div className={styles.sFoot}>
        <button
          type="button"
          className={styles.next}
          disabled={
            step.kind === 'card' && !canContinue && currentCard?.type !== 'capsule'
          }
          onClick={advance}
        >
          {step.kind === 'closing' || step.kind === 'result'
            ? "Revenir à l'accueil"
            : step.kind === 'banner-review'
            ? 'Commencer la révision'
            : 'Continuer'}
        </button>
      </div>
    </div>
  );
}

function IntroScreen({
  session,
  level,
  profile,
  dimensionKey,
}: {
  session: SessionData;
  level: LevelData;
  profile: UserProfile;
  dimensionKey: DimensionKey;
}) {
  const dimMeta = getDimensionMeta(dimensionKey);
  return (
    <div className={styles.center}>
      <div
        className={styles.seal}
        aria-hidden="true"
        style={{ background: dimMeta?.tint }}
      >
        <DimensionIcon dim={dimensionKey} color={dimMeta?.deep} />
      </div>
      <p className={styles.qKicker}>
        Niveau {level.n} · session {session.id} · {session.kind === 'quiz' ? 'Quiz de validation' : 'Apprentissage'}
      </p>
      <h2>{genderize(session.title, profile)}</h2>
      <p>{genderize(session.intro, profile)}</p>
    </div>
  );
}

function ReviewBanner({ count, dimColor }: { count: number; dimColor: string }) {
  return (
    <div className={styles.center}>
      <div className={styles.seal} style={{ background: dimColor + '22' }}>
        <svg viewBox="0 0 24 24" fill="none" stroke={dimColor} strokeWidth="2">
          <path d="M3 12a9 9 0 0 1 16-5l2-2v6h-6l2-2A6 6 0 1 0 18 12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2>On revoit ensemble</h2>
      <p>
        Tu as raté {count} {count > 1 ? 'questions' : 'question'} dans la session. On les
        rejoue maintenant pour ancrer la réponse. Sans pression.
      </p>
    </div>
  );
}

function ClosingScreen({
  session,
  profile,
  streakDays,
  dimColor,
}: {
  session: SessionData;
  profile: UserProfile;
  streakDays: number;
  dimColor: string;
}) {
  return (
    <div className={styles.center}>
      <div className={styles.seal}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m5 12 5 5L20 7" strokeLinecap="round" />
        </svg>
      </div>
      <h2>Session terminée</h2>
      {session.closing && <p>{genderize(session.closing, profile)}</p>}

      <div className={styles.streakUp}>
        <svg className={styles.flame} viewBox="0 0 24 24" fill={dimColor}>
          <path d="M12 2c1 3-1 4.5-1 7 0 1.5 1 2 2 2s2-1 1.5-3c2 1.5 3.5 4 3.5 6.5A6 6 0 1 1 7 14c0-2 1-3 1.5-4.5C9 11 10 11.5 10.5 11 9 8 11 4 12 2z" />
        </svg>
        Série de {streakDays} jours
      </div>

      {session.action && (
        <div className={styles.actionDay}>
          <div className={styles.adLab}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" strokeLinecap="round" />
            </svg>
            Ton action du jour
          </div>
          <div className={styles.adTxt}>{genderize(session.action, profile)}</div>
        </div>
      )}

      {session.memo && (
        <div className={styles.memoFinal}>
          <div className={styles.tag}>{session.memo.tag}</div>
          <div className={styles.title}>{genderize(session.memo.title, profile)}</div>
          <div className={styles.blk}>
            <b>L'essentiel</b>
            <span>{genderize(session.memo.e, profile)}</span>
          </div>
          <div className={styles.blk}>
            <b>L'astuce</b>
            <span>{genderize(session.memo.a, profile)}</span>
          </div>
          <div className={styles.blk}>
            <b>Le piège</b>
            <span>{genderize(session.memo.p, profile)}</span>
          </div>
        </div>
      )}

      <div className={styles.added}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m5 12 5 5L20 7" strokeLinecap="round" />
        </svg>
        Mémo ajouté à tes apprentissages
      </div>
    </div>
  );
}

function QuizResultScreen({
  session,
  score,
  max,
  level,
  profile,
}: {
  session: SessionData;
  score: number;
  max: number;
  level: LevelData;
  profile: UserProfile;
}) {
  const passed = score >= 7;
  return (
    <div className={styles.center}>
      <div className={styles.seal} style={{ background: passed ? '#e9f5ee' : '#fbeaea' }}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke={passed ? '#3a9b6b' : '#d35b5b'}
          strokeWidth="2.5"
        >
          {passed ? (
            <path d="m5 12 5 5L20 7" strokeLinecap="round" />
          ) : (
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          )}
        </svg>
      </div>
      <h2>{passed ? 'Niveau validé' : 'Presque'}</h2>
      <div className={styles.scorebig}>
        {score} <span style={{ fontSize: 18, color: 'var(--ink-soft)' }}>/ {max}</span>
      </div>
      <p>
        {passed
          ? `Tu as validé le niveau ${level.n}. Tu peux enchaîner sur la suite ou revenir plus tard.`
          : `Il te faut 7 sur 10 pour valider. On replonge dans les sessions de ce niveau ensemble, sans pression.`}
      </p>
      {session.memo === undefined && level.recap && level.recap.length > 0 && (
        <ul className={styles.recaplist}>
          {level.recap.map((r, i) => (
            <li key={i}>{genderize(r, profile)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
