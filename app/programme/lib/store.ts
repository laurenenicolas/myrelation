'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserProfile, DimensionKey } from './types';

type SessionProgress = {
  sessionId: string;
  finishedAt: number;
  quizScore?: number; // seulement pour les sessions de quiz
};

type DimensionProgress = {
  level: number; // niveau atteint (1-10)
  sessionsDone: string[]; // ids des sessions terminées
};

type WeatherChoice = number | null; // 0..5

/**
 * Données du quiz écrites par le bridge (lib/bridge-to-programme.ts du test).
 * Toutes les surfaces du programme s'appuient là-dessus pour personnaliser.
 */
export type QuizResultsBridge = {
  dimensionScores: Record<string, number>; // 7 dimensions, 0-100
  attachment: {
    anxiety: number;
    avoidance: number;
    style: 'secure' | 'anxious' | 'avoidant' | 'disorganized';
  };
  redFlags: {
    index: number;
    level: 'green' | 'amber' | 'red' | 'critical';
    showResources: boolean;
    fearFlag: boolean;
  };
  patternTop3: Array<{ pattern: string; percentage: number }>;
  profileTop3: Array<{ profileId: string; pattern: string; percentage: number }>;
  primaryProfileId: string;
  satisfactionGlobale: number;
  genderIdentity: string;
  coupleConfiguration: string;
  userAge?: number;
  partnerAge?: number;
  relationshipDurationMonths?: number;
  relationshipPhase:
    | 'lune_de_miel'
    | 'consolidation'
    | 'etablissement'
    | 'longue_duree';
  completedAt: number;
};

interface ProgrammeState {
  // Profil
  profile: UserProfile;
  setGender: (g: 'f' | 'm') => void;
  setPartner: (name: string) => void;
  setFirstName: (name: string) => void;

  // Données dérivées du quiz (null tant que le quiz n'est pas fait)
  quizResults: QuizResultsBridge | null;
  hasCompletedQuiz: boolean;

  // Progression par dimension (alimentée au fil des sessions)
  progress: Record<DimensionKey, DimensionProgress>;
  markSessionFinished: (
    dim: DimensionKey,
    sessionId: string,
    payload?: Pick<SessionProgress, 'quizScore'>,
  ) => void;

  // Série et météo
  streakDays: number;
  weather: WeatherChoice;
  setWeather: (w: WeatherChoice) => void;

  // Mémos collectés
  memoFavorites: string[];
  toggleFavorite: (tag: string) => void;

  reset: () => void;
}

const initialProfile: UserProfile = {
  firstName: 'toi',
  gender: 'f',
  partnerName: 'ton partenaire',
};

const emptyProgress = (): DimensionProgress => ({
  level: 1,
  sessionsDone: [],
});

const initialProgress: Record<DimensionKey, DimensionProgress> = {
  communication: emptyProgress(),
  gestion_conflits: emptyProgress(),
  intimite_desir: emptyProgress(),
  attachement_securite: emptyProgress(),
  projet_commun: emptyProgress(),
  langages_amour: emptyProgress(),
  confiance: emptyProgress(),
};

export const useProgrammeStore = create<ProgrammeState>()(
  persist(
    (set) => ({
      profile: initialProfile,
      setGender: (g) => set((s) => ({ profile: { ...s.profile, gender: g } })),
      setPartner: (name) =>
        set((s) => ({ profile: { ...s.profile, partnerName: name } })),
      setFirstName: (name) =>
        set((s) => ({ profile: { ...s.profile, firstName: name } })),

      quizResults: null,
      hasCompletedQuiz: false,

      progress: initialProgress,
      markSessionFinished: (dim, sessionId) =>
        set((s) => {
          const cur = s.progress[dim];
          if (cur.sessionsDone.includes(sessionId)) return s;
          return {
            progress: {
              ...s.progress,
              [dim]: {
                ...cur,
                sessionsDone: [...cur.sessionsDone, sessionId],
              },
            },
          };
        }),

      streakDays: 0,
      weather: null,
      setWeather: (w) => set({ weather: w }),

      memoFavorites: [],
      toggleFavorite: (tag) =>
        set((s) => ({
          memoFavorites: s.memoFavorites.includes(tag)
            ? s.memoFavorites.filter((t) => t !== tag)
            : [...s.memoFavorites, tag],
        })),

      reset: () =>
        set({
          profile: initialProfile,
          quizResults: null,
          hasCompletedQuiz: false,
          progress: initialProgress,
          streakDays: 0,
          weather: null,
          memoFavorites: [],
        }),
    }),
    { name: 'myrelation_programme_state_v1' },
  ),
);
