/**
 * Mode Duo : types partagés entre la couche d'accès aux données (Supabase ou
 * simulation), le fournisseur React (DuoProvider) et les écrans.
 *
 * Deux comptes reliés forment un « duo ». Ce que les deux voient : la météo du
 * jour de chacun, la question du jour (révélée quand les deux ont répondu), les
 * pensées envoyées, un résumé de progression (série, niveaux, scores du test si
 * la personne l'accepte) et les dates importantes partagées. Tout le reste
 * (réponses détaillées au test, exercices, carnet) reste sur l'appareil.
 */

export type DuoUser = {
  id: string;
  email: string;
};

export type DuoSession = {
  accessToken: string;
  refreshToken: string;
  /** Horodatage (ms) d'expiration du jeton d'accès. */
  expiresAt: number;
  user: DuoUser;
};

export type DuoProfile = {
  id: string;
  display_name: string;
  locale: 'fr' | 'en';
};

export type CoupleMember = {
  id: string;
  display_name: string;
  joined_at: string;
};

export type Invite = {
  code: string;
  expires_at: string;
};

export type CoupleView = {
  id: string;
  created_at: string;
  since: string | null;
  name: string | null;
  members: CoupleMember[];
  invite: Invite | null;
};

export type Mood = {
  value: number;
  note: string | null;
  updated_at: string;
};

export type DailyAnswer = {
  question_id: string;
  answer: string;
  created_at: string;
};

export type NudgeKind = 'coeur' | 'calin' | 'merci' | 'manque' | 'fier' | 'message';

export type Nudge = {
  id: string;
  from_user: string;
  kind: NudgeKind;
  message: string | null;
  created_at: string;
  seen_at: string | null;
};

/** Résumé de progression publié vers le duo (jamais les réponses elles-mêmes). */
export type ProgressData = {
  v: 1;
  firstName: string;
  streak: number;
  lastSessionDate?: string;
  sessionsDone: number;
  levels: Record<string, number>;
  hasQuiz: boolean;
  quiz?: {
    scores: Record<string, number>;
    attachment: string;
    primaryProfileId: string;
    completedAt: number;
  };
  updatedAt: string;
};

export type CoupleDate = {
  id: string;
  owner_id: string;
  local_id: string;
  title: string;
  /** yyyy-mm-dd */
  day: string;
  kind: 'couple' | 'birthday' | 'custom';
  yearly: boolean;
  emoji: string | null;
  note: string | null;
};

export type CoupleDateInput = Omit<CoupleDate, 'id' | 'owner_id'>;

export type WeekPoint = {
  day: string;
  me: number | null;
  partner: number | null;
};

export type TodayView = {
  day: string;
  me: DuoProfile | null;
  partner: DuoProfile | null;
  my_mood: Mood | null;
  partner_mood: Mood | null;
  my_answer: DailyAnswer | null;
  partner_answered: boolean;
  partner_answer: DailyAnswer | null;
  nudges: Nudge[];
  unread: number;
  partner_progress: { data: ProgressData; updated_at: string } | null;
  week: WeekPoint[];
  dates: CoupleDate[];
  answers_count: number;
};

export type HistoryEntry = {
  day: string;
  question_id: string;
  mine: string;
  partner: string;
};

export type Backup = {
  programme: unknown | null;
  quiz: unknown | null;
  updated_at: string;
};

/** Codes d'erreur normalisés, traduits par les écrans. */
export type DuoErrorCode =
  | 'not_configured'
  | 'network'
  | 'not_authenticated'
  | 'invalid_credentials'
  | 'email_taken'
  | 'weak_password'
  | 'invalid_email'
  | 'email_not_confirmed'
  | 'rate_limited'
  | 'invalid_code'
  | 'expired_code'
  | 'own_code'
  | 'already_member'
  | 'already_linked'
  | 'couple_full'
  | 'confirmation_sent'
  | 'unknown';

export class DuoError extends Error {
  code: DuoErrorCode;
  constructor(code: DuoErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.name = 'DuoError';
  }
}

export function isDuoError(e: unknown): e is DuoError {
  return e instanceof DuoError || (typeof e === 'object' && e !== null && (e as { name?: string }).name === 'DuoError');
}

export function errorCode(e: unknown): DuoErrorCode {
  if (isDuoError(e)) return e.code;
  return 'unknown';
}

/** Résultat d'une inscription : session directe, ou e-mail de confirmation à cliquer. */
export type SignUpResult = { kind: 'session'; session: DuoSession } | { kind: 'confirm_email' };

/**
 * Surface commune des deux implémentations (Supabase réel, simulation locale).
 * Les écrans ne connaissent que cette interface.
 */
export interface DuoApi {
  readonly mode: 'supabase' | 'mock';
  getSession(): DuoSession | null;
  onSessionChange(cb: (s: DuoSession | null) => void): () => void;

  signUp(email: string, password: string, displayName: string, locale: 'fr' | 'en'): Promise<SignUpResult>;
  signIn(email: string, password: string): Promise<DuoSession>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string, redirectTo: string): Promise<void>;
  /** Pose la session reçue dans l'adresse de réinitialisation (fragment #access_token=…). */
  adoptRecoverySession(params: URLSearchParams): Promise<DuoSession | null>;
  updatePassword(newPassword: string): Promise<void>;

  getMe(): Promise<DuoProfile>;
  updateMe(patch: Partial<Pick<DuoProfile, 'display_name' | 'locale'>>): Promise<void>;

  getCouple(): Promise<CoupleView | null>;
  createInvite(): Promise<Invite>;
  joinCouple(code: string): Promise<CoupleView>;
  leaveCouple(): Promise<void>;
  deleteAccount(): Promise<void>;

  getToday(day: string): Promise<TodayView>;
  setMood(day: string, value: number, note?: string | null): Promise<void>;
  answerDaily(coupleId: string, day: string, questionId: string, answer: string): Promise<void>;
  sendNudge(coupleId: string, kind: NudgeKind, message?: string | null): Promise<void>;
  markNudgesSeen(): Promise<void>;
  getHistory(limit?: number): Promise<HistoryEntry[]>;
  upsertProgress(data: ProgressData): Promise<void>;

  upsertDates(coupleId: string, items: CoupleDateInput[]): Promise<void>;
  deleteDates(ids: string[]): Promise<void>;

  saveBackup(programme: unknown, quiz: unknown): Promise<void>;
  loadBackup(): Promise<Backup | null>;
}
