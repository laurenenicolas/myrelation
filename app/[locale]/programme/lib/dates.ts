import type { Locale } from '../../../../lib/i18n';

/**
 * Calendrier du couple : dates importantes (anniversaire du couple,
 * anniversaires, fêtes, dates perso), occurrences à venir, rappels et
 * export vers un agenda (fichier .ics, lien Google Agenda).
 *
 * Tout est calculé dans le navigateur à partir du store du programme.
 * Rien n'est envoyé à un serveur.
 */

export type DateKind = 'couple' | 'birthday' | 'holiday' | 'custom';

export type ImportantDate = {
  id: string;
  title: string;
  /** yyyy-mm-dd. Pour une date annuelle, l'année est celle de la première fois (naissance, début du couple). */
  date: string;
  kind: Exclude<DateKind, 'holiday'>;
  yearly: boolean;
  /** Rappels, en jours avant l'événement (0 = le jour même, 1 = la veille, 7 = une semaine avant). */
  reminders: number[];
  note?: string;
  emoji?: string;
  /** Dates créées automatiquement à partir du test, pour ne pas les recréer. */
  source?: 'quiz_couple' | 'quiz_user_birthday' | 'quiz_partner_birthday';
  /**
   * Mode Duo : false = je garde cette date pour moi (par défaut, une date est
   * partagée avec mon ou ma partenaire quand nos comptes sont reliés).
   */
  shared?: boolean;
  /** Mode Duo, à l'affichage seulement : prénom du ou de la partenaire dont vient cette date. */
  owner?: string;
};

export type HolidayRule =
  | { type: 'fixed'; month: number; day: number }
  | { type: 'easter'; offset: number }
  | { type: 'nthWeekday'; month: number; weekday: number; n: number }
  | { type: 'lastWeekday'; month: number; weekday: number }
  | { type: 'mothersDayFR' };

export type Holiday = {
  key: string;
  emoji: string;
  name: Record<Locale, string>;
  rule: HolidayRule;
  /** Cochée par défaut dans le calendrier */
  defaultOn: boolean;
};

/** Rappels proposés par défaut : une semaine avant, la veille, le jour même. */
export const DEFAULT_REMINDERS = [7, 1, 0];

export const HOLIDAYS: Holiday[] = [
  { key: 'new-year', emoji: '🎆', name: { fr: 'Nouvel An', en: 'New Year’s Day' }, rule: { type: 'fixed', month: 1, day: 1 }, defaultOn: true },
  { key: 'hug-day', emoji: '🤗', name: { fr: 'Journée internationale des câlins', en: 'National Hugging Day' }, rule: { type: 'fixed', month: 1, day: 21 }, defaultOn: false },
  { key: 'valentine', emoji: '❤️', name: { fr: 'Saint-Valentin', en: 'Valentine’s Day' }, rule: { type: 'fixed', month: 2, day: 14 }, defaultOn: true },
  { key: 'women-day', emoji: '💐', name: { fr: 'Journée internationale des droits des femmes', en: 'International Women’s Day' }, rule: { type: 'fixed', month: 3, day: 8 }, defaultOn: true },
  { key: 'easter', emoji: '🐣', name: { fr: 'Pâques', en: 'Easter' }, rule: { type: 'easter', offset: 0 }, defaultOn: true },
  { key: 'mothers-day-fr', emoji: '🌷', name: { fr: 'Fête des mères', en: 'Mother’s Day (France)' }, rule: { type: 'mothersDayFR' }, defaultOn: true },
  { key: 'fathers-day', emoji: '👔', name: { fr: 'Fête des pères', en: 'Father’s Day (France)' }, rule: { type: 'nthWeekday', month: 6, weekday: 0, n: 3 }, defaultOn: true },
  { key: 'music-day', emoji: '🎶', name: { fr: 'Fête de la musique', en: 'Fête de la musique' }, rule: { type: 'fixed', month: 6, day: 21 }, defaultOn: false },
  { key: 'kiss-day', emoji: '💋', name: { fr: 'Journée internationale du baiser', en: 'International Kissing Day' }, rule: { type: 'fixed', month: 7, day: 6 }, defaultOn: false },
  { key: 'halloween', emoji: '🎃', name: { fr: 'Halloween', en: 'Halloween' }, rule: { type: 'fixed', month: 10, day: 31 }, defaultOn: true },
  { key: 'kindness-day', emoji: '🌼', name: { fr: 'Journée mondiale de la gentillesse', en: 'World Kindness Day' }, rule: { type: 'fixed', month: 11, day: 13 }, defaultOn: false },
  { key: 'men-day', emoji: '🙋', name: { fr: 'Journée internationale des hommes', en: 'International Men’s Day' }, rule: { type: 'fixed', month: 11, day: 19 }, defaultOn: false },
  { key: 'christmas-eve', emoji: '🎁', name: { fr: 'Réveillon de Noël', en: 'Christmas Eve' }, rule: { type: 'fixed', month: 12, day: 24 }, defaultOn: false },
  { key: 'christmas', emoji: '🎄', name: { fr: 'Noël', en: 'Christmas' }, rule: { type: 'fixed', month: 12, day: 25 }, defaultOn: true },
  { key: 'new-years-eve', emoji: '🥂', name: { fr: 'Saint-Sylvestre', en: 'New Year’s Eve' }, rule: { type: 'fixed', month: 12, day: 31 }, defaultOn: true },
];

export const DEFAULT_HOLIDAYS_ON: string[] = HOLIDAYS.filter((h) => h.defaultOn).map((h) => h.key);

/* ------------------------------------------------------------------ */
/* Dates : helpers sans fuseau (tout en date civile locale)             */
/* ------------------------------------------------------------------ */

export function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** 'yyyy-mm-dd' ou 'yyyy-mm' → Date locale à minuit (jour 1 si le jour manque). Null si invalide. */
export function parseIso(iso: string | undefined | null): Date | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = m[3] ? Number(m[3]) : 1;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const date = new Date(y, mo - 1, d);
  if (date.getMonth() !== mo - 1) return null;
  return date;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function daysBetween(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86400000);
}

function sameMonthDay(d: Date, year: number): Date {
  // 29 février une année non bissextile → 28 février
  const month = d.getMonth();
  const day = d.getDate();
  const candidate = new Date(year, month, day);
  if (candidate.getMonth() !== month) return new Date(year, month + 1, 0);
  return candidate;
}

/* ------------------------------------------------------------------ */
/* Fêtes : calcul des dates                                             */
/* ------------------------------------------------------------------ */

/** Dimanche de Pâques (calendrier grégorien, algorithme de Meeus). */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = mars, 4 = avril
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function nthWeekdayOfMonth(year: number, month: number, weekday: number, n: number): Date {
  const first = new Date(year, month - 1, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  return new Date(year, month - 1, 1 + offset + (n - 1) * 7);
}

function lastWeekdayOfMonth(year: number, month: number, weekday: number): Date {
  const last = new Date(year, month, 0);
  const offset = (last.getDay() - weekday + 7) % 7;
  return new Date(year, month - 1, last.getDate() - offset);
}

/** Fête des mères en France : dernier dimanche de mai, ou premier dimanche de juin si c'est la Pentecôte. */
function mothersDayFR(year: number): Date {
  const lastSundayMay = lastWeekdayOfMonth(year, 5, 0);
  const pentecost = addDays(easterSunday(year), 49);
  if (daysBetween(lastSundayMay, pentecost) === 0) return nthWeekdayOfMonth(year, 6, 0, 1);
  return lastSundayMay;
}

export function holidayDateInYear(h: Holiday, year: number): Date {
  const r = h.rule;
  switch (r.type) {
    case 'fixed':
      return new Date(year, r.month - 1, r.day);
    case 'easter':
      return addDays(easterSunday(year), r.offset);
    case 'nthWeekday':
      return nthWeekdayOfMonth(year, r.month, r.weekday, r.n);
    case 'lastWeekday':
      return lastWeekdayOfMonth(year, r.month, r.weekday);
    case 'mothersDayFR':
      return mothersDayFR(year);
  }
}

/** Une fête dont la date se recalcule chaque année (pas de règle « même jour ») */
export function holidayIsMovable(h: Holiday): boolean {
  return h.rule.type !== 'fixed';
}

/* ------------------------------------------------------------------ */
/* Occurrences                                                          */
/* ------------------------------------------------------------------ */

export type Occurrence = {
  /** Jour de l'occurrence (minuit local) */
  date: Date;
  iso: string;
  title: string;
  emoji: string;
  kind: DateKind;
  /** Nième anniversaire (couple : années ensemble ; naissance : âge). Absent pour les fêtes et les dates uniques. */
  nth?: number;
  /** Date utilisateur d'origine (absent pour une fête) */
  item?: ImportantDate;
  holiday?: Holiday;
  reminders: number[];
};

export function kindEmoji(kind: DateKind): string {
  switch (kind) {
    case 'couple':
      return '💞';
    case 'birthday':
      return '🎂';
    case 'holiday':
      return '📅';
    default:
      return '⭐';
  }
}

function occurrencesOfItem(item: ImportantDate, from: Date, to: Date): Occurrence[] {
  const base = parseIso(item.date);
  if (!base) return [];
  const emoji = item.emoji || kindEmoji(item.kind);
  const out: Occurrence[] = [];
  if (!item.yearly) {
    if (base >= from && base <= to) {
      out.push({ date: base, iso: toIso(base), title: item.title, emoji, kind: item.kind, item, reminders: item.reminders });
    }
    return out;
  }
  for (let y = from.getFullYear(); y <= to.getFullYear(); y++) {
    const d = sameMonthDay(base, y);
    if (d < from || d > to) continue;
    const nth = y - base.getFullYear();
    out.push({
      date: d,
      iso: toIso(d),
      title: item.title,
      emoji,
      kind: item.kind,
      nth: nth > 0 ? nth : undefined,
      item,
      reminders: item.reminders,
    });
  }
  return out;
}

function occurrencesOfHoliday(h: Holiday, locale: Locale, from: Date, to: Date, reminders: number[]): Occurrence[] {
  const out: Occurrence[] = [];
  for (let y = from.getFullYear(); y <= to.getFullYear(); y++) {
    const d = holidayDateInYear(h, y);
    if (d < from || d > to) continue;
    out.push({ date: d, iso: toIso(d), title: h.name[locale] ?? h.name.fr, emoji: h.emoji, kind: 'holiday', holiday: h, reminders });
  }
  return out;
}

/**
 * Toutes les occurrences entre deux dates (incluses), triées par date :
 * dates de l'utilisateur + fêtes activées.
 */
export function occurrencesBetween(
  items: ImportantDate[],
  holidaysOn: string[],
  locale: Locale,
  from: Date,
  to: Date,
  holidayReminders: number[] = [7, 1],
): Occurrence[] {
  const f = startOfDay(from);
  const t = startOfDay(to);
  const out: Occurrence[] = [];
  for (const it of items) out.push(...occurrencesOfItem(it, f, t));
  for (const h of HOLIDAYS) {
    if (!holidaysOn.includes(h.key)) continue;
    out.push(...occurrencesOfHoliday(h, locale, f, t, holidayReminders));
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime() || a.title.localeCompare(b.title, locale));
}

/** Les prochaines occurrences à partir d'aujourd'hui, sur `days` jours. */
export function upcoming(items: ImportantDate[], holidaysOn: string[], locale: Locale, today: Date, days = 365): Occurrence[] {
  return occurrencesBetween(items, holidaysOn, locale, today, addDays(today, days));
}

/* ------------------------------------------------------------------ */
/* Pré-remplissage depuis le test                                        */
/* ------------------------------------------------------------------ */

export type QuizDateAnswers = { Q0?: string; Q1?: string; Q1B?: string };

/**
 * Dates suggérées à partir des réponses du test : début du couple (Q0),
 * date de naissance (Q1), date de naissance du ou de la partenaire (Q1B).
 */
export function suggestionsFromQuiz(
  answers: QuizDateAnswers,
  names: { firstName: string; partnerName: string },
  locale: Locale,
): Omit<ImportantDate, 'id'>[] {
  const out: Omit<ImportantDate, 'id'>[] = [];
  const partner = names.partnerName && names.partnerName !== 'ton partenaire' ? names.partnerName : '';
  const couple = parseIso(answers.Q0);
  if (couple) {
    out.push({
      title: locale === 'en' ? 'Our anniversary' : 'Notre anniversaire de couple',
      date: toIso(couple),
      kind: 'couple',
      yearly: true,
      reminders: DEFAULT_REMINDERS,
      emoji: '💞',
      source: 'quiz_couple',
    });
  }
  const me = parseIso(answers.Q1);
  if (me) {
    out.push({
      title: locale === 'en' ? 'My birthday' : 'Mon anniversaire',
      date: toIso(me),
      kind: 'birthday',
      yearly: true,
      reminders: DEFAULT_REMINDERS,
      emoji: '🎂',
      source: 'quiz_user_birthday',
    });
  }
  const them = parseIso(answers.Q1B);
  if (them) {
    out.push({
      title: partner
        ? locale === 'en'
          ? `${partner}’s birthday`
          : `Anniversaire de ${partner}`
        : locale === 'en'
          ? 'My partner’s birthday'
          : 'Anniversaire de mon ou ma partenaire',
      date: toIso(them),
      kind: 'birthday',
      yearly: true,
      reminders: DEFAULT_REMINDERS,
      emoji: '🎂',
      source: 'quiz_partner_birthday',
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Export agenda : fichier .ics et lien Google Agenda                    */
/* ------------------------------------------------------------------ */

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function icsDate(d: Date): string {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Replie les lignes à 75 octets comme le demande la RFC 5545. */
function foldLine(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const out: string[] = [];
  let current = '';
  let currentBytes = 0;
  for (const ch of line) {
    const b = new TextEncoder().encode(ch).length;
    const limit = out.length === 0 ? 75 : 74;
    if (currentBytes + b > limit) {
      out.push(current);
      current = ch;
      currentBytes = b;
    } else {
      current += ch;
      currentBytes += b;
    }
  }
  if (current) out.push(current);
  return out.join('\r\n ');
}

/** Déclencheur d'alarme : 9 h le jour même, la veille ou N jours avant (événement sur la journée, DTSTART à minuit). */
function alarmTrigger(daysBefore: number): string {
  if (daysBefore <= 0) return 'PT9H';
  if (daysBefore === 1) return '-PT15H';
  return `-P${daysBefore - 1}DT15H`;
}

function reminderLabel(daysBefore: number, locale: Locale): string {
  if (locale === 'en') {
    if (daysBefore <= 0) return 'Today';
    if (daysBefore === 1) return 'Tomorrow';
    return `In ${daysBefore} days`;
  }
  if (daysBefore <= 0) return 'Aujourd’hui';
  if (daysBefore === 1) return 'Demain';
  return `Dans ${daysBefore} jours`;
}

type IcsEvent = {
  uid: string;
  start: Date;
  summary: string;
  description: string;
  yearly: boolean;
  reminders: number[];
};

function icsEvent(e: IcsEvent, locale: Locale, stamp: string): string[] {
  const lines = [
    'BEGIN:VEVENT',
    `UID:${e.uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${icsDate(e.start)}`,
    `DTEND;VALUE=DATE:${icsDate(addDays(e.start, 1))}`,
  ];
  if (e.yearly) lines.push('RRULE:FREQ=YEARLY');
  lines.push(`SUMMARY:${icsEscape(e.summary)}`);
  if (e.description) lines.push(`DESCRIPTION:${icsEscape(e.description)}`);
  lines.push('TRANSP:TRANSPARENT');
  for (const r of [...new Set(e.reminders)].sort((a, b) => b - a)) {
    lines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape(`${reminderLabel(r, locale)} : ${e.summary}`)}`,
      `TRIGGER:${alarmTrigger(r)}`,
      'END:VALARM',
    );
  }
  lines.push('END:VEVENT');
  return lines;
}

function describe(o: Occurrence, locale: Locale): string {
  const parts: string[] = [];
  if (o.kind === 'couple' && o.item) {
    const y = parseIso(o.item.date)?.getFullYear();
    if (y) parts.push(locale === 'en' ? `Together since ${y}` : `Ensemble depuis ${y}`);
  }
  if (o.item?.note) parts.push(o.item.note);
  parts.push(locale === 'en' ? 'Added from MyLoveLab, our couple calendar.' : 'Ajouté depuis MyLoveLab, notre calendrier de couple.');
  return parts.join('\n');
}

/**
 * Fichier iCalendar complet : chaque date de l'utilisateur (répétée chaque
 * année si demandé) + les fêtes activées. Les fêtes à date fixe sont
 * annuelles ; les fêtes mobiles (Pâques, fête des mères…) sont écrites
 * pour les cinq prochaines années.
 */
export function buildIcs(
  items: ImportantDate[],
  holidaysOn: string[],
  locale: Locale,
  today: Date,
  /** Texte supplémentaire par date (ex. idées du pense-bête), clé = id de date ou `holiday:<clé>` */
  extra?: (ref: string) => string,
): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const name = locale === 'en' ? 'MyLoveLab · our dates' : 'MyLoveLab · nos dates';
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MyLoveLab//Calendrier du couple//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsEscape(name)}`,
  ];
  const year = today.getFullYear();
  for (const it of items) {
    const base = parseIso(it.date);
    if (!base) continue;
    // Point de départ de la répétition : la prochaine occurrence (pas l'année de naissance).
    let start = base;
    if (it.yearly) {
      start = sameMonthDay(base, year);
      if (start < startOfDay(today)) start = sameMonthDay(base, year + 1);
    }
    const occ: Occurrence = {
      date: start,
      iso: toIso(start),
      title: it.title,
      emoji: it.emoji || kindEmoji(it.kind),
      kind: it.kind,
      item: it,
      reminders: it.reminders,
    };
    lines.push(
      ...icsEvent(
        {
          uid: `mylovelab-${it.id}@mylovelab.fr`,
          start,
          summary: `${occ.emoji} ${it.title}`,
          description: [extra?.(it.id) ?? '', describe(occ, locale)].filter(Boolean).join('\n\n'),
          yearly: it.yearly,
          reminders: it.reminders,
        },
        locale,
        stamp,
      ),
    );
  }
  for (const h of HOLIDAYS) {
    if (!holidaysOn.includes(h.key)) continue;
    const title = `${h.emoji} ${h.name[locale] ?? h.name.fr}`;
    const description = extra?.(`holiday:${h.key}`) ?? '';
    if (!holidayIsMovable(h)) {
      let start = holidayDateInYear(h, year);
      if (start < startOfDay(today)) start = holidayDateInYear(h, year + 1);
      lines.push(
        ...icsEvent(
          { uid: `mylovelab-holiday-${h.key}@mylovelab.fr`, start, summary: title, description, yearly: true, reminders: [7, 1] },
          locale,
          stamp,
        ),
      );
    } else {
      for (let y = year; y < year + 5; y++) {
        const start = holidayDateInYear(h, y);
        if (start < startOfDay(today)) continue;
        lines.push(
          ...icsEvent(
            { uid: `mylovelab-holiday-${h.key}-${y}@mylovelab.fr`, start, summary: title, description, yearly: false, reminders: [7, 1] },
            locale,
            stamp,
          ),
        );
      }
    }
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

/** Fichier .ics d'une seule occurrence (annuelle si la date l'est). */
/** Référence d'une occurrence pour le pense-bête : id de la date, ou `holiday:<clé>`. */
export function occurrenceRef(o: Occurrence): string {
  return o.item ? o.item.id : `holiday:${o.holiday?.key ?? ''}`;
}

export function buildSingleIcs(o: Occurrence, locale: Locale, extra?: (ref: string) => string): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const yearly = o.item ? o.item.yearly : o.holiday ? !holidayIsMovable(o.holiday) : false;
  const uid = o.item ? `mylovelab-${o.item.id}@mylovelab.fr` : `mylovelab-holiday-${o.holiday?.key}-${o.iso}@mylovelab.fr`;
  const description = [extra?.(occurrenceRef(o)) ?? '', describe(o, locale)].filter(Boolean).join('\n\n');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MyLoveLab//Calendrier du couple//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...icsEvent(
      { uid, start: o.date, summary: `${o.emoji} ${o.title}`, description, yearly, reminders: o.reminders },
      locale,
      stamp,
    ),
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

/** Lien « Ajouter à Google Agenda » pour une occurrence (répétition annuelle si la date l'est). */
export function googleCalendarUrl(o: Occurrence, locale: Locale): string {
  const yearly = o.item ? o.item.yearly : o.holiday ? !holidayIsMovable(o.holiday) : false;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${o.emoji} ${o.title}`,
    dates: `${icsDate(o.date)}/${icsDate(addDays(o.date, 1))}`,
    details: describe(o, locale),
  });
  if (yearly) params.set('recur', 'RRULE:FREQ=YEARLY');
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Déclenche le téléchargement d'un fichier texte dans le navigateur. */
export function downloadTextFile(filename: string, content: string, mime = 'text/calendar;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ------------------------------------------------------------------ */
/* Import d'un fichier .ics (Google Agenda, Calendrier iPhone, Outlook)  */
/* ------------------------------------------------------------------ */

export type ImportedEvent = {
  title: string;
  /** yyyy-mm-dd */
  date: string;
  yearly: boolean;
  note?: string;
  uid?: string;
};

function icsUnescape(s: string): string {
  return s.replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\');
}

/**
 * Lit un fichier iCalendar et renvoie ses événements datés. On garde les
 * dates (jour) sans l'heure ; une règle RRULE FREQ=YEARLY devient « se
 * répète chaque année ». Les autres répétitions (hebdo, mensuelle) et les
 * événements sans titre ou sans date sont ignorés.
 */
export function parseIcs(text: string): ImportedEvent[] {
  // Dépliage des lignes (RFC 5545 : une ligne qui commence par un espace ou une tabulation continue la précédente).
  const unfolded = text.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
  const lines = unfolded.split('\n');
  const out: ImportedEvent[] = [];
  let cur: Partial<ImportedEvent> & { rrule?: string } | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (line === 'BEGIN:VEVENT') {
      cur = {};
      continue;
    }
    if (line === 'END:VEVENT') {
      if (cur && cur.title && cur.date) {
        const r = cur.rrule ?? '';
        const yearly = /FREQ=YEARLY/i.test(r);
        const otherRepeat = /FREQ=(DAILY|WEEKLY|MONTHLY)/i.test(r);
        if (!otherRepeat) out.push({ title: cur.title, date: cur.date, yearly, note: cur.note, uid: cur.uid });
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const head = line.slice(0, idx);
    const value = line.slice(idx + 1);
    const name = head.split(';')[0].toUpperCase();
    if (name === 'SUMMARY') cur.title = icsUnescape(value).trim().slice(0, 80);
    else if (name === 'DESCRIPTION') {
      const note = icsUnescape(value).trim();
      // On ne reprend pas nos propres mentions d'export.
      if (note && !/MyLoveLab/i.test(note)) cur.note = note.slice(0, 240);
    } else if (name === 'DTSTART') {
      const m = /^(\d{4})(\d{2})(\d{2})/.exec(value.trim());
      if (m) cur.date = `${m[1]}-${m[2]}-${m[3]}`;
    } else if (name === 'RRULE') cur.rrule = value;
    else if (name === 'UID') cur.uid = value.trim();
  }
  return out;
}

export type ImportResult = {
  added: Omit<ImportantDate, 'id'>[];
  skippedDuplicates: number;
  skippedOld: number;
  skippedHolidays: number;
};

/**
 * Transforme les événements lus en dates du calendrier : ignore nos fêtes
 * ré-importées, les doublons (même titre et même jour-mois) et les dates
 * uniques déjà passées ; propose « anniversaire » quand le titre le dit.
 */
export function prepareImport(events: ImportedEvent[], existing: ImportantDate[], today: Date, max = 200): ImportResult {
  const res: ImportResult = { added: [], skippedDuplicates: 0, skippedOld: 0, skippedHolidays: 0 };
  const key = (title: string, date: string) => `${title.trim().toLowerCase()}|${date.slice(5)}`;
  const seen = new Set(existing.map((d) => key(d.title, d.date)));
  for (const e of events) {
    if (res.added.length >= max) break;
    if (e.uid && e.uid.startsWith('mylovelab-holiday-')) {
      res.skippedHolidays += 1;
      continue;
    }
    const d = parseIso(e.date);
    if (!d) continue;
    if (!e.yearly && d < startOfDay(today)) {
      res.skippedOld += 1;
      continue;
    }
    const k = key(e.title, e.date);
    if (seen.has(k)) {
      res.skippedDuplicates += 1;
      continue;
    }
    seen.add(k);
    const isCouple = /mariage|wedding|pacs|fian|rencontre|ensemble|couple|amour|love/i.test(e.title);
    const isBirthday = !isCouple && /anniv|birthday|bday/i.test(e.title);
    res.added.push({
      title: e.title,
      date: e.date,
      kind: isCouple ? 'couple' : isBirthday ? 'birthday' : 'custom',
      yearly: e.yearly,
      reminders: DEFAULT_REMINDERS,
      note: e.note,
    });
  }
  return res;
}

/** Identifiant stable pour une nouvelle date. */
export function newDateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Libellé relatif court : « aujourd'hui », « demain », « dans 12 jours ». */
export function countdownLabel(days: number, locale: Locale): string {
  if (locale === 'en') {
    if (days === 0) return 'today';
    if (days === 1) return 'tomorrow';
    if (days < 0) return `${-days} day${-days > 1 ? 's' : ''} ago`;
    return `in ${days} day${days > 1 ? 's' : ''}`;
  }
  if (days === 0) return 'aujourd’hui';
  if (days === 1) return 'demain';
  if (days < 0) return `il y a ${-days} jour${-days > 1 ? 's' : ''}`;
  return `dans ${days} jour${days > 1 ? 's' : ''}`;
}

/** « 3 ans ensemble », « 27 ans » : libellé du nième anniversaire. */
export function nthLabel(o: Occurrence, locale: Locale): string {
  if (!o.nth) return '';
  if (o.kind === 'couple') {
    return locale === 'en' ? `${o.nth} year${o.nth > 1 ? 's' : ''} together` : `${o.nth} an${o.nth > 1 ? 's' : ''} ensemble`;
  }
  if (o.kind === 'birthday') {
    return locale === 'en' ? `${o.nth} years old` : `${o.nth} ans`;
  }
  return locale === 'en' ? `${o.nth} year${o.nth > 1 ? 's' : ''}` : `${o.nth} an${o.nth > 1 ? 's' : ''}`;
}

export function formatLongDate(d: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
}

export function formatMonthYear(d: Date, locale: Locale): string {
  const s = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { month: 'long', year: 'numeric' }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
