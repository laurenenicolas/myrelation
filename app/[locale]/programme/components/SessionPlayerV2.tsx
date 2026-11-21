'use client';
import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  FicheCours,
  LevelV2,
  QuizQuestion,
  RappelStockage,
  SessionV2,
} from '../lib/level-types';
import { finDimensionOf } from '../lib/level-types';
import type { DimensionKey, UserProfile } from '../lib/types';
import { useProgrammeStore, effectiveStreak } from '../lib/store';
import { getMeteo } from '../lib/meteo';
import { getLevelV2 } from '../lib/v2-registry';
import { getDimensionMeta } from '../data/dimensions';
import { genderize, capitalizeFirst } from '../lib/accord';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import { localePath, pick as pickStr } from '../../../../lib/i18n';
import { ExerciseView, type ExerciseResult } from './exercises/ExerciseView';
import { DimensionIcon } from './DimensionIcon';
import { FinDimensionScreen } from './FinDimensionScreen';
import {
  trackDimensionTerminee,
  trackNiveauValide,
  trackQuizEchoue,
  trackQuizReussi,
  trackSessionTerminee,
} from '../lib/analytics';
import styles from '../programme.module.css';

const STR = {
  fr: {
    close: 'Fermer la session',
    anchor: (dim: string, n: number, session: number) =>
      `${dim.toUpperCase()} · NIVEAU ${n} · SESSION ${session} SUR 6`,
    start: 'Commencer',
    startQuiz: 'Commencer le quiz',
    next: 'Continuer',
    skip: 'Passer',
    startReview: 'Commencer la révision',
    finishSession: 'Terminer la session',
    backToProgram: 'Revenir au programme',
    backToResult: 'Revenir au résultat',
    seeResult: 'Voir mon résultat',
    introKicker: (titre: string, n: number) => `${titre} · session ${n} sur 6`,
    meteoKicker: 'Météo relationnelle',
    rappelDefault: 'Rappel express',
    exoKicker: (i: number, total: number) => `Exercice ${i} sur ${total}`,
    reviewTitle: 'On revoit ensemble',
    reviewBanner: (n: number) =>
      `Tu as raté ${n} ${n > 1 ? 'exercices' : 'exercice'} dans la session. On ${n > 1 ? 'les' : 'le'} rejoue maintenant pour ancrer la réponse. Sans pression.`,
    reviewKicker: (n: number) =>
      `On revoit ensemble · encore ${n} ${n > 1 ? 'exercices' : 'exercice'}`,
    memoAdded: 'Mémo ajouté à tes apprentissages',
    actionTitle: 'Ton action du jour',
    colon: ' :',
    trigger: 'Déclencheur',
    action: 'Action',
    variantTogether: 'Variante à deux',
    variantSolo: 'Variante solo',
    sessionDone: 'Session terminée',
    sessionDoneText: (n: number, level: number) =>
      `Session ${n} sur 6 du niveau ${level} faite. Ton mémo est rangé dans tes apprentissages, ton action du jour t'attend dans la vraie vie.`,
    streak: (n: number) => `Série de ${n} ${n > 1 ? 'jours' : 'jour'}`,
    tomorrow: 'À demain',
    quizKicker: (titre: string) => `${titre} · quiz de validation`,
    quizTitle: (n: number) => `Quiz de validation du niveau ${n}`,
    quizIntro: (total: number, seuil: number) =>
      `${total} questions, ${seuil} bonnes réponses pour valider. La correction s'affiche à la fin, pas pendant. Tu peux retenter autant de fois que tu veux.`,
    attempt: (n: number) => `Tentative ${n}`,
    passedTitle: 'Niveau validé',
    failedTitle: 'Pas encore',
    reread: 'Relire mes 5 mémos',
    retry: 'Retenter le quiz',
    yourCorrection: 'Ta correction',
    yourAnswer: (given: string) => `Ta réponse : ${given}`,
    yourAnswerWrong: (given: string, expected: string) =>
      `Ta réponse : ${given} → ${expected}`,
    memosTitle: (n: number) => `Tes 5 mémos du niveau ${n}`,
    true: 'Vrai',
    false: 'Faux',
    ficheKicker: 'Fiche de cours',
    readMore: 'En savoir plus',
    collapse: 'Réduire',
    meteoNote: "Juste pour toi, jamais bloquant. Tu peux changer d'avis ou passer.",
    savedAuto: 'Enregistrée automatiquement. Optionnelle, jamais bloquante.',
    didIt: "Je l'ai faite (optionnel)",
  },
  en: {
    close: 'Close the session',
    anchor: (dim: string, n: number, session: number) =>
      `${dim.toUpperCase()} · LEVEL ${n} · SESSION ${session} OF 6`,
    start: 'Start',
    startQuiz: 'Start the quiz',
    next: 'Continue',
    skip: 'Skip',
    startReview: 'Start the review',
    finishSession: 'Finish the session',
    backToProgram: 'Back to the program',
    backToResult: 'Back to the result',
    seeResult: 'See my result',
    introKicker: (titre: string, n: number) => `${titre} · session ${n} of 6`,
    meteoKicker: 'Relationship weather',
    rappelDefault: 'Quick recap',
    exoKicker: (i: number, total: number) => `Exercise ${i} of ${total}`,
    reviewTitle: 'Let’s review together',
    reviewBanner: (n: number) =>
      `You missed ${n} ${n > 1 ? 'exercises' : 'exercise'} in this session. We’ll replay ${n > 1 ? 'them' : 'it'} now so the answer sticks. No pressure.`,
    reviewKicker: (n: number) =>
      `Let’s review together · ${n} more ${n > 1 ? 'exercises' : 'exercise'}`,
    memoAdded: 'Memo added to your learnings',
    actionTitle: 'Your action for today',
    colon: ':',
    trigger: 'Trigger',
    action: 'Action',
    variantTogether: 'Variation for two',
    variantSolo: 'Solo variation',
    sessionDone: 'Session complete',
    sessionDoneText: (n: number, level: number) =>
      `Session ${n} of 6 in level ${level} done. Your memo is saved in your learnings, and your action for today is waiting for you in real life.`,
    streak: (n: number) => `${n}-day streak`,
    tomorrow: 'See you tomorrow',
    quizKicker: (titre: string) => `${titre} · validation quiz`,
    quizTitle: (n: number) => `Level ${n} validation quiz`,
    quizIntro: (total: number, seuil: number) =>
      `${total} questions, ${seuil} correct answers to pass. The answers show at the end, not during the quiz. You can retry as many times as you like.`,
    attempt: (n: number) => `Attempt ${n}`,
    passedTitle: 'Level passed',
    failedTitle: 'Not yet',
    reread: 'Reread my 5 memos',
    retry: 'Retry the quiz',
    yourCorrection: 'Your corrections',
    yourAnswer: (given: string) => `Your answer: ${given}`,
    yourAnswerWrong: (given: string, expected: string) =>
      `Your answer: ${given} → ${expected}`,
    memosTitle: (n: number) => `Your 5 memos from level ${n}`,
    true: 'True',
    false: 'False',
    ficheKicker: 'Lesson card',
    readMore: 'Read more',
    collapse: 'Show less',
    meteoNote: 'Just for you, never required. You can change your mind or skip.',
    savedAuto: 'Saved automatically. Optional, never required.',
    didIt: 'I did it (optional)',
  },
};

/**
 * Lecteur de session v2, moteur générique du programme.
 *
 * Joue n'importe quelle session d'un niveau JSON (schéma level-types.ts) :
 *   - sessions 1-5 : météo → rappels → fiche → exercices → mémo → action
 *   - session 6    : quiz de validation (correction à la fin, seuil 7/10,
 *                    retentatives illimitées avec ordre mélangé)
 *
 * Une session = un écran mobile first. En-tête : dimension, niveau,
 * session x sur 6, barre de progression. Le contenu (questions, options,
 * feedbacks, fiches, mémos, actions, messages) vient VERBATIM du JSON.
 */

type LearnStep =
  | { kind: 'intro' }
  | { kind: 'meteo' }
  | { kind: 'rappel'; i: number }
  | { kind: 'fiche' }
  | { kind: 'exo'; i: number }
  | { kind: 'review-banner' }
  | { kind: 'review'; i: number }
  | { kind: 'memo' }
  | { kind: 'action' }
  | { kind: 'done' };

type QuizStep =
  | { kind: 'quiz-intro' }
  | { kind: 'quiz-q'; i: number }
  | { kind: 'quiz-result' }
  | { kind: 'quiz-memos' }
  | { kind: 'fin-dimension' };

type Step = LearnStep | QuizStep;

/** Question posée pendant une tentative de quiz (options éventuellement mélangées). */
type AskedQuestion = {
  q: QuizQuestion;
  /** Pour un qcm : ordre d'affichage des options (indices d'origine) */
  optionOrder?: number[];
};

/** Trace de réponse pour l'écran de correction final. */
type QuizTrace = {
  id: string;
  enonce: string;
  given: string;
  expected: string;
  correct: boolean;
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Rend un texte de fiche en mettant en <b> les passages marqués **…**
 * dans le JSON de contenu. La mise en gras facilite le survol de lecture
 * des paragraphes longs ; le texte lui-même reste verbatim.
 */
function renderBold(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : part));
}

export function SessionPlayerV2({
  level,
  sessionNumero,
  dimensionKey,
}: {
  level: LevelV2;
  sessionNumero: number; // 1-6, 6 = quiz
  dimensionKey: DimensionKey;
}) {
  const router = useRouter();
  const locale = useLocale();
  const s = pickStr(STR, locale);
  const profile = useProgrammeStore((s) => s.profile);
  const markSessionFinished = useProgrammeStore((s) => s.markSessionFinished);
  const markLevelValidated = useProgrammeStore((s) => s.markLevelValidated);
  const setExerciseAnswer = useProgrammeStore((s) => s.setExerciseAnswer);
  const addMeteo = useProgrammeStore((s) => s.addMeteo);
  const meteoHistory = useProgrammeStore((s) => s.meteoHistory);
  // Météo déjà donnée aujourd'hui (à l'accueil ou dans une autre session)
  // → on ne la redemande pas, l'étape est sautée.
  const meteoDoneToday = meteoHistory.some(
    (m) => m.date === new Date().toISOString().slice(0, 10),
  );
  const incrementQuizAttempt = useProgrammeStore((s) => s.incrementQuizAttempt);
  const actionsDone = useProgrammeStore((s) => s.actionsDone);
  const toggleActionDone = useProgrammeStore((s) => s.toggleActionDone);
  const streakDays = useProgrammeStore((s) => s.streakDays);
  const lastSessionDate = useProgrammeStore((s) => s.lastSessionDate);
  const streak = effectiveStreak(streakDays, lastSessionDate);

  const dimMeta = getDimensionMeta(dimensionKey, locale);
  const isQuiz = sessionNumero === 6;
  const session: SessionV2 | null = isQuiz
    ? null
    : level.sessions.find((x) => x.numero === sessionNumero) ?? null;
  const sessionId = `${level.niveau}.${sessionNumero}`;

  const g = (t: string | undefined) => genderize(t, profile, locale);
  const bodyRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<Step>(
    isQuiz ? { kind: 'quiz-intro' } : { kind: 'intro' },
  );
  /** L'étape courante a-t-elle reçu une réponse (active "Continuer") ? */
  const [answered, setAnswered] = useState(false);

  /** Choix météo courant, MODIFIABLE jusqu'au "Continuer" (enregistré alors). */
  const [meteoPick, setMeteoPick] = useState<number | null>(null);

  /* ----- Révision des exercices ratés (mode learn) -----
   * Les exercices répondus faux reviennent en fin de session, rejoués
   * jusqu'à réussite avant le mémo. Les auto-positionnements (pas de
   * bonne réponse) ne sont jamais concernés. */
  const [failed, setFailed] = useState<number[]>([]);
  const lastReviewCorrect = useRef(false);
  /** Nombre maximal de passages en révision (2 par exercice raté) : au-delà,
   * la correction a été montrée deux fois, on passe au mémo plutôt que de
   * tourner en boucle. */
  const reviewCap = useRef(0);
  /** Compteur pour forcer le re-montage quand on rejoue le même exercice */
  const [reviewRound, setReviewRound] = useState(0);

  /* ----- État quiz ----- */
  const [asked, setAsked] = useState<AskedQuestion[]>(() =>
    level.quiz.questions.map((q) => ({ q })),
  );
  const [quizTraces, setQuizTraces] = useState<QuizTrace[]>([]);
  const [quizScore, setQuizScore] = useState(0);
  const [attemptNumber, setAttemptNumber] = useState(1);

  const learnTotal = session
    ? 1 + session.rappels.length + 1 + session.exercices.length + 2
    : 0;

  function progressPct(): number {
    if (step.kind === 'intro' || step.kind === 'quiz-intro') return 3;
    if (step.kind === 'done' || step.kind === 'quiz-result') return 100;
    if (step.kind === 'quiz-memos') return 100;
    let done = 0;
    if (session) {
      if (step.kind === 'meteo') done = 1;
      else if (step.kind === 'rappel') done = 2 + step.i;
      else if (step.kind === 'fiche') done = 2 + session.rappels.length;
      else if (step.kind === 'exo') done = 3 + session.rappels.length + step.i;
      else if (step.kind === 'review-banner' || step.kind === 'review')
        done = learnTotal - 1;
      else if (step.kind === 'memo') done = learnTotal - 1;
      else if (step.kind === 'action') done = learnTotal;
      return Math.min(100, Math.round((done / (learnTotal + 1)) * 100));
    }
    if (step.kind === 'quiz-q') {
      return Math.min(100, Math.round(((step.i + 1) / asked.length) * 96));
    }
    return 0;
  }

  function scrollTop() {
    bodyRef.current?.scrollTo({ top: 0 });
  }

  function handleExerciseAnswered(
    id: string,
    r: ExerciseResult,
    opts?: { exoIndex?: number; isReview?: boolean },
  ) {
    setExerciseAnswer(id, r.value);
    // Exercice raté en première passe → à rejouer en fin de session
    if (opts?.exoIndex !== undefined && !opts.isReview && r.correct === false) {
      const idx = opts.exoIndex;
      setFailed((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    }
    if (opts?.isReview) {
      lastReviewCorrect.current = r.correct === true;
    }
    setAnswered(true);
  }

  /**
   * En quiz, la sélection reste MODIFIABLE jusqu'au "Continuer" : chaque
   * clic ré-émet la réponse, on ne garde que la dernière (bufferisée ici),
   * appliquée au score au moment d'avancer.
   */
  const pendingQuiz = useRef<{ index: number; result: ExerciseResult } | null>(null);

  function handleQuizAnswered(idx: number, r: ExerciseResult) {
    pendingQuiz.current = { index: idx, result: r };
    setAnswered(true);
  }

  /** Applique la dernière réponse de la question courante. Renvoie le delta de score. */
  function commitQuizAnswer(): number {
    const p = pendingQuiz.current;
    if (!p) return 0;
    pendingQuiz.current = null;
    const item = asked[p.index];
    setExerciseAnswer(item.q.id, p.result.value);
    const correct = p.result.correct === true;
    if (correct) setQuizScore((s) => s + 1);

    // Trace pour la correction finale
    let enonce: string;
    let given: string;
    let expected: string;
    if (item.q.type === 'vrai_faux') {
      enonce = item.q.affirmation;
      given = (p.result.value as boolean) ? s.true : s.false;
      expected = item.q.bonneReponse ? s.true : s.false;
    } else {
      enonce = item.q.question;
      // value est un index dans l'ordre AFFICHÉ ; remap vers l'original
      const shownIdx = p.result.value as number;
      const origIdx = item.optionOrder ? item.optionOrder[shownIdx] : shownIdx;
      given = item.q.options[origIdx];
      expected = item.q.options[item.q.bonneReponse];
    }
    setQuizTraces((t) => [
      ...t,
      { id: item.q.id, enonce, given, expected, correct },
    ]);
    return correct ? 1 : 0;
  }

  function finishLearnSession() {
    markSessionFinished(dimensionKey, sessionId);
    trackSessionTerminee(dimensionKey, level.niveau, sessionNumero);
    setStep({ kind: 'done' });
    setAnswered(false);
    scrollTop();
  }

  function finishQuiz(finalScore: number) {
    const passed = finalScore >= level.quiz.seuil;
    incrementQuizAttempt(level.id);
    if (passed) {
      markSessionFinished(dimensionKey, sessionId);
      markLevelValidated(dimensionKey, level.niveau);
      trackQuizReussi(dimensionKey, level.niveau, finalScore);
      trackNiveauValide(dimensionKey, level.niveau);
      if (level.niveau === 10) trackDimensionTerminee(dimensionKey);
    } else {
      trackQuizEchoue(dimensionKey, level.niveau, finalScore);
    }
    // Niveau 10 validé → l'écran de fin de dimension remplace le message
    // de validation (diplôme, collection, pont vers la suite).
    if (passed && finDimensionOf(level)) {
      setStep({ kind: 'fin-dimension' });
    } else {
      setStep({ kind: 'quiz-result' });
    }
    setAnswered(false);
    scrollTop();
  }

  /** Nouvelle tentative : questions ET options dans un ordre mélangé. */
  function retryQuiz() {
    const reshuffled: AskedQuestion[] = shuffle(level.quiz.questions).map((q) => {
      if (q.type === 'qcm') {
        return { q, optionOrder: shuffle(q.options.map((_, i) => i)) };
      }
      return { q };
    });
    setAsked(reshuffled);
    setQuizTraces([]);
    setQuizScore(0);
    pendingQuiz.current = null;
    setAttemptNumber((n) => n + 1);
    setStep({ kind: 'quiz-q', i: 0 });
    setAnswered(false);
    scrollTop();
  }

  function advance() {
    setAnswered(false);
    scrollTop();

    if (session) {
      switch (step.kind) {
        case 'intro':
          // Météo déjà renseignée aujourd'hui → directement au contenu.
          setStep(
            meteoDoneToday
              ? session.rappels.length > 0
                ? { kind: 'rappel', i: 0 }
                : { kind: 'fiche' }
              : { kind: 'meteo' },
          );
          return;
        case 'meteo':
          // On n'enregistre la météo qu'en quittant l'étape : le choix
          // reste modifiable tant qu'on est dessus.
          if (meteoPick !== null) addMeteo(meteoPick);
          setStep(
            session.rappels.length > 0 ? { kind: 'rappel', i: 0 } : { kind: 'fiche' },
          );
          return;
        case 'rappel':
          if (step.i + 1 < session.rappels.length)
            setStep({ kind: 'rappel', i: step.i + 1 });
          else setStep({ kind: 'fiche' });
          return;
        case 'fiche':
          setStep({ kind: 'exo', i: 0 });
          return;
        case 'exo':
          if (step.i + 1 < session.exercices.length)
            setStep({ kind: 'exo', i: step.i + 1 });
          else if (failed.length > 0) setStep({ kind: 'review-banner' });
          else setStep({ kind: 'memo' });
          return;
        case 'review-banner':
          reviewCap.current = failed.length * 2;
          setStep({ kind: 'review', i: failed[0] });
          setReviewRound((r) => r + 1);
          return;
        case 'review': {
          // Réussi → on retire de la liste ; raté → on le garde pour plus tard
          const remaining = lastReviewCorrect.current
            ? failed.filter((x) => x !== step.i)
            : failed;
          setFailed(remaining);
          if (remaining.length === 0 || reviewRound >= reviewCap.current) {
            setStep({ kind: 'memo' });
            return;
          }
          // Prochain exercice à revoir : un autre que le courant si possible
          const next = remaining.find((x) => x !== step.i) ?? remaining[0];
          setStep({ kind: 'review', i: next });
          setReviewRound((r) => r + 1);
          return;
        }
        case 'memo':
          setStep({ kind: 'action' });
          return;
        case 'action':
          finishLearnSession();
          return;
        case 'done':
          router.push(localePath(locale, '/programme'));
          return;
      }
    }

    switch (step.kind) {
      case 'quiz-intro':
        setStep({ kind: 'quiz-q', i: 0 });
        return;
      case 'quiz-q': {
        // Applique la dernière réponse choisie (modifiable jusqu'ici)
        const delta = commitQuizAnswer();
        if (step.i + 1 < asked.length) setStep({ kind: 'quiz-q', i: step.i + 1 });
        else finishQuiz(quizScore + delta);
        return;
      }
      case 'quiz-result':
        router.push(localePath(locale, '/programme'));
        return;
      case 'quiz-memos':
        setStep({ kind: 'quiz-result' });
        return;
    }
  }

  function closeAndExit() {
    router.push(localePath(locale, '/programme'));
  }

  const anchor = s.anchor(dimMeta?.shortLabel ?? '', level.niveau, sessionNumero);

  /** Le bouton "Continuer" est-il actif ? */
  const canContinue = (() => {
    switch (step.kind) {
      case 'intro':
      case 'quiz-intro':
      case 'fiche':
      case 'memo':
      case 'action':
      case 'done':
      case 'quiz-result':
      case 'quiz-memos':
        return true;
      case 'meteo':
        return true; // jamais bloquante : "passer" = continuer sans choisir
      case 'rappel':
      case 'exo':
      case 'review':
      case 'quiz-q':
        return answered;
      default:
        return true;
    }
  })();

  const footLabel = (() => {
    switch (step.kind) {
      case 'intro':
        return s.start;
      case 'quiz-intro':
        return s.startQuiz;
      case 'meteo':
        return answered ? s.next : s.skip;
      case 'review-banner':
        return s.startReview;
      case 'action':
        return s.finishSession;
      case 'done':
      case 'quiz-result':
        return s.backToProgram;
      case 'quiz-memos':
        return s.backToResult;
      case 'quiz-q':
        return step.i + 1 === asked.length ? s.seeResult : s.next;
      default:
        return s.next;
    }
  })();

  const passed = quizScore >= level.quiz.seuil;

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
            aria-label={s.close}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
          <div className={styles.sprog}>
            <i style={{ width: `${progressPct()}%` }} />
          </div>
          {step.kind === 'quiz-q' ? (
            <span className={styles.sCount}>
              <b>{step.i + 1}</b> / {asked.length}
            </span>
          ) : (
            <span className={styles.sCount}></span>
          )}
        </div>
        <div className={styles.sAnchor}>{anchor}</div>
      </div>

      <div className={styles.sBody} ref={bodyRef}>
        <div
          key={JSON.stringify(step) + attemptNumber + '-' + reviewRound}
          className={styles.sInner}
        >
          {/* ------------------- Sessions d'apprentissage ------------------- */}

          {session && step.kind === 'intro' && (
            <div className={styles.center}>
              <div
                className={styles.seal}
                aria-hidden="true"
                style={{ background: dimMeta?.tint }}
              >
                <DimensionIcon dim={dimensionKey} color={dimMeta?.deep} />
              </div>
              <p className={styles.qKicker}>
                {s.introKicker(capitalizeFirst(level.titre), sessionNumero)}
              </p>
              <h2>{capitalizeFirst(g(session.titre))}</h2>
              <p>{capitalizeFirst(g(session.fiche.titre))}</p>
            </div>
          )}

          {session && step.kind === 'meteo' && (
            <div>
              <p className={styles.qKicker}>{s.meteoKicker}</p>
              <h2 className={styles.q}>{getMeteo(locale).question}</h2>
              <MeteoPicker
                pick={meteoPick}
                profile={profile}
                onPick={(i) => {
                  setMeteoPick(i);
                  setAnswered(true);
                }}
              />
            </div>
          )}

          {session && step.kind === 'rappel' && (
            <div>
              <p className={styles.qKicker}>
                {session.rappels[step.i].kicker ??
                  session.rappelsTitre ??
                  s.rappelDefault}
              </p>
              {session.rappels[step.i].rappelStockage && (
                <StoredAnswerRecall
                  level={level}
                  spec={session.rappels[step.i].rappelStockage!}
                  g={g}
                  boxStyle={{ marginTop: 0, marginBottom: 16 }}
                />
              )}
              <ExerciseView
                exercice={session.rappels[step.i]}
                profile={profile}
                onAnswered={(r) =>
                  handleExerciseAnswered(session.rappels[step.i].id, r)
                }
              />
            </div>
          )}

          {session && step.kind === 'fiche' && (
            <FicheView fiche={session.fiche} g={g} />
          )}

          {session && step.kind === 'exo' && (
            <div>
              <p className={styles.qKicker}>
                {session.exercices[step.i].kicker ??
                  s.exoKicker(step.i + 1, session.exercices.length)}
              </p>
              {session.exercices[step.i].rappelStockage && (
                <StoredAnswerRecall
                  level={level}
                  spec={session.exercices[step.i].rappelStockage!}
                  g={g}
                  boxStyle={{ marginTop: 0, marginBottom: 16 }}
                />
              )}
              <ExerciseView
                exercice={session.exercices[step.i]}
                profile={profile}
                onAnswered={(r) =>
                  handleExerciseAnswered(session.exercices[step.i].id, r, {
                    exoIndex: step.i,
                  })
                }
              />
            </div>
          )}

          {session && step.kind === 'review-banner' && (
            <div className={styles.center}>
              <div
                className={styles.seal}
                style={{ background: (dimMeta?.color ?? '#C2683F') + '22' }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={dimMeta?.deep ?? '#C2683F'}
                  strokeWidth="2"
                >
                  <path
                    d="M3 12a9 9 0 0 1 16-5l2-2v6h-6l2-2A6 6 0 1 0 18 12"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h2>{s.reviewTitle}</h2>
              <p>{s.reviewBanner(failed.length)}</p>
            </div>
          )}

          {session && step.kind === 'review' && (
            <div>
              <p className={styles.qKicker}>{s.reviewKicker(failed.length)}</p>
              <ExerciseView
                exercice={session.exercices[step.i]}
                profile={profile}
                onAnswered={(r) =>
                  handleExerciseAnswered(session.exercices[step.i].id, r, {
                    isReview: true,
                  })
                }
              />
            </div>
          )}

          {session && step.kind === 'memo' && (
            <div className={styles.center}>
              <div className={styles.memoFinal}>
                <div className={styles.tag}>{session.memo.id}</div>
                <div className={styles.blk}>
                  <span>{g(session.memo.texte)}</span>
                </div>
              </div>
              <div className={styles.added}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="m5 12 5 5L20 7" strokeLinecap="round" />
                </svg>
                {s.memoAdded}
              </div>
            </div>
          )}

          {session && step.kind === 'action' && (
            <div>
              <div className={styles.actionDay} style={{ maxWidth: 'none', margin: 0 }}>
                <div className={styles.adLab}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" strokeLinecap="round" />
                  </svg>
                  {s.actionTitle}
                </div>
                <div className={styles.adTxt}>
                  <b>{s.trigger}{s.colon}</b> {capitalizeFirst(g(session.action.declencheur))}
                </div>
                <div className={styles.adTxt} style={{ whiteSpace: 'pre-line' }}>
                  <b>{s.action}{s.colon}</b> {capitalizeFirst(g(session.action.action))}
                </div>
                <div className={styles.adTxt}>
                  <b>{session.action.varianteLabel ?? s.variantTogether}{s.colon}</b>{' '}
                  {capitalizeFirst(g(session.action.variante))}
                </div>
                {session.action.varianteBis && (
                  <div className={styles.adTxt}>
                    <b>{session.action.varianteBisLabel ?? s.variantSolo}{s.colon}</b>{' '}
                    {capitalizeFirst(g(session.action.varianteBis))}
                  </div>
                )}
              </div>
              {session.action.rappelStockage && (
                <StoredAnswerRecall
                  level={level}
                  spec={session.action.rappelStockage}
                  g={g}
                />
              )}
              {session.action.saisie && <ActionSaisie spec={session.action.saisie} />}
              <ActionDoneToggle
                id={`${level.id}.S${sessionNumero}`}
                done={actionsDone.includes(`${level.id}.S${sessionNumero}`)}
                onToggle={toggleActionDone}
              />
            </div>
          )}

          {session && step.kind === 'done' && (
            <div className={styles.center}>
              <div className={styles.seal}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m5 12 5 5L20 7" strokeLinecap="round" />
                </svg>
              </div>
              <h2>{s.sessionDone}</h2>
              <p>{s.sessionDoneText(sessionNumero, level.niveau)}</p>
              <div className={styles.streakUp}>
                <svg className={styles.flame} viewBox="0 0 24 24" fill={dimMeta?.color ?? '#C2683F'}>
                  <path d="M12 2c1 3-1 4.5-1 7 0 1.5 1 2 2 2s2-1 1.5-3c2 1.5 3.5 4 3.5 6.5A6 6 0 1 1 7 14c0-2 1-3 1.5-4.5C9 11 10 11.5 10.5 11 9 8 11 4 12 2z" />
                </svg>
                {s.streak(streak)}
              </div>
              {session.aDemain && (
                <div
                  style={{
                    marginTop: 20,
                    padding: '14px 18px',
                    background: '#fff',
                    border: '1px solid rgba(42,36,34,0.09)',
                    borderRadius: 14,
                    maxWidth: 420,
                    textAlign: 'left',
                  }}
                >
                  <p
                    style={{
                      fontSize: 10.5,
                      textTransform: 'uppercase',
                      letterSpacing: '0.14em',
                      fontWeight: 700,
                      color: 'var(--d1, #E63E5C)',
                      margin: '0 0 6px',
                    }}
                  >
                    {s.tomorrow}
                  </p>
                  <p style={{ fontSize: 14, lineHeight: 1.55, margin: 0 }}>
                    {g(session.aDemain)}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ------------------------- Quiz (session 6) ------------------------- */}

          {isQuiz && step.kind === 'quiz-intro' && (
            <div className={styles.center}>
              <div className={styles.seal} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 11l3 3 8-8M20 12a8 8 0 1 1-8-8" strokeLinecap="round" />
                </svg>
              </div>
              <p className={styles.qKicker}>
                {s.quizKicker(capitalizeFirst(level.titre))}
              </p>
              <h2>{s.quizTitle(level.niveau)}</h2>
              <p>{s.quizIntro(asked.length, level.quiz.seuil)}</p>
              {attemptNumber > 1 && (
                <p className={styles.microNote}>{s.attempt(attemptNumber)}</p>
              )}
            </div>
          )}

          {isQuiz && step.kind === 'quiz-q' && (
            <QuizQuestionView
              key={`${attemptNumber}-${step.i}`}
              item={asked[step.i]}
              profile={profile}
              onAnswered={(r) => handleQuizAnswered(step.i, r)}
            />
          )}

          {isQuiz && step.kind === 'quiz-result' && (
            <div className={styles.center}>
              <div
                className={styles.seal}
                style={{ background: passed ? '#e9f5ee' : '#fbeaea' }}
              >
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
              <h2>{passed ? s.passedTitle : s.failedTitle}</h2>
              <div className={styles.scorebig}>
                {quizScore}{' '}
                <span style={{ fontSize: 18, color: 'var(--ink-soft)' }}>
                  / {asked.length}
                </span>
              </div>
              <p>{g(passed ? level.quiz.messageValidation : level.quiz.messageEchec)}</p>

              {!passed && (
                <div className={styles.dual}>
                  <button
                    type="button"
                    className={styles.btnPrimary}
                    onClick={() => {
                      setStep({ kind: 'quiz-memos' });
                      scrollTop();
                    }}
                  >
                    {s.reread}
                  </button>
                  <button type="button" className={styles.btnGhost} onClick={retryQuiz}>
                    {s.retry}
                  </button>
                </div>
              )}

              {/* Correction détaillée, à la fin seulement */}
              <div style={{ width: '100%', maxWidth: 480, marginTop: 22, textAlign: 'left' }}>
                <p className={styles.qKicker}>{s.yourCorrection}</p>
                {quizTraces.map((t) => (
                  <div
                    key={t.id}
                    className={`${styles.opt} ${t.correct ? styles.good : styles.bad}`}
                    style={{ cursor: 'default' }}
                  >
                    <span style={{ fontSize: 12.5 }}>{g(t.enonce)}</span>
                    <span
                      style={{ display: 'block', fontSize: 11.5, marginTop: 4, opacity: 0.85 }}
                    >
                      {t.correct
                        ? s.yourAnswer(g(t.given))
                        : s.yourAnswerWrong(g(t.given), g(t.expected))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isQuiz && step.kind === 'fin-dimension' && finDimensionOf(level) && (
            <FinDimensionScreen
              spec={finDimensionOf(level)!}
              dimensionKey={dimensionKey}
            />
          )}

          {isQuiz && step.kind === 'quiz-memos' && (
            <div>
              <p className={styles.qKicker}>{s.memosTitle(level.niveau)}</p>
              {level.sessions.map((x) => (
                <div
                  key={x.memo.id}
                  className={styles.memoFinal}
                  style={{ maxWidth: 'none', margin: '0 0 14px', transform: 'none' }}
                >
                  <div className={styles.tag}>{x.memo.id}</div>
                  <div className={styles.blk}>
                    <span>{g(x.memo.texte)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pendant un exercice, l'action est le bouton « Valider ma réponse » de
          l'exercice : on n'empile pas un second bouton gris « Continuer ». */}
      {step.kind !== 'fin-dimension' &&
        !((step.kind === 'exo' || step.kind === 'review' || step.kind === 'rappel') && !answered) && (
        <div className={styles.sFoot}>
          <button
            type="button"
            className={styles.next}
            disabled={!canContinue}
            onClick={advance}
          >
            {footLabel}
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Fiche de cours, version condensée par défaut, "En savoir plus" déplie
 * le contenu complet (verbatim). Si pas de résumé, contenu complet direct.
 * -------------------------------------------------------------------------*/

function FicheView({
  fiche,
  g,
}: {
  fiche: FicheCours;
  g: (t: string | undefined) => string;
}) {
  const s = pickStr(STR, useLocale());
  const [expanded, setExpanded] = useState(false);
  const hasResume = Boolean(fiche.resume);
  const showFull = !hasResume || expanded;

  // Note : les sources scientifiques (fiche.source) restent dans les
  // données mais ne sont plus affichées ici, une rubrique dédiée du
  // site les regroupera. La fiche parle avec la voix de MyLoveLab.
  return (
    <div>
      <p className={styles.qKicker}>{s.ficheKicker}</p>
      <h2 className={styles.q}>{capitalizeFirst(g(fiche.titre))}</h2>
      <div className={styles.capsule}>
        {!showFull && fiche.resume && (
          <>
            <p style={{ margin: 0 }}>{renderBold(g(fiche.resume))}</p>
            <ExpandLink label={s.readMore} down onClick={() => setExpanded(true)} />
          </>
        )}
        {showFull && (
          <>
            {fiche.contenu.split('\n\n').map((para, i) => (
              <p key={i} style={{ margin: i === 0 ? 0 : '12px 0 0' }}>
                {renderBold(g(para))}
              </p>
            ))}
            {hasResume && (
              <ExpandLink label={s.collapse} onClick={() => setExpanded(false)} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** Lien d'expansion bien visible : rose, souligné, avec chevron. */
function ExpandLink({
  label,
  down = false,
  onClick,
}: {
  label: string;
  down?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        marginTop: 14,
        padding: 0,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontFamily: 'inherit',
        fontSize: 14,
        fontWeight: 600,
        color: '#E63E5C',
        textDecoration: 'underline',
        textUnderlineOffset: 3,
      }}
    >
      {label}
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ transform: down ? 'none' : 'rotate(180deg)' }}
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
  );
}

/* ---------------------------------------------------------------------------
 * Météo relationnelle, jamais bloquante. Mêmes options (libellés, ordre,
 * clés) que les chips de l'accueil : source commune lib/meteo.ts.
 * -------------------------------------------------------------------------*/

function MeteoPicker({
  pick,
  profile,
  onPick,
}: {
  pick: number | null;
  profile: UserProfile;
  onPick: (i: number) => void;
}) {
  const locale = useLocale();
  const s = pickStr(STR, locale);
  return (
    <div>
      {getMeteo(locale).options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          className={`${styles.opt} ${pick === opt.key ? styles.pick : ''}`}
          onClick={() => onPick(opt.key)}
        >
          {capitalizeFirst(genderize(opt.label, profile, locale))}
        </button>
      ))}
      <p className={styles.microNote}>{s.meteoNote}</p>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Question de quiz (feedback masqué, options éventuellement mélangées)
 * -------------------------------------------------------------------------*/

function QuizQuestionView({
  item,
  profile,
  onAnswered,
}: {
  item: AskedQuestion;
  profile: UserProfile;
  onAnswered: (r: ExerciseResult) => void;
}) {
  // Question avec options réordonnées pour l'affichage (retentatives)
  const displayed = useMemo(() => {
    if (item.q.type === 'qcm' && item.optionOrder) {
      const q = item.q;
      const order = item.optionOrder;
      return {
        ...q,
        options: order.map((oi) => q.options[oi]),
        bonneReponse: order.indexOf(q.bonneReponse),
      };
    }
    return item.q;
  }, [item]);

  return (
    <ExerciseView
      exercice={displayed}
      profile={profile}
      hideFeedback
      onAnswered={onAnswered}
    />
  );
}

/* ---------------------------------------------------------------------------
 * Rappel d'une réponse stockée ("l'app te le remontre"), composant
 * prédiction, spécifié au niveau ATT.1. Retrouve l'exercice par son
 * identifiant stable dans le niveau courant et affiche l'option choisie.
 * Repli gracieux : rien ne s'affiche si la réponse n'existe pas, le texte
 * verbatim de l'action suffit alors.
 * -------------------------------------------------------------------------*/

function StoredAnswerRecall({
  level,
  spec,
  g,
  boxStyle,
}: {
  level: LevelV2;
  spec: RappelStockage;
  g: (t: string | undefined) => string;
  boxStyle?: React.CSSProperties;
}) {
  const locale = useLocale();
  const exerciseAnswers = useProgrammeStore((s) => s.exerciseAnswers);
  const stored = exerciseAnswers[spec.exerciceId];

  let label: string | null = null;
  if (
    typeof stored === 'string' &&
    stored !== 'autre' &&
    stored.trim().length > 0
  ) {
    // Saisie libre (ex : prédiction écrite en fin de niveau précédent)
    label = stored;
  } else {
    // Recherche dans tous les niveaux de la dimension : les fils rouges
    // (ex : ATT.1.S1.E5) sont remontrés dans des niveaux ultérieurs.
    const dimLevels: LevelV2[] = [];
    for (let n = 1; n <= 10; n++) {
      const l = getLevelV2(level.dimension as DimensionKey, n, locale);
      if (l) dimLevels.push(l);
    }
    for (const lvl of dimLevels) {
      for (const s of lvl.sessions) {
        for (const e of [...s.rappels, ...s.exercices]) {
          if (e.id !== spec.exerciceId) continue;
          if (e.type === 'auto_positionnement' || e.type === 'qcm') {
            if (typeof stored === 'number' && e.options[stored] !== undefined) {
              label = e.options[stored];
            } else if (
              stored === 'autre' &&
              e.type === 'auto_positionnement' &&
              e.autre
            ) {
              label = e.autre.label;
            }
          }
        }
      }
    }
  }
  const repli = !label ? spec.repli ?? null : null;
  if (!label && !repli) return null;

  return (
    <div
      style={{
        marginTop: 14,
        padding: '14px 16px',
        background: '#fff',
        border: '1px solid rgba(42,36,34,0.1)',
        borderLeft: '3px solid var(--d1, #E63E5C)',
        borderRadius: 12,
        ...boxStyle,
      }}
    >
      <p
        style={{
          fontSize: 10.5,
          textTransform: 'uppercase',
          letterSpacing: '0.14em',
          fontWeight: 700,
          color: '#9A9088',
          margin: '0 0 6px',
        }}
      >
        {spec.etiquette}
      </p>
      <p
        style={{
          fontSize: 14.5,
          margin: 0,
          fontStyle: repli ? 'italic' : 'normal',
          color: repli ? '#6B6259' : undefined,
        }}
      >
        {g(label ?? repli ?? '')}
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Saisie libre de l'action (prédiction), stockée durablement sous son
 * identifiant stable, enregistrée à la frappe, jamais bloquante.
 * -------------------------------------------------------------------------*/

function ActionSaisie({
  spec,
}: {
  spec: { id: string; etiquette: string; placeholder?: string };
}) {
  const s = pickStr(STR, useLocale());
  const exerciseAnswers = useProgrammeStore((s) => s.exerciseAnswers);
  const setExerciseAnswer = useProgrammeStore((s) => s.setExerciseAnswer);
  const stored = exerciseAnswers[spec.id];
  const [text, setText] = useState(typeof stored === 'string' ? stored : '');

  return (
    <div style={{ marginTop: 14 }}>
      <p
        style={{
          fontSize: 10.5,
          textTransform: 'uppercase',
          letterSpacing: '0.14em',
          fontWeight: 700,
          color: '#9A9088',
          margin: '0 0 8px',
        }}
      >
        {spec.etiquette}
      </p>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setExerciseAnswer(spec.id, e.target.value);
        }}
        placeholder={spec.placeholder}
        rows={3}
        style={{
          width: '100%',
          padding: '12px 14px',
          fontSize: 14.5,
          fontFamily: 'inherit',
          lineHeight: 1.5,
          color: 'inherit',
          background: '#fff',
          border: '1.5px solid rgba(42,36,34,0.14)',
          borderRadius: 12,
          outline: 'none',
          resize: 'vertical',
        }}
      />
      <p className={styles.microNote}>{s.savedAuto}</p>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Case "faite" de l'action du jour, optionnelle, non bloquante
 * -------------------------------------------------------------------------*/

function ActionDoneToggle({
  id,
  done,
  onToggle,
}: {
  id: string;
  done: boolean;
  onToggle: (id: string) => void;
}) {
  const s = pickStr(STR, useLocale());
  return (
    <button
      type="button"
      className={`${styles.commit} ${done ? styles.on : ''}`}
      style={{ marginTop: 14 }}
      onClick={() => onToggle(id)}
    >
      <span className={styles.box}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="m5 12 5 5L20 7" strokeLinecap="round" />
        </svg>
      </span>
      <span>{s.didIt}</span>
    </button>
  );
}
