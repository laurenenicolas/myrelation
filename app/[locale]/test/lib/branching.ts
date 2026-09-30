import type { Answer } from './types';

export type BranchTrigger = {
  branchId: string;
  triggerQuestion: string;
  triggerCondition: (a: Answer) => boolean;
  insertAfter: string;
};

/**
 * v9 branches. Le moteur est extensible : pour chaque réponse,
 * on évalue toutes les conditions, et on insère les branches matchantes
 * juste après leur ancre `insertAfter`.
 */
export const branchTriggers: BranchTrigger[] = [
  // --- Q2 : si couple à distance, demander la fréquence des rencontres ---
  // Sert à raffiner la pondération distance dans scoring-context.ts.
  {
    branchId: 'Q2_BIS_distance_frequency',
    triggerQuestion: 'Q2',
    triggerCondition: (a) => a.key === 'long_distance',
    insertAfter: 'Q2',
  },
  // --- Q6 multi-select : événements marquants ---
  {
    branchId: 'Q6_BIS_trust_crisis_depth',
    triggerQuestion: 'Q6',
    triggerCondition: (a) => (a.selected ?? []).includes('trust_crisis'),
    insertAfter: 'Q6',
  },
  {
    branchId: 'Q6_BIS_new_baby',
    triggerQuestion: 'Q6',
    triggerCondition: (a) => (a.selected ?? []).includes('new_baby'),
    insertAfter: 'Q6',
  },
  {
    branchId: 'Q6_BIS_loss',
    triggerQuestion: 'Q6',
    triggerCondition: (a) => (a.selected ?? []).includes('loss_health'),
    insertAfter: 'Q6',
  },
  {
    branchId: 'Q6_BIS_financial',
    triggerQuestion: 'Q6',
    triggerCondition: (a) => (a.selected ?? []).includes('financial'),
    insertAfter: 'Q6',
  },
  {
    branchId: 'Q6_BIS_work',
    triggerQuestion: 'Q6',
    triggerCondition: (a) => (a.selected ?? []).includes('work_change'),
    insertAfter: 'Q6',
  },
  // --- Q25 intimité : si absente, déclenche après Q28 ---
  {
    branchId: 'Q28_BIS_intimacy_depth',
    triggerQuestion: 'Q25',
    triggerCondition: (a) =>
      a.key === 'absent' || a.key === 'absent_recent' || a.key === 'rare_unsatisfying',
    insertAfter: 'Q28',
  },
  // --- Q31 : si la personne s'appuie sur le partenaire (>=6), demander si c'est difficile ---
  {
    branchId: 'Q31_BIS_dependency_comfort',
    triggerQuestion: 'Q31',
    triggerCondition: (a) => typeof a.value === 'number' && a.value >= 6,
    insertAfter: 'Q31',
  },
  // --- Q32, Q33 ECR-R refining ---
  {
    branchId: 'Q32_BIS_anxiety_confirm',
    triggerQuestion: 'Q32',
    triggerCondition: (a) => a.key === 'panic' || a.key === 'anxious',
    insertAfter: 'Q32',
  },
  {
    branchId: 'Q33_BIS_avoidance_confirm',
    triggerQuestion: 'Q33',
    triggerCondition: (a) => a.key === 'uncomfortable' || a.key === 'very_uncomfortable',
    insertAfter: 'Q33',
  },
];

export function evaluateBranchesForAnswer(
  answer: Answer,
): { branchId: string; insertAfter: string }[] {
  const matches: { branchId: string; insertAfter: string }[] = [];
  for (const t of branchTriggers) {
    if (answer.questionId === t.triggerQuestion && t.triggerCondition(answer)) {
      matches.push({ branchId: t.branchId, insertAfter: t.insertAfter });
    }
  }
  return matches;
}

/**
 * Quand une réponse précédente a déclenché plusieurs branches mais l'utilisateur
 * change ensuite sa réponse (en arrière), il faut pouvoir retirer les branches
 * qui ne sont plus pertinentes. Cette fonction renvoie les branches à RETIRER
 * (parmi celles précédemment ajoutées) si la réponse actuelle ne les déclenche
 * plus, pour éviter de garder des questions orphelines.
 */
export function staleBranchesForAnswer(
  answer: Answer,
  triggered: string[],
): string[] {
  const stale: string[] = [];
  for (const t of branchTriggers) {
    if (t.triggerQuestion !== answer.questionId) continue;
    if (!triggered.includes(t.branchId)) continue;
    if (!t.triggerCondition(answer)) {
      stale.push(t.branchId);
    }
  }
  return stale;
}
