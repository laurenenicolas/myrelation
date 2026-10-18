'use client';
import type {
  Backup,
  CoupleDate,
  CoupleDateInput,
  CoupleView,
  DailyAnswer,
  DuoApi,
  DuoProfile,
  DuoSession,
  HistoryEntry,
  Invite,
  Nudge,
  NudgeKind,
  ProgressData,
  SignUpResult,
  TodayView,
  WeekPoint,
} from './types';
import { DuoError } from './types';

/**
 * Simulation locale du Mode Duo (hors production, ?duo_mock=1) : la même
 * interface que Supabase, mais tout vit dans localStorage de ce navigateur.
 * Sert à vérifier les écrans sans compte réel, et à montrer le mode à deux
 * depuis un seul appareil grâce à un ou une partenaire simulé·e (« Camille »)
 * pilotable depuis le panneau de simulation.
 */

type MockUser = { id: string; email: string; password: string; display_name: string; locale: 'fr' | 'en'; created_at: string };
type MockCouple = { id: string; created_at: string; since: string | null; name: string | null };
type MockMember = { couple_id: string; user_id: string; joined_at: string };
type MockInvite = { code: string; couple_id: string; created_by: string; expires_at: string };
type MockMood = { user_id: string; day: string; value: number; note: string | null; updated_at: string };
type MockAnswer = { couple_id: string; user_id: string; day: string; question_id: string; answer: string; created_at: string };
type MockNudge = Nudge & { couple_id: string };
type MockProgress = { user_id: string; data: ProgressData; updated_at: string };
type MockDate = CoupleDate & { couple_id: string; updated_at: string };
type MockBackup = { user_id: string; programme: unknown; quiz: unknown; updated_at: string };

type Db = {
  users: MockUser[];
  couples: MockCouple[];
  members: MockMember[];
  invites: MockInvite[];
  moods: MockMood[];
  answers: MockAnswer[];
  nudges: MockNudge[];
  progress: MockProgress[];
  dates: MockDate[];
  backups: MockBackup[];
};

const DB_KEY = 'mll_duo_mock_db';
const SESSION_KEY = 'mll_duo_mock_session';
const PARTNER_EMAIL = 'camille@exemple.fr';

function emptyDb(): Db {
  return { users: [], couples: [], members: [], invites: [], moods: [], answers: [], nudges: [], progress: [], dates: [], backups: [] };
}

function loadDb(): Db {
  if (typeof window === 'undefined') return emptyDb();
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    return raw ? { ...emptyDb(), ...(JSON.parse(raw) as Partial<Db>) } : emptyDb();
  } catch {
    return emptyDb();
  }
}

function saveDb(db: Db) {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    /* ignore */
  }
}

function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

const delay = (ms = 120) => new Promise<void>((r) => setTimeout(r, ms));

/* ----- session ----- */

let session: DuoSession | null | undefined;
const listeners = new Set<(s: DuoSession | null) => void>();

function readSession(): DuoSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as DuoSession) : null;
  } catch {
    return null;
  }
}

function setSession(s: DuoSession | null) {
  session = s;
  try {
    if (s) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l(s));
}

function getSession(): DuoSession | null {
  if (session === undefined) session = readSession();
  return session;
}

function me(): string {
  const s = getSession();
  if (!s) throw new DuoError('not_authenticated');
  return s.user.id;
}

function sessionFor(u: MockUser): DuoSession {
  return { accessToken: `mock-${u.id}`, refreshToken: `mock-r-${u.id}`, expiresAt: Date.now() + 3600_000, user: { id: u.id, email: u.email } };
}

/* ----- helpers ----- */

function coupleOf(db: Db, userId: string): string | null {
  return db.members.find((m) => m.user_id === userId)?.couple_id ?? null;
}

function partnerOf(db: Db, userId: string): string | null {
  const cid = coupleOf(db, userId);
  if (!cid) return null;
  return db.members.find((m) => m.couple_id === cid && m.user_id !== userId)?.user_id ?? null;
}

function profileOf(db: Db, id: string | null): DuoProfile | null {
  if (!id) return null;
  const u = db.users.find((x) => x.id === id);
  return u ? { id: u.id, display_name: u.display_name, locale: u.locale } : null;
}

function coupleView(db: Db, userId: string): CoupleView | null {
  const cid = coupleOf(db, userId);
  if (!cid) return null;
  const c = db.couples.find((x) => x.id === cid);
  if (!c) return null;
  const inv = db.invites.find((i) => i.couple_id === cid && new Date(i.expires_at).getTime() > Date.now());
  return {
    id: c.id,
    created_at: c.created_at,
    since: c.since,
    name: c.name,
    members: db.members
      .filter((m) => m.couple_id === cid)
      .sort((a, b) => a.joined_at.localeCompare(b.joined_at))
      .map((m) => ({ id: m.user_id, display_name: profileOf(db, m.user_id)?.display_name ?? '', joined_at: m.joined_at })),
    invite: inv ? { code: inv.code, expires_at: inv.expires_at } : null,
  };
}

function shiftDay(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/* ----- API ----- */

export const mockApi: DuoApi = {
  mode: 'mock',
  getSession,
  onSessionChange(cb) {
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  },

  async signUp(email, password, displayName, locale): Promise<SignUpResult> {
    await delay();
    const db = loadDb();
    const e = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new DuoError('invalid_email');
    if (password.length < 8) throw new DuoError('weak_password');
    if (db.users.some((u) => u.email === e)) throw new DuoError('email_taken');
    const u: MockUser = { id: uid(), email: e, password, display_name: displayName.trim().slice(0, 40), locale, created_at: nowIso() };
    db.users.push(u);
    saveDb(db);
    const s = sessionFor(u);
    setSession(s);
    return { kind: 'session', session: s };
  },

  async signIn(email, password) {
    await delay();
    const db = loadDb();
    const u = db.users.find((x) => x.email === email.trim().toLowerCase());
    if (!u || u.password !== password) throw new DuoError('invalid_credentials');
    const s = sessionFor(u);
    setSession(s);
    return s;
  },

  async signOut() {
    await delay(60);
    setSession(null);
  },

  async requestPasswordReset() {
    await delay();
  },

  async adoptRecoverySession() {
    return null;
  },

  async updatePassword(newPassword) {
    await delay();
    const db = loadDb();
    const u = db.users.find((x) => x.id === me());
    if (!u) throw new DuoError('not_authenticated');
    if (newPassword.length < 8) throw new DuoError('weak_password');
    u.password = newPassword;
    saveDb(db);
  },

  async getMe() {
    await delay(40);
    const p = profileOf(loadDb(), me());
    if (!p) throw new DuoError('not_authenticated');
    return p;
  },

  async updateMe(patch) {
    await delay(60);
    const db = loadDb();
    const u = db.users.find((x) => x.id === me());
    if (!u) throw new DuoError('not_authenticated');
    if (patch.display_name !== undefined) u.display_name = patch.display_name.trim().slice(0, 40);
    if (patch.locale) u.locale = patch.locale;
    saveDb(db);
  },

  async getCouple() {
    await delay(40);
    return coupleView(loadDb(), me());
  },

  async createInvite(): Promise<Invite> {
    await delay();
    const db = loadDb();
    const userId = me();
    let cid = coupleOf(db, userId);
    if (!cid) {
      cid = uid();
      db.couples.push({ id: cid, created_at: nowIso(), since: null, name: null });
      db.members.push({ couple_id: cid, user_id: userId, joined_at: nowIso() });
    }
    if (db.members.filter((m) => m.couple_id === cid).length >= 2) throw new DuoError('couple_full');
    db.invites = db.invites.filter((i) => i.couple_id !== cid);
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    const inv: MockInvite = { code, couple_id: cid, created_by: userId, expires_at: new Date(Date.now() + 7 * 86400_000).toISOString() };
    db.invites.push(inv);
    saveDb(db);
    return { code, expires_at: inv.expires_at };
  },

  async joinCouple(code) {
    await delay();
    const db = loadDb();
    const userId = me();
    const inv = db.invites.find((i) => i.code === code.trim().toUpperCase());
    if (!inv) throw new DuoError('invalid_code');
    if (new Date(inv.expires_at).getTime() < Date.now()) throw new DuoError('expired_code');
    if (inv.created_by === userId) throw new DuoError('own_code');
    const existing = coupleOf(db, userId);
    if (existing) {
      if (existing === inv.couple_id) throw new DuoError('already_member');
      if (db.members.filter((m) => m.couple_id === existing).length > 1) throw new DuoError('already_linked');
      db.members = db.members.filter((m) => m.user_id !== userId);
      db.couples = db.couples.filter((c) => c.id !== existing);
      db.dates = db.dates.filter((d) => d.couple_id !== existing);
    }
    if (db.members.filter((m) => m.couple_id === inv.couple_id).length >= 2) throw new DuoError('couple_full');
    db.members.push({ couple_id: inv.couple_id, user_id: userId, joined_at: nowIso() });
    db.invites = db.invites.filter((i) => i.couple_id !== inv.couple_id);
    saveDb(db);
    const view = coupleView(db, userId);
    if (!view) throw new DuoError('unknown');
    return view;
  },

  async leaveCouple() {
    await delay();
    const db = loadDb();
    leave(db, me());
    saveDb(db);
  },

  async deleteAccount() {
    await delay();
    const db = loadDb();
    const userId = me();
    leave(db, userId);
    db.users = db.users.filter((u) => u.id !== userId);
    db.moods = db.moods.filter((m) => m.user_id !== userId);
    db.progress = db.progress.filter((p) => p.user_id !== userId);
    db.backups = db.backups.filter((b) => b.user_id !== userId);
    saveDb(db);
    setSession(null);
  },

  async getToday(day): Promise<TodayView> {
    await delay(80);
    const db = loadDb();
    const userId = me();
    const cid = coupleOf(db, userId);
    const pid = partnerOf(db, userId);
    const mood = (u: string | null) => {
      if (!u) return null;
      const m = db.moods.find((x) => x.user_id === u && x.day === day);
      return m ? { value: m.value, note: m.note, updated_at: m.updated_at } : null;
    };
    const ans = (u: string | null): DailyAnswer | null => {
      if (!u || !cid) return null;
      const a = db.answers.find((x) => x.couple_id === cid && x.user_id === u && x.day === day);
      return a ? { question_id: a.question_id, answer: a.answer, created_at: a.created_at } : null;
    };
    const mine = ans(userId);
    const nudges = cid
      ? db.nudges
          .filter((n) => n.couple_id === cid)
          .sort((a, b) => b.created_at.localeCompare(a.created_at))
          .slice(0, 30)
          .map(({ couple_id: _c, ...n }) => n)
      : [];
    const prog = pid ? db.progress.find((p) => p.user_id === pid) : undefined;
    const week: WeekPoint[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = shiftDay(day, -i);
      week.push({
        day: d,
        me: db.moods.find((x) => x.user_id === userId && x.day === d)?.value ?? null,
        partner: pid ? (db.moods.find((x) => x.user_id === pid && x.day === d)?.value ?? null) : null,
      });
    }
    return {
      day,
      me: profileOf(db, userId),
      partner: profileOf(db, pid),
      my_mood: mood(userId),
      partner_mood: mood(pid),
      my_answer: mine,
      partner_answered: ans(pid) !== null,
      partner_answer: mine ? ans(pid) : null,
      nudges,
      unread: cid ? db.nudges.filter((n) => n.couple_id === cid && n.from_user !== userId && !n.seen_at).length : 0,
      partner_progress: prog ? { data: prog.data, updated_at: prog.updated_at } : null,
      week,
      dates: cid ? db.dates.filter((d) => d.couple_id === cid).map(({ couple_id: _c, updated_at: _u, ...d }) => d) : [],
      answers_count: cid ? db.answers.filter((a) => a.couple_id === cid && a.user_id === userId).length : 0,
    };
  },

  async setMood(day, value, note = null) {
    await delay(60);
    const db = loadDb();
    const userId = me();
    db.moods = db.moods.filter((m) => !(m.user_id === userId && m.day === day));
    db.moods.push({ user_id: userId, day, value, note, updated_at: nowIso() });
    saveDb(db);
  },

  async answerDaily(coupleId, day, questionId, answer) {
    await delay();
    const db = loadDb();
    const userId = me();
    db.answers = db.answers.filter((a) => !(a.couple_id === coupleId && a.user_id === userId && a.day === day));
    db.answers.push({ couple_id: coupleId, user_id: userId, day, question_id: questionId, answer: answer.trim().slice(0, 400), created_at: nowIso() });
    saveDb(db);
  },

  async sendNudge(coupleId, kind, message = null) {
    await delay(80);
    const db = loadDb();
    db.nudges.push({ id: uid(), couple_id: coupleId, from_user: me(), kind, message: message ? message.trim().slice(0, 140) : null, created_at: nowIso(), seen_at: null });
    saveDb(db);
  },

  async markNudgesSeen() {
    const db = loadDb();
    const userId = me();
    const cid = coupleOf(db, userId);
    let changed = false;
    for (const n of db.nudges) {
      if (n.couple_id === cid && n.from_user !== userId && !n.seen_at) {
        n.seen_at = nowIso();
        changed = true;
      }
    }
    if (changed) saveDb(db);
  },

  async getHistory(limit = 30): Promise<HistoryEntry[]> {
    await delay(60);
    const db = loadDb();
    const userId = me();
    const cid = coupleOf(db, userId);
    const pid = partnerOf(db, userId);
    if (!cid || !pid) return [];
    return db.answers
      .filter((a) => a.couple_id === cid && a.user_id === userId)
      .sort((a, b) => b.day.localeCompare(a.day))
      .slice(0, limit)
      .flatMap((a) => {
        const other = db.answers.find((x) => x.couple_id === cid && x.user_id === pid && x.day === a.day);
        return other ? [{ day: a.day, question_id: a.question_id, mine: a.answer, partner: other.answer }] : [];
      });
  },

  async upsertProgress(data) {
    const db = loadDb();
    const userId = me();
    db.progress = db.progress.filter((p) => p.user_id !== userId);
    db.progress.push({ user_id: userId, data, updated_at: nowIso() });
    saveDb(db);
  },

  async upsertDates(coupleId, items: CoupleDateInput[]) {
    const db = loadDb();
    const userId = me();
    for (const it of items) {
      const existing = db.dates.find((d) => d.couple_id === coupleId && d.owner_id === userId && d.local_id === it.local_id);
      if (existing) Object.assign(existing, it, { updated_at: nowIso() });
      else db.dates.push({ ...it, id: uid(), owner_id: userId, couple_id: coupleId, updated_at: nowIso() });
    }
    saveDb(db);
  },

  async deleteDates(ids) {
    const db = loadDb();
    const userId = me();
    db.dates = db.dates.filter((d) => !(ids.includes(d.id) && d.owner_id === userId));
    saveDb(db);
  },

  async saveBackup(programme, quiz) {
    await delay();
    const db = loadDb();
    const userId = me();
    db.backups = db.backups.filter((b) => b.user_id !== userId);
    db.backups.push({ user_id: userId, programme, quiz, updated_at: nowIso() });
    saveDb(db);
  },

  async loadBackup(): Promise<Backup | null> {
    await delay(60);
    const b = loadDb().backups.find((x) => x.user_id === me());
    return b ? { programme: b.programme, quiz: b.quiz, updated_at: b.updated_at } : null;
  },
};

function leave(db: Db, userId: string) {
  const cid = coupleOf(db, userId);
  if (!cid) return;
  db.answers = db.answers.filter((a) => !(a.couple_id === cid && a.user_id === userId));
  db.nudges = db.nudges.filter((n) => !(n.couple_id === cid && n.from_user === userId));
  db.dates = db.dates.filter((d) => !(d.couple_id === cid && d.owner_id === userId));
  db.invites = db.invites.filter((i) => i.couple_id !== cid);
  db.members = db.members.filter((m) => !(m.couple_id === cid && m.user_id === userId));
  if (!db.members.some((m) => m.couple_id === cid)) db.couples = db.couples.filter((c) => c.id !== cid);
}

/* ------------------------------------------------------------------ */
/* Panneau de simulation : piloter le ou la partenaire                 */
/* ------------------------------------------------------------------ */

const PARTNER_ANSWERS = [
  'Un dimanche sans rien de prévu, juste nous deux et un bon petit déj.',
  'Quand tu ris de mes blagues nulles. Ça me fait fondre à chaque fois.',
  'Un week-end à la mer, hors saison, avec un thermos de café.',
  'Ta façon de poser des questions aux gens. Tu les fais se sentir importants.',
  'Je dirais : plus de soirées sans écran. Juste parler.',
];

function ensurePartner(db: Db, locale: 'fr' | 'en'): MockUser {
  let p = db.users.find((u) => u.email === PARTNER_EMAIL);
  if (!p) {
    p = { id: uid(), email: PARTNER_EMAIL, password: 'camille-demo', display_name: 'Camille', locale, created_at: nowIso() };
    db.users.push(p);
  }
  return p;
}

/** Actions du panneau de simulation (mode mock uniquement). */
export const mockDev = {
  /** Camille rejoint le duo avec le code en cours. */
  async partnerJoins(): Promise<void> {
    const db = loadDb();
    const userId = me();
    const cid = coupleOf(db, userId);
    const inv = db.invites.find((i) => i.couple_id === cid);
    if (!cid || !inv) throw new DuoError('invalid_code');
    const p = ensurePartner(db, 'fr');
    db.members = db.members.filter((m) => m.user_id !== p.id);
    db.members.push({ couple_id: cid, user_id: p.id, joined_at: nowIso() });
    db.invites = db.invites.filter((i) => i.couple_id !== cid);
    // Camille a déjà un peu d'histoire : météo des jours passés, progression, dates.
    const today = todayIso();
    const values = [1, 0, 2, 1, 3, 1];
    for (let i = 1; i <= 6; i++) {
      const d = shiftDay(today, -i);
      if (!db.moods.some((m) => m.user_id === p.id && m.day === d)) db.moods.push({ user_id: p.id, day: d, value: values[i - 1], note: null, updated_at: nowIso() });
    }
    db.progress = db.progress.filter((x) => x.user_id !== p.id);
    db.progress.push({
      user_id: p.id,
      updated_at: nowIso(),
      data: {
        v: 1,
        firstName: 'Camille',
        streak: 4,
        lastSessionDate: shiftDay(today, -1),
        sessionsDone: 23,
        levels: { communication: 3, gestion_conflits: 2, intimite_desir: 4, attachement_securite: 3, projet_commun: 2, langages_amour: 5, confiance: 3 },
        hasQuiz: true,
        quiz: {
          scores: { communication: 58, affection_appreciation: 74, conflits_reparation: 41, intimite: 66, confiance_attachement: 70, engagement_projet: 52, soutien_coregulation: 63 },
          attachment: 'secure',
          primaryProfileId: 'secure_builder',
          completedAt: Date.now() - 86400_000 * 12,
        },
        updatedAt: nowIso(),
      },
    });
    if (!db.dates.some((d) => d.owner_id === p.id && d.local_id === 'camille-1')) {
      db.dates.push({ id: uid(), couple_id: cid, owner_id: p.id, local_id: 'camille-1', title: 'Anniversaire de ma mère', day: '1964-11-02', kind: 'birthday', yearly: true, emoji: '🎂', note: null, updated_at: nowIso() });
      db.dates.push({ id: uid(), couple_id: cid, owner_id: p.id, local_id: 'camille-2', title: 'Week-end à Lisbonne', day: shiftDay(today, 23), kind: 'custom', yearly: false, emoji: '✈️', note: 'Billets pris !', updated_at: nowIso() });
    }
    saveDb(db);
  },

  /** Camille choisit sa météo du jour. */
  async partnerMood(value: number): Promise<void> {
    const db = loadDb();
    const p = db.users.find((u) => u.email === PARTNER_EMAIL);
    if (!p) throw new DuoError('unknown', 'no_partner');
    const day = todayIso();
    db.moods = db.moods.filter((m) => !(m.user_id === p.id && m.day === day));
    db.moods.push({ user_id: p.id, day, value, note: null, updated_at: nowIso() });
    saveDb(db);
  },

  /** Camille répond à la question du jour. */
  async partnerAnswers(questionId: string): Promise<void> {
    const db = loadDb();
    const p = db.users.find((u) => u.email === PARTNER_EMAIL);
    const cid = p ? coupleOf(db, p.id) : null;
    if (!p || !cid) throw new DuoError('unknown', 'no_partner');
    const day = todayIso();
    db.answers = db.answers.filter((a) => !(a.couple_id === cid && a.user_id === p.id && a.day === day));
    const text = PARTNER_ANSWERS[Math.floor(Math.random() * PARTNER_ANSWERS.length)];
    db.answers.push({ couple_id: cid, user_id: p.id, day, question_id: questionId, answer: text, created_at: nowIso() });
    saveDb(db);
  },

  /** Camille envoie une pensée. */
  async partnerNudge(kind: NudgeKind, message: string | null = null): Promise<void> {
    const db = loadDb();
    const p = db.users.find((u) => u.email === PARTNER_EMAIL);
    const cid = p ? coupleOf(db, p.id) : null;
    if (!p || !cid) throw new DuoError('unknown', 'no_partner');
    db.nudges.push({ id: uid(), couple_id: cid, from_user: p.id, kind, message, created_at: nowIso(), seen_at: null });
    saveDb(db);
  },

  /** Repart de zéro (base simulée et session). */
  reset(): void {
    try {
      window.localStorage.removeItem(DB_KEY);
    } catch {
      /* ignore */
    }
    setSession(null);
  },

  hasPartner(): boolean {
    const db = loadDb();
    const s = getSession();
    return s ? partnerOf(db, s.user.id) !== null : false;
  },
};
