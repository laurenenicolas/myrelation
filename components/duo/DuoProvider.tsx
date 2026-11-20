'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useProgrammeStore } from '../../app/[locale]/programme/lib/store';
import type { ImportantDate } from '../../app/[locale]/programme/lib/dates';
import { getDuoApiChecked, type DuoBackendMode } from '../../lib/duo';
import { pickDailyQuestion } from '../../lib/duo/daily';
import { readPrefs, writePrefs, clearPrefs } from '../../lib/duo/prefs';
import { todayIso } from '../../lib/duo/strings';
import { buildProgressData, diffMyDates, partnerDatesForCalendar, progressFingerprint, sharedDatesToInputs } from '../../lib/duo/sync';
import { trackDuo } from '../../lib/duo/track';
import {
  errorCode,
  type Backup,
  type CoupleMember,
  type CoupleView,
  type DuoApi,
  type DuoErrorCode,
  type DuoSession,
  type Invite,
  type NudgeKind,
  type TodayView,
} from '../../lib/duo/types';
import type { DuoQuestion } from '../../content/duo/questions';
import { notifyPartnerJoined } from '../../lib/push/client';
import './duo.css';

export type DuoStatus = 'loading' | 'off' | 'anon' | 'solo' | 'linked';

export type DuoContextValue = {
  mode: DuoBackendMode;
  status: DuoStatus;
  api: DuoApi | null;
  session: DuoSession | null;
  couple: CoupleView | null;
  me: CoupleMember | null;
  partner: CoupleMember | null;
  today: TodayView | null;
  question: DuoQuestion | null;
  /** Pastille sur l'onglet Duo : pensées non lues, ou l'autre a répondu et pas moi. */
  attention: boolean;
  unread: number;
  /** Dates partagées par l'autre, prêtes pour le calendrier. */
  partnerDates: ImportantDate[];
  error: DuoErrorCode | null;
  refresh: () => Promise<void>;
  createInvite: () => Promise<Invite>;
  join: (code: string) => Promise<void>;
  leave: () => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  answer: (text: string) => Promise<void>;
  nudge: (kind: NudgeKind, message?: string) => Promise<void>;
  markSeen: () => Promise<void>;
  setDisplayName: (name: string) => Promise<void>;
  shareScores: boolean;
  setShareScores: (on: boolean) => void;
  backupNow: () => Promise<void>;
  loadBackup: () => Promise<Backup | null>;
  restoreBackup: (b: Backup) => void;
  lastBackupAt: string | null;
};

const PLACEHOLDER_PARTNER = new Set(['', 'ton partenaire', 'ton ou ta partenaire', 'your partner']);
const PROGRAMME_KEY = 'myrelation_programme_state_v1';
const QUIZ_KEY = 'myrelation_quiz_state_v9_2b';
const POLL_MS = 30_000;
const MIN_REFRESH_GAP_MS = 8_000;

const noopAsync = async () => {};

const DEFAULT_VALUE: DuoContextValue = {
  mode: 'off',
  status: 'loading',
  api: null,
  session: null,
  couple: null,
  me: null,
  partner: null,
  today: null,
  question: null,
  attention: false,
  unread: 0,
  partnerDates: [],
  error: null,
  refresh: noopAsync,
  createInvite: async () => {
    throw new Error('duo: hors fournisseur');
  },
  join: noopAsync,
  leave: noopAsync,
  signOut: noopAsync,
  deleteAccount: noopAsync,
  answer: noopAsync,
  nudge: noopAsync,
  markSeen: noopAsync,
  setDisplayName: noopAsync,
  shareScores: true,
  setShareScores: () => {},
  backupNow: noopAsync,
  loadBackup: async () => null,
  restoreBackup: () => {},
  lastBackupAt: null,
};

const DuoContext = createContext<DuoContextValue>(DEFAULT_VALUE);

export function useDuo(): DuoContextValue {
  return useContext(DuoContext);
}

function readRaw(key: string): unknown | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

/**
 * Fournisseur du Mode Duo : session, duo, « aujourd'hui », rafraîchissement
 * périodique, et synchronisation douce avec le store local du programme
 * (météo du jour, résumé de progression, dates partagées, prénoms).
 */
export function DuoProvider({ children }: { children: React.ReactNode }) {
  const [api, setApi] = useState<DuoApi | null>(null);
  const [mode, setMode] = useState<DuoBackendMode>('off');
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<DuoSession | null>(null);
  const [couple, setCouple] = useState<CoupleView | null>(null);
  const [today, setToday] = useState<TodayView | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<DuoErrorCode | null>(null);
  const [shareScores, setShareScoresState] = useState(true);
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(null);
  const lastRefreshRef = useRef(0);
  const refreshingRef = useRef<Promise<void> | null>(null);

  // Store local du programme (source de vérité pour MES données).
  const meteoHistory = useProgrammeStore((s) => s.meteoHistory);
  const addMeteo = useProgrammeStore((s) => s.addMeteo);
  const profile = useProgrammeStore((s) => s.profile);
  const setPartner = useProgrammeStore((s) => s.setPartner);
  const progress = useProgrammeStore((s) => s.progress);
  const streakDays = useProgrammeStore((s) => s.streakDays);
  const lastSessionDate = useProgrammeStore((s) => s.lastSessionDate);
  const quizResults = useProgrammeStore((s) => s.quizResults);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);
  const dates = useProgrammeStore((s) => s.dates);

  /* ----- Démarrage : implémentation, session, préférences ----- */
  useEffect(() => {
    let off: (() => void) | undefined;
    let cancelled = false;
    const prefs = readPrefs();
    setShareScoresState(prefs.shareScores);
    setLastBackupAt(prefs.lastBackupAt ?? null);
    getDuoApiChecked().then(({ api: a, mode: m }) => {
      if (cancelled) return;
      setApi(a);
      setMode(m);
      if (a) {
        setSession(a.getSession());
        off = a.onSessionChange((s) => setSession(s));
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
      off?.();
    };
  }, []);

  /* ----- Lecture du duo et d'« aujourd'hui » ----- */
  const refresh = useCallback(async () => {
    if (!api || !api.getSession()) return;
    if (refreshingRef.current) return refreshingRef.current;
    const run = (async () => {
      try {
        const day = todayIso();
        const [c, t] = await Promise.all([api.getCouple(), api.getToday(day)]);
        setCouple(c);
        setToday(t);
        setError(null);
      } catch (e) {
        const code = errorCode(e);
        if (code === 'not_authenticated') {
          // Session morte : on repasse en visiteur.
          await api.signOut().catch(() => undefined);
          setCouple(null);
          setToday(null);
        }
        setError(code);
      } finally {
        setLoaded(true);
        lastRefreshRef.current = Date.now();
      }
    })();
    refreshingRef.current = run;
    try {
      await run;
    } finally {
      refreshingRef.current = null;
    }
  }, [api]);

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      setCouple(null);
      setToday(null);
      setLoaded(true);
      return;
    }
    setLoaded(false);
    void refresh();
  }, [ready, session, refresh]);

  // Rafraîchissement périodique quand l'onglet est visible, et au retour sur l'onglet.
  useEffect(() => {
    if (!session || !api) return;
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastRefreshRef.current < MIN_REFRESH_GAP_MS) return;
      void refresh();
    };
    const id = window.setInterval(tick, POLL_MS);
    const onVis = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('focus', onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('focus', onVis);
    };
  }, [session, api, refresh]);

  /* ----- Dérivés ----- */
  const status: DuoStatus = useMemo(() => {
    if (!ready) return 'loading';
    if (!api) return 'off';
    if (!session) return 'anon';
    if (!loaded) return 'loading';
    if (couple && couple.members.length >= 2) return 'linked';
    return 'solo';
  }, [ready, api, session, loaded, couple]);

  const me = useMemo<CoupleMember | null>(() => {
    if (!session) return null;
    const fromCouple = couple?.members.find((m) => m.id === session.user.id);
    if (fromCouple) return fromCouple;
    return { id: session.user.id, display_name: today?.me?.display_name ?? '', joined_at: '' };
  }, [session, couple, today]);

  const partner = useMemo<CoupleMember | null>(() => {
    if (!session || !couple) return null;
    return couple.members.find((m) => m.id !== session.user.id) ?? null;
  }, [session, couple]);

  const question = useMemo<DuoQuestion | null>(() => {
    if (!couple || !today) return null;
    return pickDailyQuestion(couple.id, today.day);
  }, [couple, today]);

  const unread = today?.unread ?? 0;
  const attention = status === 'linked' && (unread > 0 || (!!today?.partner_answered && !today?.my_answer));

  const partnerDates = useMemo<ImportantDate[]>(() => {
    if (status !== 'linked' || !today || !session) return [];
    return partnerDatesForCalendar(today.dates, session.user.id, partner?.display_name || profile.partnerName, dates);
  }, [status, today, session, partner, profile.partnerName, dates]);

  /* ----- Synchronisation : météo du jour ----- */
  const todayMeteo = useMemo(() => {
    const d = todayIso();
    return meteoHistory.find((m) => m.date === d)?.value ?? null;
  }, [meteoHistory]);

  useEffect(() => {
    if (!api || !today || (status !== 'solo' && status !== 'linked')) return;
    if (today.day !== todayIso()) return;
    const server = today.my_mood?.value ?? null;
    if (todayMeteo !== null && server !== todayMeteo) {
      const value = todayMeteo;
      api
        .setMood(today.day, value)
        .then(() => {
          setToday((t) => (t ? { ...t, my_mood: { value, note: null, updated_at: new Date().toISOString() } } : t));
          trackDuo('duo_mood_synced');
        })
        .catch(() => undefined);
    } else if (todayMeteo === null && server !== null) {
      // Saisie faite sur un autre appareil : on la reprend ici.
      addMeteo(server);
    }
  }, [api, today, status, todayMeteo, addMeteo]);

  /* ----- Synchronisation : résumé de progression ----- */
  useEffect(() => {
    if (!api || (status !== 'solo' && status !== 'linked')) return;
    const data = buildProgressData(
      { firstName: profile.firstName, streakDays, lastSessionDate, progress, hasCompletedQuiz, quizResults },
      shareScores,
    );
    const fp = progressFingerprint(data);
    if (readPrefs().lastProgressJson === fp) return;
    const t = window.setTimeout(() => {
      api
        .upsertProgress({ ...data, updatedAt: new Date().toISOString() })
        .then(() => writePrefs({ lastProgressJson: fp }))
        .catch(() => undefined);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [api, status, profile.firstName, streakDays, lastSessionDate, progress, hasCompletedQuiz, quizResults, shareScores]);

  /* ----- Synchronisation : mes dates partagées ----- */
  useEffect(() => {
    if (!api || status !== 'linked' || !couple || !today || !session) return;
    const local = sharedDatesToInputs(dates);
    const mine = today.dates.filter((d) => d.owner_id === session.user.id);
    const { upserts, deleteIds } = diffMyDates(local, mine);
    if (upserts.length === 0 && deleteIds.length === 0) return;
    const t = window.setTimeout(() => {
      Promise.all([api.upsertDates(couple.id, upserts), api.deleteDates(deleteIds)])
        .then(() => refresh())
        .catch(() => undefined);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [api, status, couple, today, session, dates, refresh]);

  /* ----- Synchronisation : prénoms ----- */
  useEffect(() => {
    if (status !== 'linked' || !partner) return;
    const local = profile.partnerName.trim().toLowerCase();
    if (PLACEHOLDER_PARTNER.has(local) && partner.display_name.trim()) setPartner(partner.display_name.trim());
  }, [status, partner, profile.partnerName, setPartner]);

  useEffect(() => {
    if (!api || (status !== 'solo' && status !== 'linked') || !today?.me) return;
    const mine = profile.firstName.trim();
    if (!today.me.display_name.trim() && mine && mine !== 'toi') {
      api
        .updateMe({ display_name: mine })
        .then(() => refresh())
        .catch(() => undefined);
    }
  }, [api, status, today, profile.firstName, refresh]);

  /* ----- Sauvegarde automatique (une fois par jour) ----- */
  const backupNow = useCallback(async () => {
    if (!api) return;
    const programme = readRaw(PROGRAMME_KEY);
    const quiz = readRaw(QUIZ_KEY);
    await api.saveBackup(programme, quiz);
    const at = new Date().toISOString();
    writePrefs({ lastBackupAt: at });
    setLastBackupAt(at);
    trackDuo('duo_backup_saved');
  }, [api]);

  useEffect(() => {
    if (!api || (status !== 'solo' && status !== 'linked') || !hasCompletedQuiz) return;
    const last = readPrefs().lastBackupAt;
    if (last && Date.now() - new Date(last).getTime() < 86_400_000) return;
    const t = window.setTimeout(() => {
      backupNow().catch(() => undefined);
    }, 4000);
    return () => window.clearTimeout(t);
  }, [api, status, hasCompletedQuiz, backupNow]);

  /* ----- Actions ----- */
  const createInvite = useCallback(async () => {
    if (!api) throw new Error('duo: non configuré');
    const inv = await api.createInvite();
    trackDuo('duo_invite_created');
    await refresh();
    return inv;
  }, [api, refresh]);

  const join = useCallback(
    async (code: string) => {
      if (!api) throw new Error('duo: non configuré');
      await api.joinCouple(code);
      trackDuo('duo_joined');
      // Prévient l'autre membre par notification (seulement si ses rappels sont activés).
      if (api.mode === 'supabase') void notifyPartnerJoined();
      await refresh();
    },
    [api, refresh],
  );

  const leave = useCallback(async () => {
    if (!api) return;
    await api.leaveCouple();
    trackDuo('duo_unlinked');
    await refresh();
  }, [api, refresh]);

  const signOut = useCallback(async () => {
    if (!api) return;
    await api.signOut();
    writePrefs({ lastProgressJson: undefined });
    setCouple(null);
    setToday(null);
    trackDuo('duo_logout');
  }, [api]);

  const deleteAccount = useCallback(async () => {
    if (!api) return;
    await api.deleteAccount();
    clearPrefs();
    setCouple(null);
    setToday(null);
    trackDuo('duo_account_deleted');
  }, [api]);

  const answer = useCallback(
    async (text: string) => {
      if (!api || !couple || !today || !question) return;
      await api.answerDaily(couple.id, today.day, question.id, text);
      trackDuo('duo_question_answered');
      await refresh();
    },
    [api, couple, today, question, refresh],
  );

  const nudge = useCallback(
    async (kind: NudgeKind, message?: string) => {
      if (!api || !couple) return;
      await api.sendNudge(couple.id, kind, message ?? null);
      trackDuo('duo_nudge_sent', { kind });
      await refresh();
    },
    [api, couple, refresh],
  );

  const markSeen = useCallback(async () => {
    if (!api || !today || today.unread === 0) return;
    setToday((t) => (t ? { ...t, unread: 0, nudges: t.nudges.map((n) => (n.seen_at ? n : { ...n, seen_at: new Date().toISOString() })) } : t));
    await api.markNudgesSeen().catch(() => undefined);
  }, [api, today]);

  const setDisplayName = useCallback(
    async (name: string) => {
      if (!api) return;
      await api.updateMe({ display_name: name.trim().slice(0, 40) });
      await refresh();
    },
    [api, refresh],
  );

  const setShareScores = useCallback((on: boolean) => {
    writePrefs({ shareScores: on, lastProgressJson: undefined });
    setShareScoresState(on);
  }, []);

  const loadBackup = useCallback(async () => {
    if (!api) return null;
    return api.loadBackup();
  }, [api]);

  const restoreBackup = useCallback((b: Backup) => {
    try {
      if (b.programme) window.localStorage.setItem(PROGRAMME_KEY, JSON.stringify(b.programme));
      if (b.quiz) window.localStorage.setItem(QUIZ_KEY, JSON.stringify(b.quiz));
      trackDuo('duo_backup_restored');
    } catch {
      /* stockage indisponible */
    }
    window.location.reload();
  }, []);

  const value = useMemo<DuoContextValue>(
    () => ({
      mode,
      status,
      api,
      session,
      couple,
      me,
      partner,
      today,
      question,
      attention,
      unread,
      partnerDates,
      error,
      refresh,
      createInvite,
      join,
      leave,
      signOut,
      deleteAccount,
      answer,
      nudge,
      markSeen,
      setDisplayName,
      shareScores,
      setShareScores,
      backupNow,
      loadBackup,
      restoreBackup,
      lastBackupAt,
    }),
    [
      mode,
      status,
      api,
      session,
      couple,
      me,
      partner,
      today,
      question,
      attention,
      unread,
      partnerDates,
      error,
      refresh,
      createInvite,
      join,
      leave,
      signOut,
      deleteAccount,
      answer,
      nudge,
      markSeen,
      setDisplayName,
      shareScores,
      setShareScores,
      backupNow,
      loadBackup,
      restoreBackup,
      lastBackupAt,
    ],
  );

  return <DuoContext.Provider value={value}>{children}</DuoContext.Provider>;
}
