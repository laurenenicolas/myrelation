import type { ImportantDate } from '../../app/[locale]/programme/lib/dates';
import type { CoupleDate, CoupleDateInput, ProgressData } from './types';

/**
 * Passerelles entre les données locales du programme (store zustand) et ce
 * qui est publié vers le duo. Fonctions pures, testables.
 */

type DimensionProgressLike = { level: number; sessionsDone: string[] };

export type ProgressSource = {
  firstName: string;
  streakDays: number;
  lastSessionDate?: string;
  progress: Record<string, DimensionProgressLike>;
  hasCompletedQuiz: boolean;
  quizResults: {
    dimensionScores: Record<string, number>;
    attachment: { style: string };
    primaryProfileId: string;
    completedAt: number;
  } | null;
};

/** Résumé de progression publié vers l'autre (jamais les réponses elles-mêmes). */
export function buildProgressData(src: ProgressSource, shareScores: boolean): ProgressData {
  const levels: Record<string, number> = {};
  let sessionsDone = 0;
  for (const [key, p] of Object.entries(src.progress)) {
    levels[key] = p.level;
    sessionsDone += p.sessionsDone.length;
  }
  const data: ProgressData = {
    v: 1,
    firstName: src.firstName === 'toi' ? '' : src.firstName,
    streak: src.streakDays,
    lastSessionDate: src.lastSessionDate,
    sessionsDone,
    levels,
    hasQuiz: src.hasCompletedQuiz,
    updatedAt: '',
  };
  if (shareScores && src.quizResults) {
    data.quiz = {
      scores: src.quizResults.dimensionScores,
      attachment: src.quizResults.attachment.style,
      primaryProfileId: src.quizResults.primaryProfileId,
      completedAt: src.quizResults.completedAt,
    };
  }
  return data;
}

/** Empreinte stable (sans la date de mise à jour) pour n'envoyer que les changements. */
export function progressFingerprint(d: ProgressData): string {
  const { updatedAt: _u, ...rest } = d;
  return JSON.stringify(rest);
}

/** Les dates locales que je partage avec le duo, au format serveur. */
export function sharedDatesToInputs(dates: ImportantDate[]): CoupleDateInput[] {
  return dates
    .filter((d) => d.shared !== false && !d.id.startsWith('duo:'))
    .map((d) => ({
      local_id: d.id.slice(0, 64),
      title: d.title.trim().slice(0, 80) || '…',
      day: d.date,
      kind: d.kind,
      yearly: d.yearly,
      emoji: d.emoji?.trim() ? d.emoji.trim().slice(0, 8) : null,
      note: d.note?.trim() ? d.note.trim().slice(0, 240) : null,
    }));
}

function sameInput(a: CoupleDateInput, b: CoupleDate): boolean {
  return (
    a.title === b.title &&
    a.day === b.day &&
    a.kind === b.kind &&
    a.yearly === b.yearly &&
    (a.emoji ?? null) === (b.emoji ?? null) &&
    (a.note ?? null) === (b.note ?? null)
  );
}

/** Ce qu'il faut envoyer (créations + modifications) et supprimer pour que le serveur reflète mes dates partagées. */
export function diffMyDates(local: CoupleDateInput[], server: CoupleDate[]): { upserts: CoupleDateInput[]; deleteIds: string[] } {
  const byLocal = new Map(server.map((s) => [s.local_id, s]));
  const upserts = local.filter((l) => {
    const s = byLocal.get(l.local_id);
    return !s || !sameInput(l, s);
  });
  const localIds = new Set(local.map((l) => l.local_id));
  const deleteIds = server.filter((s) => !localIds.has(s.local_id)).map((s) => s.id);
  return { upserts, deleteIds };
}

function monthDay(iso: string): string {
  return iso.slice(5);
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Les dates partagées par l'autre, prêtes pour le calendrier : identifiant
 * préfixé `duo:`, sans rappels (les rappels restent ceux de son agenda à lui
 * ou elle), et sans les doublons évidents avec mes propres dates (même jour
 * et même type « couple », ou même jour et même titre).
 */
export function partnerDatesForCalendar(all: CoupleDate[], myId: string, partnerName: string, myDates: ImportantDate[]): ImportantDate[] {
  const out: ImportantDate[] = [];
  for (const d of all) {
    if (d.owner_id === myId) continue;
    const dup = myDates.some(
      (m) => monthDay(m.date) === monthDay(d.day) && ((m.kind === 'couple' && d.kind === 'couple') || norm(m.title) === norm(d.title)),
    );
    if (dup) continue;
    out.push({
      id: `duo:${d.id}`,
      title: d.title,
      date: d.day,
      kind: d.kind,
      yearly: d.yearly,
      reminders: [],
      emoji: d.emoji ?? undefined,
      note: d.note ?? undefined,
      owner: partnerName,
    });
  }
  return out;
}
