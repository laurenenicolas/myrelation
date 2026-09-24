'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Answer } from './types';
import { blocks, adaptiveBranches } from './quiz-data';
import { evaluateBranchesForAnswer, staleBranchesForAnswer } from './branching';

type Phase = 'intro' | 'quiz' | 'calculating' | 'results';

interface QuizState {
  phase: Phase;
  startedAt: number | null;
  sequence: string[];
  cursor: number;
  answers: Record<string, Answer>;
  branchesTriggered: string[];
  setPhase: (p: Phase) => void;
  startQuiz: () => void;
  resetQuiz: () => void;
  /** Set an answer for a specific question id (used by intro screen for Q3/Q4) */
  setAnswerById: (qid: string, a: Omit<Answer, 'answeredAt' | 'questionId'>) => void;
  /** Retire une réponse (ex. date de naissance devenue invalide) : la question redevient sans réponse. */
  clearAnswerById: (qid: string) => void;
  /** Set the answer for the question at the current cursor */
  answerCurrent: (a: Omit<Answer, 'answeredAt' | 'questionId'>) => void;
  goNext: () => void;
  goBack: () => void;
  currentQuestionId: () => string | undefined;
}

/**
 * v9 : la séquence de base exclut Q3 et Q4 du flow normal du quiz, * elles sont posées sur l'écran d'intro. Mais leurs réponses sont stockées
 * comme n'importe quelle autre réponse.
 */
function buildBaseSequence(): string[] {
  const seq: string[] = [];
  for (const b of blocks) {
    for (const q of b.questions) {
      if (q.id === 'Q3' || q.id === 'Q4') continue;
      seq.push(q.id);
    }
  }
  return seq;
}

/**
 * Règles de saut conditionnel : certaines questions sont insérées dans la séquence
 * de base mais ne doivent être posées que sous condition (vs adaptive_branches qui
 * elles, sont insérées dynamiquement).
 */
function shouldSkipQuestion(qid: string, answers: Record<string, Answer>): boolean {
  // Q7B (infidélité) : ne poser que si Q6 (événements marquants) inclut "trust_crisis"
  if (qid === 'Q7B') {
    const q6 = answers['Q6'];
    if (q6 && Array.isArray(q6.selected)) {
      if (!q6.selected.includes('trust_crisis')) return true;
    }
  }
  return false;
}

function applyBranchUpdates(
  sequence: string[],
  triggered: string[],
  answer: Answer,
): { sequence: string[]; triggered: string[] } {
  // Remove stale branches that no longer trigger
  const stale = staleBranchesForAnswer(answer, triggered);
  let nextSeq = sequence;
  let nextTriggered = triggered;
  for (const branchId of stale) {
    nextSeq = nextSeq.filter((id) => id !== branchId);
    nextTriggered = nextTriggered.filter((id) => id !== branchId);
  }
  // Add new branches that match
  const matches = evaluateBranchesForAnswer(answer);
  for (const m of matches) {
    if (nextTriggered.includes(m.branchId)) continue;
    if (!adaptiveBranches[m.branchId]) continue;
    const insertIdx = nextSeq.indexOf(m.insertAfter);
    if (insertIdx === -1) continue;
    // Find the position just after any already-inserted branches for the same insertAfter
    let pos = insertIdx + 1;
    while (
      pos < nextSeq.length &&
      Object.values(adaptiveBranches).some(
        (b) => b.insert_after === m.insertAfter && nextSeq[pos] === (b as { id?: string }).id,
      )
    ) {
      pos += 1;
    }
    nextSeq = [...nextSeq.slice(0, pos), m.branchId, ...nextSeq.slice(pos)];
    nextTriggered = [...nextTriggered, m.branchId];
  }
  return { sequence: nextSeq, triggered: nextTriggered };
}

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      phase: 'intro',
      startedAt: null,
      sequence: buildBaseSequence(),
      cursor: 0,
      answers: {},
      branchesTriggered: [],

      setPhase: (p) => set({ phase: p }),

      startQuiz: () =>
        set({
          phase: 'quiz',
          startedAt: Date.now(),
          sequence: buildBaseSequence(),
          cursor: 0,
          answers: get().answers, // keep Q3/Q4 answers from intro
          branchesTriggered: [],
        }),

      resetQuiz: () =>
        set({
          phase: 'intro',
          startedAt: null,
          sequence: buildBaseSequence(),
          cursor: 0,
          answers: {},
          branchesTriggered: [],
        }),

      setAnswerById: (qid, incoming) => {
        const state = get();
        const answer: Answer = {
          ...incoming,
          questionId: qid,
          answeredAt: Date.now(),
        };
        const nextAnswers = { ...state.answers, [qid]: answer };
        const updated = applyBranchUpdates(state.sequence, state.branchesTriggered, answer);
        set({
          answers: nextAnswers,
          sequence: updated.sequence,
          branchesTriggered: updated.triggered,
        });
      },

      clearAnswerById: (qid) => {
        const state = get();
        if (!(qid in state.answers)) return;
        const nextAnswers = { ...state.answers };
        delete nextAnswers[qid];
        set({ answers: nextAnswers });
      },

      answerCurrent: (incoming) => {
        const state = get();
        const qid = state.sequence[state.cursor];
        if (!qid) return;
        const answer: Answer = {
          ...incoming,
          questionId: qid,
          answeredAt: Date.now(),
        };
        const nextAnswers = { ...state.answers, [qid]: answer };
        const updated = applyBranchUpdates(state.sequence, state.branchesTriggered, answer);
        set({
          answers: nextAnswers,
          sequence: updated.sequence,
          branchesTriggered: updated.triggered,
        });
      },

      goNext: () => {
        const state = get();
        let next = state.cursor + 1;
        while (next < state.sequence.length) {
          const qid = state.sequence[next];
          if (qid && shouldSkipQuestion(qid, state.answers)) {
            next += 1;
            continue;
          }
          break;
        }
        if (next >= state.sequence.length) {
          set({ phase: 'calculating' });
          return;
        }
        set({ cursor: next });
      },

      goBack: () => {
        const state = get();
        let prev = state.cursor - 1;
        while (prev >= 0) {
          const qid = state.sequence[prev];
          if (qid && shouldSkipQuestion(qid, state.answers)) {
            prev -= 1;
            continue;
          }
          break;
        }
        if (prev < 0) return;
        set({ cursor: prev });
      },

      currentQuestionId: () => get().sequence[get().cursor],
    }),
    { name: 'myrelation_quiz_state_v9_2b' },
  ),
);
