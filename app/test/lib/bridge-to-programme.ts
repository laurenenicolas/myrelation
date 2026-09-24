'use client';
import type { QuizResults } from './types';

/**
 * Bridge quiz → programme post-quiz.
 *
 * Écrit dans le localStorage du programme (clé `myrelation_programme_state_v1`)
 * TOUT ce dont le programme a besoin pour personnaliser l'expérience à partir
 * des résultats réels du quiz :
 *   - profil (prénoms, genre, config couple)
 *   - âges, durée du couple, phase relationnelle
 *   - scores des 7 dimensions (0-100)
 *   - style d'attachement (style + anxiety + avoidance)
 *   - top 3 portraits + profil principal
 *   - flag hasCompletedQuiz qui dépeint l'accès au programme
 *
 * Le programme lit ensuite ce store via son Zustand `useProgrammeStore`.
 */
export function bridgeQuizToProgramme(results: QuizResults) {
  if (typeof window === 'undefined') return;
  const key = 'myrelation_programme_state_v1';

  let stored: { state?: Record<string, unknown>; version?: number } = {};
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) stored = JSON.parse(raw);
  } catch {
    stored = {};
  }

  const state = (stored.state ?? {}) as Record<string, unknown>;

  // Genre : on traduit l'identité du quiz vers le binaire utilisé par le programme.
  // Non binaire / autre → on garde la valeur existante (par défaut 'f').
  const currentProfile = state.profile as
    | { gender?: 'f' | 'm'; photo?: string | null }
    | undefined;
  const currentGender = currentProfile?.gender ?? 'f';
  let nextGender: 'f' | 'm' = currentGender;
  if (results.genderIdentity === 'woman') nextGender = 'f';
  else if (results.genderIdentity === 'man') nextGender = 'm';

  const next = {
    ...stored,
    state: {
      ...state,
      profile: {
        firstName: results.userFirstName?.trim() || 'toi',
        gender: nextGender,
        partnerName: results.partnerFirstName?.trim() || 'ton partenaire',
        // La photo de profil choisie dans le programme survit à un nouveau test.
        photo: currentProfile?.photo ?? null,
      },
      // Données réelles dérivées du quiz
      quizResults: {
        dimensionScores: results.dimensionScores,
        attachment: results.attachment,
        redFlags: results.redFlags,
        patternTop3: results.patternTop3,
        profileTop3: results.profileTop3,
        primaryProfileId: results.primaryProfileId,
        satisfactionGlobale: results.satisfactionGlobale,
        genderIdentity: results.genderIdentity,
        coupleConfiguration: results.coupleConfiguration,
        userAge: results.userAge,
        partnerAge: results.partnerAge,
        relationshipDurationMonths: results.relationshipDurationMonths,
        relationshipPhase: results.relationshipPhase,
        completedAt: results.metadata.completedAt,
      },
      hasCompletedQuiz: true,
    },
    version: stored.version ?? 0,
  };

  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // localStorage indisponible : on ignore
  }
}
