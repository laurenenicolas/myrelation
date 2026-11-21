'use client';
import type { QuizResults } from './types';
import { useProgrammeStore } from '../../programme/lib/store';

/** Champs déterministes (dérivés des réponses) qui identifient un passage du test. */
type ResultsFingerprint = Pick<
  QuizResults,
  | 'dimensionScores'
  | 'attachment'
  | 'primaryProfileId'
  | 'userAge'
  | 'partnerAge'
  | 'relationshipDurationMonths'
>;

function fingerprint(r: Partial<ResultsFingerprint>): string {
  return JSON.stringify([
    r.dimensionScores ?? null,
    r.attachment ?? null,
    r.primaryProfileId ?? null,
    r.userAge ?? null,
    r.partnerAge ?? null,
    r.relationshipDurationMonths ?? null,
  ]);
}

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
    | {
        firstName?: string;
        gender?: 'f' | 'm';
        partnerName?: string;
        photo?: string | null;
      }
    | undefined;
  const currentGender = currentProfile?.gender ?? 'f';
  let nextGender: 'f' | 'm' = currentGender;
  if (results.genderIdentity === 'woman') nextGender = 'f';
  else if (results.genderIdentity === 'man') nextGender = 'm';

  // Même passage du test déjà transmis (ex. l'utilisateur reclique sur le
  // bouton) : les prénoms et le genre éventuellement modifiés dans le profil
  // du programme sont conservés. Un vrai nouveau test écrase comme avant.
  // `completedAt` est horodaté à chaque calcul des résultats (stable tant que
  // l'écran de résultats reste monté) ; en secours, on compare aussi une
  // empreinte déterministe des résultats (mêmes réponses → même empreinte).
  const currentResults = state.quizResults as
    | (Partial<ResultsFingerprint> & { completedAt?: number })
    | undefined;
  const sameRun =
    currentResults !== undefined &&
    (currentResults.completedAt === results.metadata.completedAt ||
      fingerprint(currentResults) === fingerprint(results));
  const keepProfile = sameRun && currentProfile !== undefined;

  const next = {
    ...stored,
    state: {
      ...state,
      profile: {
        firstName:
          (keepProfile && currentProfile?.firstName?.trim()) ||
          results.userFirstName?.trim() ||
          'toi',
        gender: keepProfile ? (currentProfile?.gender ?? nextGender) : nextGender,
        partnerName:
          (keepProfile && currentProfile?.partnerName?.trim()) ||
          results.partnerFirstName?.trim() ||
          'ton partenaire',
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

  // Le store Zustand du programme est souvent déjà hydraté en mémoire à ce
  // moment-là (hasCompletedQuiz = false) : sans relecture explicite, /programme
  // affichait « Fais d'abord le test » jusqu'à un rechargement manuel.
  try {
    void useProgrammeStore.persist.rehydrate();
  } catch {
    // ignore
  }
}
