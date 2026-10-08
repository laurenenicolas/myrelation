import type { Locale } from '../../../../lib/i18n';
import { HOLIDAYS, holidayDateInYear, parseIso, startOfDay, daysBetween, type ImportantDate } from './dates';

/**
 * Pense-bête du couple : idées cadeaux, sorties, activités, envies, choses à
 * dire ou à faire, rattachables à une date du calendrier. Tout reste dans le
 * navigateur (store du programme), rien n'est envoyé.
 */

export type NoteCategory = 'cadeau' | 'sortie' | 'activite' | 'voyage' | 'parole' | 'autre';

export type Note = {
  id: string;
  /** L'idée, en une ligne */
  text: string;
  /** Détails facultatifs (où, combien, lien…) */
  details?: string;
  category: NoteCategory;
  /**
   * Date rattachée : identifiant d'une date du calendrier (`ImportantDate.id`)
   * ou `holiday:<clé>` pour une fête du catalogue. Absent = idée libre.
   */
  linkedDate?: string;
  done: boolean;
  pinned: boolean;
  /** ISO complet */
  createdAt: string;
  updatedAt?: string;
};

export type CategoryMeta = {
  key: NoteCategory;
  emoji: string;
  label: Record<Locale, string>;
  /** Couleurs : fond doux, texte foncé, point */
  bg: string;
  deep: string;
  dot: string;
};

export const NOTE_CATEGORIES: CategoryMeta[] = [
  { key: 'cadeau', emoji: '🎁', label: { fr: 'Idée cadeau', en: 'Gift idea' }, bg: '#FCEDEF', deep: '#B12541', dot: '#E63E5C' },
  { key: 'sortie', emoji: '🍽️', label: { fr: 'Sortie, resto', en: 'Outing, restaurant' }, bg: '#FBF3DC', deep: '#8A6F2E', dot: '#D9B45C' },
  { key: 'activite', emoji: '🎒', label: { fr: 'Activité à deux', en: 'Activity together' }, bg: '#E7F2EC', deep: '#3F7560', dot: '#7FBF9C' },
  { key: 'voyage', emoji: '✈️', label: { fr: 'Voyage, envie', en: 'Trip, wish' }, bg: '#F1F7F9', deep: '#3F6B75', dot: '#5A8B97' },
  { key: 'parole', emoji: '💬', label: { fr: 'À lui dire', en: 'To tell them' }, bg: '#F1ECF8', deep: '#6E5AA8', dot: '#9B7EC8' },
  { key: 'autre', emoji: '📝', label: { fr: 'Autre', en: 'Other' }, bg: '#F3ECE4', deep: '#6B5E52', dot: '#B6AE9F' },
];

export function categoryMeta(key: NoteCategory): CategoryMeta {
  return NOTE_CATEGORIES.find((c) => c.key === key) ?? NOTE_CATEGORIES[NOTE_CATEGORIES.length - 1];
}

/** Idées de départ affichées quand le pense-bête est vide (cliquables). */
export const STARTER_PROMPTS: Record<Locale, { category: NoteCategory; text: string }[]> = {
  fr: [
    { category: 'cadeau', text: 'Un cadeau qu’il ou elle a mentionné en passant' },
    { category: 'sortie', text: 'Le resto dont vous parlez depuis des mois' },
    { category: 'activite', text: 'Une activité jamais testée à deux' },
    { category: 'voyage', text: 'Un week-end sans téléphone' },
    { category: 'parole', text: 'Une chose que tu apprécies chez l’autre et que tu n’as jamais dite' },
  ],
  en: [
    { category: 'cadeau', text: 'A gift they mentioned in passing' },
    { category: 'sortie', text: 'The restaurant you have been talking about for months' },
    { category: 'activite', text: 'An activity you have never tried together' },
    { category: 'voyage', text: 'A weekend without phones' },
    { category: 'parole', text: 'Something you appreciate about them and never said' },
  ],
};

export const HOLIDAY_REF_PREFIX = 'holiday:';

export function holidayRef(key: string): string {
  return `${HOLIDAY_REF_PREFIX}${key}`;
}

export type LinkedDateInfo = {
  ref: string;
  label: string;
  emoji: string;
  /** Prochaine occurrence (minuit local) */
  next: Date | null;
  daysUntil: number | null;
};

/** Options de rattachement proposées dans le formulaire : dates de l'utilisateur + fêtes affichées. */
export function linkableDates(dates: ImportantDate[], holidaysOn: string[], locale: Locale, today: Date): LinkedDateInfo[] {
  const t = startOfDay(today);
  const out: LinkedDateInfo[] = [];
  for (const d of dates) {
    const base = parseIso(d.date);
    let next: Date | null = null;
    if (base) {
      if (d.yearly) {
        const y = t.getFullYear();
        const cand = new Date(y, base.getMonth(), Math.min(base.getDate(), new Date(y, base.getMonth() + 1, 0).getDate()));
        next = cand < t ? new Date(y + 1, base.getMonth(), Math.min(base.getDate(), new Date(y + 1, base.getMonth() + 1, 0).getDate())) : cand;
      } else {
        next = base;
      }
    }
    out.push({ ref: d.id, label: d.title, emoji: d.emoji || '⭐', next, daysUntil: next ? daysBetween(t, next) : null });
  }
  for (const h of HOLIDAYS) {
    if (!holidaysOn.includes(h.key)) continue;
    let next = holidayDateInYear(h, t.getFullYear());
    if (next < t) next = holidayDateInYear(h, t.getFullYear() + 1);
    out.push({ ref: holidayRef(h.key), label: h.name[locale] ?? h.name.fr, emoji: h.emoji, next, daysUntil: daysBetween(t, next) });
  }
  return out.sort((a, b) => (a.daysUntil ?? 9999) - (b.daysUntil ?? 9999));
}

export function findLinked(ref: string | undefined, options: LinkedDateInfo[]): LinkedDateInfo | undefined {
  if (!ref) return undefined;
  return options.find((o) => o.ref === ref);
}

/** Notes rattachées à une référence de date (id de date ou `holiday:<clé>`), les non faites d'abord. */
export function notesForRef(notes: Note[], ref: string): Note[] {
  return notes.filter((n) => n.linkedDate === ref).sort((a, b) => Number(a.done) - Number(b.done));
}

/** Tri d'affichage : épinglées, puis récentes ; les faites à la fin. */
export function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => {
    if (a.done !== b.done) return Number(a.done) - Number(b.done);
    if (a.pinned !== b.pinned) return Number(b.pinned) - Number(a.pinned);
    return (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt);
  });
}

/** Texte des idées à joindre à un événement exporté (rappel sur le téléphone). */
export function notesSummaryForExport(notes: Note[], ref: string, locale: Locale): string {
  const list = notesForRef(notes, ref).filter((n) => !n.done);
  if (list.length === 0) return '';
  const head = locale === 'en' ? 'Ideas' : 'Idées';
  return `${head} :\n${list.map((n) => `• ${n.text}${n.details ? ` (${n.details})` : ''}`).join('\n')}`;
}

export function newNoteId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
