'use client';
import * as sb from './supabase';
import type {
  Backup,
  CoupleDateInput,
  CoupleView,
  DuoApi,
  DuoProfile,
  DuoSession,
  HistoryEntry,
  Invite,
  NudgeKind,
  ProgressData,
  SignUpResult,
  TodayView,
} from './types';
import { DuoError } from './types';

/** Implémentation réelle de DuoApi sur Supabase (voir supabase/schema.sql). */
export const supabaseApi: DuoApi = {
  mode: 'supabase',

  getSession: () => sb.getSession(),
  onSessionChange: (cb) => sb.onSessionChange(cb),

  async signUp(email, password, displayName, locale): Promise<SignUpResult> {
    const s = await sb.authSignUp(email.trim(), password, { display_name: displayName.trim().slice(0, 40), locale });
    if (s) return { kind: 'session', session: s };
    return { kind: 'confirm_email' };
  },

  async signIn(email, password): Promise<DuoSession> {
    return sb.authSignIn(email.trim(), password);
  },

  async signOut() {
    await sb.authSignOut();
  },

  async requestPasswordReset(email, redirectTo) {
    await sb.authRecover(email.trim(), redirectTo);
  },

  adoptRecoverySession: (params) => sb.adoptRecovery(params),

  async updatePassword(newPassword) {
    await sb.authUpdatePassword(newPassword);
  },

  async getMe(): Promise<DuoProfile> {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    const rows = await sb.rest<DuoProfile[]>(`/profiles?select=id,display_name,locale&id=eq.${s.user.id}`);
    if (rows.length === 0) {
      // Profil absent (compte créé avant le déclencheur) : on le crée.
      await sb.rest('/profiles', { method: 'POST', body: { id: s.user.id, display_name: '', locale: 'fr' }, prefer: 'return=minimal' });
      return { id: s.user.id, display_name: '', locale: 'fr' };
    }
    return rows[0];
  },

  async updateMe(patch) {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    await sb.rest(`/profiles?id=eq.${s.user.id}`, { method: 'PATCH', body: patch, prefer: 'return=minimal' });
  },

  getCouple: () => sb.rpc<CoupleView | null>('duo_couple'),

  createInvite: () => sb.rpc<Invite>('duo_create_invite'),

  joinCouple: (code) => sb.rpc<CoupleView>('duo_join', { p_code: code.trim().toUpperCase() }),

  async leaveCouple() {
    await sb.rpc('duo_leave');
  },

  async deleteAccount() {
    await sb.rpc('duo_delete_account');
    await sb.authSignOut();
  },

  getToday: (day) => sb.rpc<TodayView>('duo_today', { p_day: day }),

  async setMood(day, value, note = null) {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    await sb.rest('/moods', {
      method: 'POST',
      body: { user_id: s.user.id, day, value, note },
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
  },

  async answerDaily(coupleId, day, questionId, answer) {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    await sb.rest('/daily_answers', {
      method: 'POST',
      body: { couple_id: coupleId, user_id: s.user.id, day, question_id: questionId, answer: answer.trim().slice(0, 400) },
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
  },

  async sendNudge(coupleId, kind: NudgeKind, message = null) {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    await sb.rest('/nudges', {
      method: 'POST',
      body: { couple_id: coupleId, from_user: s.user.id, kind, message: message ? message.trim().slice(0, 140) : null },
      prefer: 'return=minimal',
    });
  },

  async markNudgesSeen() {
    await sb.rpc('duo_mark_seen');
  },

  getHistory: (limit = 30) => sb.rpc<HistoryEntry[]>('duo_history', { p_limit: limit }),

  async upsertProgress(data: ProgressData) {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    await sb.rest('/progress', {
      method: 'POST',
      body: { user_id: s.user.id, data },
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
  },

  async upsertDates(coupleId, items: CoupleDateInput[]) {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    if (items.length === 0) return;
    await sb.rest('/couple_dates?on_conflict=couple_id,owner_id,local_id', {
      method: 'POST',
      body: items.map((it) => ({ ...it, couple_id: coupleId, owner_id: s.user.id })),
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
  },

  async deleteDates(ids) {
    if (ids.length === 0) return;
    const list = ids.map((id) => encodeURIComponent(id)).join(',');
    await sb.rest(`/couple_dates?id=in.(${list})`, { method: 'DELETE', prefer: 'return=minimal' });
  },

  async saveBackup(programme, quiz) {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    await sb.rest('/backups', {
      method: 'POST',
      body: { user_id: s.user.id, programme, quiz },
      prefer: 'resolution=merge-duplicates,return=minimal',
    });
  },

  async loadBackup(): Promise<Backup | null> {
    const s = sb.getSession();
    if (!s) throw new DuoError('not_authenticated');
    const rows = await sb.rest<Backup[]>(`/backups?select=programme,quiz,updated_at&user_id=eq.${s.user.id}`);
    return rows[0] ?? null;
  },
};
