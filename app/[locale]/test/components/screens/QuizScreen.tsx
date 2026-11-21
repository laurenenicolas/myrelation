'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuizStore } from '../../lib/store';
import { designSystem, getQuizData } from '../../lib/quiz-data';
import type { Answer, Question, Block, AdaptiveBranch } from '../../lib/types';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../../lib/i18n';
import { QuestionRenderer } from '../questions/QuestionRenderer';
import { QuizProgress } from '../QuizProgress';
import { QuizHeader } from '../QuizHeader';

const STR = {
  fr: {
    done: 'Test terminé.',
    previous: '← Précédent',
    seeResults: 'Voir mes résultats',
    next: 'Continuer',
    nextArrow: 'Continuer →',
    continueNow: 'Continuer maintenant',
    waitingAria: 'En attente de réponse',
    waiting: 'En attente…',
  },
  en: {
    done: 'Test complete.',
    previous: '← Previous',
    seeResults: 'See my results',
    next: 'Continue',
    nextArrow: 'Continue →',
    continueNow: 'Continue now',
    waitingAria: 'Waiting for an answer',
    waiting: 'Waiting…',
  },
};

function findBlockForQuestion(
  qid: string,
  blocks: Block[],
  adaptiveBranches: Record<string, AdaptiveBranch>,
) {
  for (const b of blocks) {
    if (b.questions.some((q) => q.id === qid)) return b;
  }
  const branch = adaptiveBranches[qid];
  if (branch?.insert_after) {
    for (const b of blocks) {
      if (b.questions.some((q) => q.id === branch.insert_after)) return b;
    }
  }
  return null;
}

const AUTO_ADVANCE_CHOICE_MS = 450;
const AUTO_ADVANCE_SLIDER_MS = 1200;

export function QuizScreen() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const { blocks, adaptiveBranches, getQuestionById } = getQuizData(locale);
  const sequence = useQuizStore((s) => s.sequence);
  const cursor = useQuizStore((s) => s.cursor);
  const answers = useQuizStore((s) => s.answers);
  const answerCurrent = useQuizStore((s) => s.answerCurrent);
  const goNext = useQuizStore((s) => s.goNext);
  const goBack = useQuizStore((s) => s.goBack);

  const currentId = sequence[cursor];
  const question = useMemo<Question | undefined>(
    () => (currentId ? getQuestionById(currentId) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentId, locale],
  );
  const block = useMemo(
    () => (currentId ? findBlockForQuestion(currentId, blocks, adaptiveBranches) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentId, locale],
  );

  // Auto-advance interaction counter: increments each time the user answers
  // on a single-answer question type. We reset on question change.
  const [interactionTick, setInteractionTick] = useState(0);
  const lastCursorRef = useRef<number>(cursor);

  useEffect(() => {
    if (lastCursorRef.current !== cursor) {
      lastCursorRef.current = cursor;
      setInteractionTick(0);
      // Scroll en haut pour que la nouvelle question soit visible
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    }
  }, [cursor]);

  const handleAnswer = (a: Omit<Answer, 'answeredAt' | 'questionId'>) => {
    answerCurrent(a);
    if (
      question &&
      (question.type === 'choice' ||
        (question.type === 'slider' && a.touched))
    ) {
      setInteractionTick((t) => t + 1);
    }
  };

  // Auto-advance timer
  useEffect(() => {
    if (!question || interactionTick === 0) return;
    if (!currentId) return;
    const current = answers[currentId];
    if (!current) return;
    if (question.type === 'choice') {
      const t = setTimeout(() => goNext(), AUTO_ADVANCE_CHOICE_MS);
      return () => clearTimeout(t);
    }
    if (question.type === 'slider' && current.touched) {
      const t = setTimeout(() => goNext(), AUTO_ADVANCE_SLIDER_MS);
      return () => clearTimeout(t);
    }
    return;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interactionTick, currentId]);

  if (!question || !block) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <p className="text-[#5A5A5A]">{s.done}</p>
      </div>
    );
  }

  const blockColor =
    designSystem.block_colors[block.color_ref] ?? designSystem.accent_primary;
  const current = answers[currentId];

  const requiresInteraction = question.requires_interaction === true;
  const isOptional = question.required === false;
  const isAnswered =
    isOptional ||
    (current !== undefined && (!requiresInteraction || current.touched === true));
  const isLast = cursor === sequence.length - 1;

  const isRedFlagsBlock = block.id === 'block_red_flags';
  const isFirstOfBlock = block.questions[0]?.id === currentId;

  // For these question types, the user manually validates with Continue.
  const showContinueAlways =
    question.type === 'multi_select' ||
    question.type === 'multi_select_scenario' ||
    question.type === 'rank_priorities' ||
    question.type === 'date_picker';

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#FFF8F0' }}>
      <QuizHeader variant="compact" />
      <QuizProgress
        currentBlockIndex={block.block_index}
        cursor={cursor}
        total={sequence.length}
      />

      <main className="flex-1 flex flex-col px-5 py-6 sm:py-10">
        <div className="max-w-xl mx-auto w-full flex-1 flex flex-col">
          <div className="mb-6 flex items-center gap-2">
            <span
              className="inline-block w-2 h-2 rounded-full"
              style={{ background: blockColor }}
            />
            <span className="text-[11px] uppercase tracking-widest text-[#5A5A5A] font-semibold">
              {block.label}
            </span>
          </div>

          {isRedFlagsBlock && isFirstOfBlock && block.transition_text && (
            <div className="mb-6 p-4 rounded-2xl bg-[#FFF8F0] border border-[#E8E2DA] text-[13px] text-[#5A5A5A] leading-relaxed">
              {block.transition_text}
            </div>
          )}

          <div key={currentId} className="space-y-6 animate-mr-fade-in">
            <h1
              className="font-display text-[26px] sm:text-[32px] leading-[1.2] text-[#2A2A2A]"
              style={{
                letterSpacing: '-0.01em',
                textWrap: 'balance',
                wordSpacing: '-0.02em',
              }}
            >
              {question.label}
            </h1>
            {question.subtitle && (
              <p className="text-[15px] text-[#5A5A5A] leading-relaxed">{question.subtitle}</p>
            )}

            <div className="pt-2">
              <QuestionRenderer
                question={question}
                current={current}
                onAnswer={handleAnswer}
              />
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E8E2DA] flex items-center justify-between">
            <button
              type="button"
              onClick={() => goBack()}
              disabled={cursor === 0}
              className="text-sm text-[#5A5A5A] hover:text-[#E63E5C] disabled:opacity-30 disabled:hover:text-[#5A5A5A]"
            >
              {s.previous}
            </button>

            {showContinueAlways ? (
              <button
                type="button"
                onClick={() => goNext()}
                disabled={!isAnswered}
                className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full font-medium text-[13.5px] transition-all ${
                  isAnswered
                    ? 'bg-[#E63E5C] text-white hover:bg-[#D4356B]'
                    : 'bg-[#E8E2DA] text-[#A0A0A0] cursor-not-allowed'
                }`}
              >
                {isLast ? s.seeResults : s.next}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12h14m0 0-5-5m5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goNext()}
                disabled={!isAnswered}
                className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-[13.5px] font-medium transition-all ${
                  isAnswered
                    ? 'text-[#E63E5C] hover:underline'
                    : 'text-[#C4BDB3] cursor-not-allowed'
                }`}
                aria-label={isAnswered ? s.continueNow : s.waitingAria}
              >
                {isAnswered ? s.nextArrow : s.waiting}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
