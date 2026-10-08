'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserProfile, DimensionKey } from './types';
import { DEFAULT_HOLIDAYS_ON, newDateId, type ImportantDate } from './dates';
import { newNoteId, type Note } from './notes';

type SessionProgress = {
  sessionId: string;
  finishedAt: number;
  quizScore?: number; // seulement pour les sessions de quiz
};

type DimensionProgress = {
  level: number; // niveau atteint (1-10)
  sessionsDone: string[]; // ids des sessions terminées
  /**
   * Palier d'entrée dans la dimension, déterminé par le score au test
   * initial (1, 2, 3, 5, 7 ou 9). Les niveaux antérieurs restent
   * consultables librement. Défaut : 1.
   */
  startLevel?: number;
  /** Niveaux dont le quiz de validation a été réussi */
  validatedLevels?: number[];
};

type WeatherChoice = number | null; // 0..5

/** Date du jour au format ISO yyyy-mm-dd (même convention que la météo). */
function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Décale une date ISO yyyy-mm-dd de `days` jours (arithmétique UTC, sans DST). */
function shiftIsoDate(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/**
 * Série réellement affichable : `streakDays` ne vaut que si la dernière
 * session date d'aujourd'hui ou d'hier. Au-delà, la série est rompue et
 * on affiche 0 (le compteur stocké sera réinitialisé à la prochaine session).
 */
export function effectiveStreak(
  streakDays: number,
  lastSessionDate: string | undefined,
): number {
  if (!lastSessionDate || streakDays <= 0) return 0;
  const today = todayIso();
  if (lastSessionDate === today || lastSessionDate === shiftIsoDate(today, -1)) {
    return streakDays;
  }
  return 0;
}

/**
 * Réponse durable à un exercice, indexée par identifiant stable
 * (ex COM.1.S3.E4). Indispensable pour les auto-positionnements
 * réutilisés dans les niveaux ultérieurs.
 */
export type StoredExerciseAnswer = number | number[] | boolean | string;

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
  /** Photo de profil (data URL) ou null pour la retirer. Reste sur l'appareil. */
  setPhoto: (dataUrl: string | null) => void;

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
  /** Date ISO (yyyy-mm-dd) de la dernière session terminée, pour la série */
  lastSessionDate?: string;
  weather: WeatherChoice;
  setWeather: (w: WeatherChoice) => void;

  // Mémos collectés
  memoFavorites: string[];
  toggleFavorite: (tag: string) => void;

  /* ----- Moteur v2 ----- */

  /** Réponses durables aux exercices, clé = identifiant stable (COM.1.S3.E4…) */
  exerciseAnswers: Record<string, StoredExerciseAnswer>;
  setExerciseAnswer: (id: string, value: StoredExerciseAnswer) => void;

  /** Historique de la météo relationnelle (une entrée par saisie, avec date ISO) */
  meteoHistory: Array<{ date: string; value: number }>;
  addMeteo: (value: number) => void;

  /** Tentatives de quiz par niveau (clé = id de niveau, ex COM.1) */
  quizAttempts: Record<string, number>;
  incrementQuizAttempt: (levelId: string) => void;

  /** Valide un niveau (quiz réussi) : débloque le suivant */
  markLevelValidated: (dim: DimensionKey, niveau: number) => void;

  /** Palier d'entrée dans une dimension (1, 2, 3, 5, 7 ou 9) */
  setNiveauDepart: (dim: DimensionKey, niveau: number) => void;

  /** Actions du jour cochées "faite" (clé = id session, ex COM.1.S3) */
  actionsDone: string[];
  toggleActionDone: (id: string) => void;

  /* ----- Calendrier du couple ----- */

  /** Dates importantes saisies ou pré-remplies depuis le test */
  dates: ImportantDate[];
  addDate: (d: Omit<ImportantDate, 'id'>) => string;
  updateDate: (id: string, patch: Partial<Omit<ImportantDate, 'id'>>) => void;
  removeDate: (id: string) => void;
  /** Clés des fêtes affichées (voir lib/dates.ts HOLIDAYS) */
  holidaysOn: string[];
  toggleHoliday: (key: string) => void;
  /** Pré-remplissage depuis le test déjà fait (une seule fois) */
  datesSeeded: boolean;
  seedDates: (items: Omit<ImportantDate, 'id'>[]) => void;
  /** Ajout en lot (import d'un fichier .ics) */
  addDates: (items: Omit<ImportantDate, 'id'>[]) => void;

  /* ----- Pense-bête ----- */

  notes: Note[];
  addNote: (n: Omit<Note, 'id' | 'createdAt' | 'done' | 'pinned'> & Partial<Pick<Note, 'done' | 'pinned'>>) => string;
  updateNote: (id: string, patch: Partial<Omit<Note, 'id' | 'createdAt'>>) => void;
  removeNote: (id: string) => void;
  toggleNoteDone: (id: string) => void;
  toggleNotePinned: (id: string) => void;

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
      setPhoto: (dataUrl) =>
        set((s) => ({ profile: { ...s.profile, photo: dataUrl } })),

      quizResults: null,
      hasCompletedQuiz: false,

      progress: initialProgress,
      markSessionFinished: (dim, sessionId) =>
        set((s) => {
          const cur = s.progress[dim];
          if (cur.sessionsDone.includes(sessionId)) return s;
          // Série : +1 si la dernière session date d'hier, inchangée si
          // c'est déjà aujourd'hui, repart à 1 sinon.
          const today = todayIso();
          const streakDays =
            s.lastSessionDate === today
              ? Math.max(1, s.streakDays)
              : s.lastSessionDate === shiftIsoDate(today, -1)
              ? s.streakDays + 1
              : 1;
          return {
            progress: {
              ...s.progress,
              [dim]: {
                ...cur,
                sessionsDone: [...cur.sessionsDone, sessionId],
              },
            },
            streakDays,
            lastSessionDate: today,
          };
        }),

      streakDays: 0,
      lastSessionDate: undefined,
      weather: null,
      setWeather: (w) => set({ weather: w }),

      memoFavorites: [],
      toggleFavorite: (tag) =>
        set((s) => ({
          memoFavorites: s.memoFavorites.includes(tag)
            ? s.memoFavorites.filter((t) => t !== tag)
            : [...s.memoFavorites, tag],
        })),

      /* ----- Moteur v2 ----- */

      exerciseAnswers: {},
      setExerciseAnswer: (id, value) =>
        set((s) => ({ exerciseAnswers: { ...s.exerciseAnswers, [id]: value } })),

      meteoHistory: [],
      // Une seule météo par jour, partagée entre l'accueil et les sessions :
      // rechoisir remplace l'entrée du jour, et `weather` (le chip de
      // l'accueil) reste synchronisé.
      addMeteo: (value) =>
        set((s) => {
          const today = new Date().toISOString().slice(0, 10);
          return {
            meteoHistory: [
              ...s.meteoHistory.filter((m) => m.date !== today),
              { date: today, value },
            ],
            weather: value,
          };
        }),

      quizAttempts: {},
      incrementQuizAttempt: (levelId) =>
        set((s) => ({
          quizAttempts: {
            ...s.quizAttempts,
            [levelId]: (s.quizAttempts[levelId] ?? 0) + 1,
          },
        })),

      markLevelValidated: (dim, niveau) =>
        set((s) => {
          const cur = s.progress[dim];
          const validated = cur.validatedLevels ?? [];
          return {
            progress: {
              ...s.progress,
              [dim]: {
                ...cur,
                validatedLevels: validated.includes(niveau)
                  ? validated
                  : [...validated, niveau],
                // débloque le niveau suivant
                level: Math.max(cur.level, Math.min(10, niveau + 1)),
              },
            },
          };
        }),

      setNiveauDepart: (dim, niveau) =>
        set((s) => {
          const cur = s.progress[dim];
          return {
            progress: {
              ...s.progress,
              [dim]: {
                ...cur,
                startLevel: niveau,
                level: Math.max(cur.level, niveau),
              },
            },
          };
        }),

      actionsDone: [],
      toggleActionDone: (id) =>
        set((s) => ({
          actionsDone: s.actionsDone.includes(id)
            ? s.actionsDone.filter((a) => a !== id)
            : [...s.actionsDone, id],
        })),

      /* ----- Calendrier du couple ----- */

      dates: [],
      addDate: (d) => {
        const id = newDateId();
        set((s) => ({ dates: [...s.dates, { ...d, id }] }));
        return id;
      },
      updateDate: (id, patch) =>
        set((s) => ({ dates: s.dates.map((d) => (d.id === id ? { ...d, ...patch, id } : d)) })),
      removeDate: (id) => set((s) => ({ dates: s.dates.filter((d) => d.id !== id) })),
      holidaysOn: DEFAULT_HOLIDAYS_ON,
      toggleHoliday: (key) =>
        set((s) => ({
          holidaysOn: s.holidaysOn.includes(key) ? s.holidaysOn.filter((k) => k !== key) : [...s.holidaysOn, key],
        })),
      datesSeeded: false,
      seedDates: (items) =>
        set((s) => {
          const existing = new Set(s.dates.map((d) => d.source).filter(Boolean));
          const fresh = items.filter((it) => !it.source || !existing.has(it.source)).map((it) => ({ ...it, id: newDateId() }));
          return { dates: [...s.dates, ...fresh], datesSeeded: true };
        }),
      addDates: (items) =>
        set((s) => ({ dates: [...s.dates, ...items.map((it) => ({ ...it, id: newDateId() }))] })),

      /* ----- Pense-bête ----- */

      notes: [],
      addNote: (n) => {
        const id = newNoteId();
        const note: Note = {
          text: n.text,
          details: n.details,
          category: n.category,
          linkedDate: n.linkedDate,
          done: n.done ?? false,
          pinned: n.pinned ?? false,
          id,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ notes: [note, ...s.notes] }));
        return id;
      },
      updateNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch, id, updatedAt: new Date().toISOString() } : n)),
        })),
      removeNote: (id) => set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),
      toggleNoteDone: (id) =>
        set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, done: !n.done, updatedAt: new Date().toISOString() } : n)) })),
      toggleNotePinned: (id) =>
        set((s) => ({ notes: s.notes.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n)) })),

      reset: () =>
        set({
          profile: initialProfile,
          quizResults: null,
          hasCompletedQuiz: false,
          progress: initialProgress,
          streakDays: 0,
          lastSessionDate: undefined,
          weather: null,
          memoFavorites: [],
          exerciseAnswers: {},
          meteoHistory: [],
          quizAttempts: {},
          actionsDone: [],
          dates: [],
          holidaysOn: DEFAULT_HOLIDAYS_ON,
          datesSeeded: false,
          notes: [],
        }),
    }),
    { name: 'myrelation_programme_state_v1' },
  ),
);
