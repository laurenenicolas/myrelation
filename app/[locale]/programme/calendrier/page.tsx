'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { WindowChrome } from '../components/WindowChrome';
import { QuizGateScreen } from '../components/QuizGateScreen';
import { useProgrammeStore } from '../lib/store';
import { useQuizStore } from '../../test/lib/store';
import { pick } from '../../../../lib/i18n';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import styles from '../programme.module.css';
import {
  HOLIDAYS,
  DEFAULT_REMINDERS,
  occurrencesBetween,
  upcoming,
  suggestionsFromQuiz,
  buildIcs,
  buildSingleIcs,
  googleCalendarUrl,
  downloadTextFile,
  countdownLabel,
  nthLabel,
  formatLongDate,
  formatMonthYear,
  holidayDateInYear,
  toIso,
  parseIso,
  startOfDay,
  addDays,
  daysBetween,
  kindEmoji,
  parseIcs,
  prepareImport,
  occurrenceRef,
  type ImportantDate,
  type Occurrence,
  type DateKind,
} from '../lib/dates';
import { notesForRef, notesSummaryForExport } from '../lib/notes';
import Link from 'next/link';
import { localePath } from '../../../../lib/i18n';
import { useDuo } from '../../../../components/duo/DuoProvider';

const STR = {
  fr: {
    title: 'Notre calendrier',
    sub: 'Les dates qui comptent pour vous deux : anniversaires, fêtes, moments à ne pas rater. Tout reste sur cet appareil, et tu peux tout envoyer dans ton agenda.',
    upcomingTitle: 'À venir',
    upcomingSub: 'Les 12 prochains mois.',
    upcomingEmpty: 'Rien pour l’instant. Ajoute une date ou active quelques fêtes.',
    showMore: 'Voir toute l’année',
    showLess: 'Voir moins',
    addDate: 'Ajouter une date',
    editDate: 'Modifier la date',
    newDate: 'Nouvelle date',
    fTitle: 'Titre',
    fTitlePlaceholder: 'ex. Notre premier week-end',
    fDate: 'Date',
    fKind: 'Type',
    kinds: { couple: 'Notre couple', birthday: 'Anniversaire', custom: 'Date perso' } as Record<Exclude<DateKind, 'holiday'>, string>,
    fYearly: 'Se répète chaque année',
    fReminders: 'Rappels',
    rem7: 'Une semaine avant',
    rem1: 'La veille',
    rem0: 'Le jour même',
    fEmoji: 'Emoji',
    fNote: 'Note (facultatif)',
    fNotePlaceholder: 'Une idée de cadeau, un resto, un souvenir…',
    save: 'Enregistrer',
    cancel: 'Annuler',
    close: 'Fermer',
    delete: 'Supprimer',
    confirmDelete: 'Supprimer cette date ?',
    needTitle: 'Donne un titre à cette date.',
    needDate: 'Choisis une date valide.',
    holidaysTitle: 'Les fêtes à afficher',
    holidaysSub: 'Coche celles qui comptent pour vous. Les dates mobiles (Pâques, fête des mères) sont calculées chaque année.',
    exportTitle: 'Ton agenda',
    exportSub: 'Envoie tout le calendrier vers ton téléphone (iPhone, Google Agenda, Outlook), rappels compris : une semaine avant, la veille et le jour même à 9 h.',
    exportBtn: 'Télécharger le calendrier (.ics)',
    exportHelp: 'Sur iPhone, ouvre le fichier et touche « Ajouter tout ». Dans Google Agenda sur ordinateur : Paramètres, Importer et exporter, Importer. Chaque ligne a aussi un bouton Google pour ajouter une date à la fois.',
    importTitle: 'Importer un calendrier',
    importSub: 'Tu as déjà vos dates dans un agenda ? Importe-les ici depuis un fichier .ics.',
    importBtn: 'Importer un fichier (.ics)',
    importHelp: 'Google Agenda : Paramètres, Importer et exporter, Exporter (tu obtiens un fichier .zip à ouvrir, il contient un .ics par agenda). Calendrier sur Mac : Fichier, Exporter. Les rendez-vous passés et les répétitions hebdomadaires sont ignorés.',
    importResult: (added: number, dup: number, old: number) => {
      const parts = [added === 0 ? 'Aucune nouvelle date' : added === 1 ? '1 date importée' : `${added} dates importées`];
      if (dup) parts.push(`${dup} déjà présente${dup > 1 ? 's' : ''}`);
      if (old) parts.push(`${old} passée${old > 1 ? 's' : ''} ignorée${old > 1 ? 's' : ''}`);
      return parts.join(' · ') + '.';
    },
    importEmpty: 'Aucun événement lisible dans ce fichier.',
    importError: 'Impossible de lire ce fichier. Il faut un fichier .ics (format iCalendar).',
    google: 'Ajouter à Google Agenda',
    ics: 'Télécharger (.ics)',
    edit: 'Modifier',
    today: 'Aujourd’hui',
    weekdays: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    prevMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    selectedEmpty: 'Rien de prévu ce jour-là.',
    addOnDay: 'Ajouter une date ce jour-là',
    gridHint: 'Un clic sur un jour pour le voir, un deuxième clic sur le même jour (ou un clic droit, un appui long sur téléphone) pour y ajouter une date.',
    addIdea: 'Ajouter une note pour cette date',
    ideas: 'Notes',
    legendCouple: 'Notre couple',
    legendBirthday: 'Anniversaires',
    legendHoliday: 'Fêtes',
    legendCustom: 'Dates perso',
    seeded: 'Les dates de ton test (début du couple, anniversaires) ont été ajoutées automatiquement. Tu peux les modifier.',
    reseed: 'Reprendre les dates du test',
    privacy: 'Ces dates restent dans ton navigateur. Rien n’est envoyé à MyLoveLab.',
    privacyDuo: 'Tes dates partagées sont visibles par ton ou ta partenaire dans le Mode Duo ; celles que tu gardes pour toi restent dans ton navigateur.',
    fShared: 'Partager avec mon duo',
    fSharedHint: 'Décoche pour garder cette date pour toi.',
    fromPartner: (n: string) => `partagée par ${n}`,
    nextOn: (d: string) => `prochaine fois : ${d}`,
  },
  en: {
    title: 'Our calendar',
    sub: 'The dates that matter to the two of you: anniversaries, holidays, moments not to miss. Everything stays on this device, and you can send it all to your calendar app.',
    upcomingTitle: 'Coming up',
    upcomingSub: 'The next 12 months.',
    upcomingEmpty: 'Nothing yet. Add a date or turn on a few holidays.',
    showMore: 'Show the whole year',
    showLess: 'Show less',
    addDate: 'Add a date',
    editDate: 'Edit the date',
    newDate: 'New date',
    fTitle: 'Title',
    fTitlePlaceholder: 'e.g. Our first weekend away',
    fDate: 'Date',
    fKind: 'Type',
    kinds: { couple: 'Our relationship', birthday: 'Birthday', custom: 'Personal date' } as Record<Exclude<DateKind, 'holiday'>, string>,
    fYearly: 'Repeats every year',
    fReminders: 'Reminders',
    rem7: 'One week before',
    rem1: 'The day before',
    rem0: 'On the day',
    fEmoji: 'Emoji',
    fNote: 'Note (optional)',
    fNotePlaceholder: 'A gift idea, a restaurant, a memory…',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    delete: 'Delete',
    confirmDelete: 'Delete this date?',
    needTitle: 'Give this date a title.',
    needDate: 'Pick a valid date.',
    holidaysTitle: 'Holidays to show',
    holidaysSub: 'Tick the ones that matter to you. Moving dates (Easter, Mother’s Day) are computed every year.',
    exportTitle: 'Your calendar app',
    exportSub: 'Send the whole calendar to your phone (iPhone, Google Calendar, Outlook), reminders included: one week before, the day before and on the day at 9 am.',
    exportBtn: 'Download the calendar (.ics)',
    exportHelp: 'On iPhone, open the file and tap “Add all”. In Google Calendar on a computer: Settings, Import & export, Import. Each line also has a Google button to add one date at a time.',
    importTitle: 'Import a calendar',
    importSub: 'Already have your dates in a calendar app? Import them here from an .ics file.',
    importBtn: 'Import a file (.ics)',
    importHelp: 'Google Calendar: Settings, Import & export, Export (you get a .zip to open, with one .ics per calendar). Calendar on Mac: File, Export. Past appointments and weekly repeats are ignored.',
    importResult: (added: number, dup: number, old: number) => {
      const parts = [added === 0 ? 'No new date' : added === 1 ? '1 date imported' : `${added} dates imported`];
      if (dup) parts.push(`${dup} already there`);
      if (old) parts.push(`${old} past ${old > 1 ? 'dates' : 'date'} skipped`);
      return parts.join(' · ') + '.';
    },
    importEmpty: 'No readable event in this file.',
    importError: 'We couldn’t read this file. It needs to be an .ics file (iCalendar format).',
    google: 'Add to Google Calendar',
    ics: 'Download (.ics)',
    edit: 'Edit',
    today: 'Today',
    weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    selectedEmpty: 'Nothing planned that day.',
    addOnDay: 'Add a date on this day',
    gridHint: 'Tap a day to see it, tap the same day again (or right-click, or long-press on a phone) to add a date there.',
    addIdea: 'Add a note for this date',
    ideas: 'Notes',
    legendCouple: 'Our relationship',
    legendBirthday: 'Birthdays',
    legendHoliday: 'Holidays',
    legendCustom: 'Personal dates',
    seeded: 'The dates from your test (start of the relationship, birthdays) were added automatically. You can edit them.',
    reseed: 'Bring back the dates from the test',
    privacy: 'These dates stay in your browser. Nothing is sent to MyLoveLab.',
    privacyDuo: 'Your shared dates are visible to your partner in Duo mode; the ones you keep to yourself stay in your browser.',
    fShared: 'Share with my duo',
    fSharedHint: 'Untick to keep this date to yourself.',
    fromPartner: (n: string) => `shared by ${n}`,
    nextOn: (d: string) => `next: ${d}`,
  },
};

const KIND_COLORS: Record<DateKind, { dot: string; bg: string; deep: string }> = {
  couple: { dot: '#E63E5C', bg: '#FCEDEF', deep: '#B12541' },
  birthday: { dot: '#D9B45C', bg: '#FBF3DC', deep: '#8A6F2E' },
  holiday: { dot: '#9B7EC8', bg: '#F1ECF8', deep: '#6E5AA8' },
  custom: { dot: '#5A8B97', bg: '#F1F7F9', deep: '#3F6B75' },
};

type FormState = {
  title: string;
  date: string;
  kind: Exclude<DateKind, 'holiday'>;
  yearly: boolean;
  reminders: number[];
  emoji: string;
  note: string;
  shared: boolean;
};

const EMPTY_FORM: FormState = { title: '', date: '', kind: 'custom', yearly: true, reminders: DEFAULT_REMINDERS, emoji: '', note: '', shared: true };

/**
 * La page pose WindowChrome (qui fournit le DuoProvider) autour du contenu :
 * le contenu peut ainsi lire useDuo() (dates partagées, état du duo).
 */
export default function CalendrierPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const hasCompletedQuiz = useProgrammeStore((st) => st.hasCompletedQuiz);
  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz) return <QuizGateScreen />;
  return (
    <WindowChrome>
      <CalendrierContent />
    </WindowChrome>
  );
}

function CalendrierContent() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const hasCompletedQuiz = useProgrammeStore((st) => st.hasCompletedQuiz);
  const profile = useProgrammeStore((st) => st.profile);
  const dates = useProgrammeStore((st) => st.dates);
  const holidaysOn = useProgrammeStore((st) => st.holidaysOn);
  const datesSeeded = useProgrammeStore((st) => st.datesSeeded);
  const addDate = useProgrammeStore((st) => st.addDate);
  const addDates = useProgrammeStore((st) => st.addDates);
  const updateDate = useProgrammeStore((st) => st.updateDate);
  const removeDate = useProgrammeStore((st) => st.removeDate);
  const toggleHoliday = useProgrammeStore((st) => st.toggleHoliday);
  const seedDates = useProgrammeStore((st) => st.seedDates);
  const notes = useProgrammeStore((st) => st.notes);
  const answers = useQuizStore((st) => st.answers);
  // Mode Duo : les dates partagées par l'autre viennent s'ajouter (lecture seule).
  const duo = useDuo();
  const partnerDates = duo.partnerDates;
  const allDates = useMemo(() => [...dates, ...partnerDates], [dates, partnerDates]);
  // Idées du pense-bête jointes aux rappels exportés.
  const extraForExport = (ref: string) => notesSummaryForExport(notes, ref, locale);

  const quizDates = useMemo(
    () => ({
      Q0: typeof answers.Q0?.value === 'string' ? answers.Q0.value : undefined,
      Q1: typeof answers.Q1?.value === 'string' ? answers.Q1.value : undefined,
      Q1B: typeof answers.Q1B?.value === 'string' ? answers.Q1B.value : undefined,
    }),
    [answers],
  );
  const hasQuizDates = Boolean(quizDates.Q0 || quizDates.Q1 || quizDates.Q1B);

  // Pré-remplissage unique à partir du test (début du couple, anniversaires).
  const [justSeeded, setJustSeeded] = useState(false);
  useEffect(() => {
    if (!hydrated || datesSeeded || !hasCompletedQuiz) return;
    const sugg = suggestionsFromQuiz(quizDates, { firstName: profile.firstName, partnerName: profile.partnerName }, locale);
    seedDates(sugg);
    if (sugg.length > 0) setJustSeeded(true);
  }, [hydrated, datesSeeded, hasCompletedQuiz, quizDates, profile.firstName, profile.partnerName, locale, seedDates]);

  const today = useMemo(() => startOfDay(new Date()), []);
  const [cursor, setCursor] = useState<Date>(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [editing, setEditing] = useState<ImportantDate | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Lien direct « ?ajouter=1 » (depuis le profil) : la fenêtre d'ajout s'ouvre tout de suite.
  useEffect(() => {
    if (!hydrated || !hasCompletedQuiz) return;
    try {
      if (new URLSearchParams(window.location.search).get('ajouter') === '1') {
        setEditing('new');
        setForm({ ...EMPTY_FORM, date: toIso(today) });
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      /* ignore */
    }
  }, [hydrated, hasCompletedQuiz, today]);

  // Fenêtre : focus sur le titre, Échap pour fermer, page figée derrière.
  useEffect(() => {
    if (!editing) return;
    const t = setTimeout(() => titleRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [editing]);

  // Occurrences du mois affiché (avec une marge pour les jours des mois voisins visibles).
  const monthStart = cursor;
  const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  const monthOccurrences = useMemo(
    () => occurrencesBetween(allDates, holidaysOn, locale, addDays(monthStart, -7), addDays(monthEnd, 14)),
    [allDates, holidaysOn, locale, monthStart, monthEnd],
  );
  const byDay = useMemo(() => {
    const m = new Map<string, Occurrence[]>();
    for (const o of monthOccurrences) {
      const list = m.get(o.iso) ?? [];
      list.push(o);
      m.set(o.iso, list);
    }
    return m;
  }, [monthOccurrences]);

  const upcomingList = useMemo(() => upcoming(allDates, holidaysOn, locale, today, 365), [allDates, holidaysOn, locale, today]);
  const visibleUpcoming = showAll ? upcomingList : upcomingList.slice(0, 8);

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz) return <QuizGateScreen />;

  // Grille : lundi en premier, 6 semaines.
  const firstOffset = (monthStart.getDay() + 6) % 7;
  const cells: Date[] = [];
  for (let i = 0; i < 42; i++) cells.push(addDays(monthStart, i - firstOffset));
  const selectedList = selected ? (byDay.get(selected) ?? []) : [];

  function openNew(dateIso?: string) {
    setEditing('new');
    setForm({ ...EMPTY_FORM, date: dateIso ?? toIso(today) });
    setFormError(null);
  }
  function openEdit(item: ImportantDate) {
    setEditing(item);
    setForm({
      title: item.title,
      date: item.date,
      kind: item.kind,
      yearly: item.yearly,
      reminders: item.reminders,
      emoji: item.emoji ?? '',
      note: item.note ?? '',
      shared: item.shared !== false,
    });
    setFormError(null);
  }
  function closeForm() {
    setEditing(null);
    setFormError(null);
  }
  function toggleReminder(n: number) {
    setForm((f) => ({ ...f, reminders: f.reminders.includes(n) ? f.reminders.filter((x) => x !== n) : [...f.reminders, n] }));
  }
  function saveForm() {
    const title = form.title.trim();
    if (!title) return setFormError(s.needTitle);
    if (!parseIso(form.date)) return setFormError(s.needDate);
    const payload: Omit<ImportantDate, 'id'> = {
      title,
      date: form.date,
      kind: form.kind,
      yearly: form.yearly,
      reminders: [...form.reminders].sort((a, b) => b - a),
      emoji: form.emoji.trim() || undefined,
      note: form.note.trim() || undefined,
      shared: form.shared,
    };
    if (editing && editing !== 'new') updateDate(editing.id, { ...payload, source: editing.source });
    else addDate(payload);
    closeForm();
  }
  function deleteItem(item: ImportantDate) {
    if (!window.confirm(s.confirmDelete)) return;
    removeDate(item.id);
    if (editing && editing !== 'new' && editing.id === item.id) closeForm();
  }
  function downloadAll() {
    downloadTextFile(locale === 'en' ? 'mylovelab-our-dates.ics' : 'mylovelab-nos-dates.ics', buildIcs(dates, holidaysOn, locale, today, extraForExport));
  }
  function downloadOne(o: Occurrence) {
    const base = (o.title || 'date').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    downloadTextFile(`mylovelab-${base || 'date'}.ics`, buildSingleIcs(o, locale, extraForExport));
  }
  async function onImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      if (!/BEGIN:VCALENDAR/i.test(text)) {
        setImportMsg(s.importError);
        return;
      }
      const events = parseIcs(text);
      if (events.length === 0) {
        setImportMsg(s.importEmpty);
        return;
      }
      const res = prepareImport(events, dates, today);
      if (res.added.length > 0) addDates(res.added);
      setImportMsg(s.importResult(res.added.length, res.skippedDuplicates, res.skippedOld));
    } catch {
      setImportMsg(s.importError);
    }
  }

  const legend: { kind: DateKind; label: string }[] = [
    { kind: 'couple', label: s.legendCouple },
    { kind: 'birthday', label: s.legendBirthday },
    { kind: 'holiday', label: s.legendHoliday },
    { kind: 'custom', label: s.legendCustom },
  ];

  function renderRow(o: Occurrence, withNotes = false) {
    const days = daysBetween(today, o.date);
    const c = KIND_COLORS[o.kind];
    const nth = nthLabel(o, locale);
    const gUrl = googleCalendarUrl(o, locale);
    const ref = occurrenceRef(o);
    const linked = notesForRef(notes, ref).filter((n) => !n.done);
    return (
      <li key={`${o.iso}-${o.item?.id ?? o.holiday?.key}`} className={styles.calRow} style={withNotes ? { flexWrap: 'wrap' } : undefined}>
        <span className={styles.calEmoji} style={{ background: c.bg }} aria-hidden="true">
          {o.emoji}
        </span>
        <div className={styles.calRowBody}>
          <div className={styles.calRowTitle}>
            {o.title}
            {linked.length > 0 ? (
              <span className={styles.noteBadge} title={s.ideas} aria-label={`${linked.length} ${s.ideas}`}>
                💡 {linked.length}
              </span>
            ) : null}
          </div>
          <div className={styles.calRowMeta}>
            {formatLongDate(o.date, locale)}
            {nth ? ` · ${nth}` : ''}
            {o.item?.owner ? ` · ${s.fromPartner(o.item.owner)}` : ''}
          </div>
          {withNotes && linked.length > 0 ? (
            <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 12.5, color: 'var(--ink)', lineHeight: 1.5 }}>
              {linked.map((n) => (
                <li key={n.id}>{n.text}</li>
              ))}
            </ul>
          ) : null}
          {withNotes ? (
            <Link href={localePath(locale, `/programme/carnet?pour=${encodeURIComponent(ref)}`)} className={styles.link} style={{ display: 'inline-block', marginTop: 6, fontSize: 12.5 }}>
              💡 {s.addIdea}
            </Link>
          ) : null}
        </div>
        <span className={styles.calCountdown} style={{ background: c.bg, color: c.deep }}>
          {countdownLabel(days, locale)}
        </span>
        <div className={styles.calActions}>
          <a className={styles.calIconBtn} href={gUrl} target="_blank" rel="noopener noreferrer" title={s.google} aria-label={s.google}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" />
            </svg>
          </a>
          <button type="button" className={styles.calIconBtn} onClick={() => downloadOne(o)} title={s.ics} aria-label={s.ics}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
            </svg>
          </button>
          {o.item && !o.item.owner ? (
            <button type="button" className={styles.calIconBtn} onClick={() => openEdit(o.item!)} title={s.edit} aria-label={s.edit}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 20h4l10-10-4-4L4 16v4zM13 7l4 4" />
              </svg>
            </button>
          ) : null}
        </div>
      </li>
    );
  }

  const addButton = (extraStyle?: React.CSSProperties) => (
    <button type="button" className={styles.calBtn} onClick={() => openNew()} style={extraStyle}>
      + {s.addDate}
    </button>
  );

  return (
    <>
      <div className={styles.view}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14, marginBottom: 6 }}>
          <div style={{ maxWidth: 640 }}>
            <h1
              style={{
                fontFamily: 'var(--font-display), Manrope, ui-sans-serif, system-ui, sans-serif',
                fontSize: 38,
                margin: '0 0 4px',
                fontWeight: 700,
                letterSpacing: '-0.035em',
              }}
            >
              {s.title}
            </h1>
            <p className={styles.pageSub} style={{ marginBottom: 0 }}>{s.sub}</p>
          </div>
          {addButton()}
        </div>
        {justSeeded ? (
          <p style={{ fontSize: 12.5, color: 'var(--ink-soft)', margin: '10px 0 0' }}>{s.seeded}</p>
        ) : null}

        <div className={styles.calLayout} style={{ marginTop: 22 }}>
          {/* Colonne principale : grille + à venir */}
          <div className={styles.col}>
            <div className={styles.card}>
              <div className={styles.calHeader}>
                <button type="button" className={styles.calNavBtn} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} aria-label={s.prevMonth}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className={styles.calMonth}>{formatMonthYear(cursor, locale)}</span>
                  <button
                    type="button"
                    className={`${styles.calBtn} ${styles.calBtnGhost}`}
                    style={{ padding: '5px 10px', fontSize: 11.5 }}
                    onClick={() => {
                      setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
                      setSelected(toIso(today));
                    }}
                  >
                    {s.today}
                  </button>
                </div>
                <button type="button" className={styles.calNavBtn} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} aria-label={s.nextMonth}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                </button>
              </div>
              <div className={styles.calWeekdays} aria-hidden="true">
                {s.weekdays.map((w, i) => (
                  <span key={i}>{w}</span>
                ))}
              </div>
              <div className={styles.calCells} role="grid">
                {cells.map((d) => {
                  const iso = toIso(d);
                  const inMonth = d.getMonth() === cursor.getMonth();
                  const isToday = daysBetween(today, d) === 0;
                  const occ = byDay.get(iso) ?? [];
                  const cls = [
                    styles.calCell,
                    inMonth ? '' : styles.calCellMuted,
                    isToday ? styles.calCellToday : '',
                    selected === iso ? styles.calCellSelected : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return (
                    <button
                      key={iso}
                      type="button"
                      role="gridcell"
                      className={cls}
                      onClick={() => (selected === iso ? openNew(iso) : setSelected(iso))}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setSelected(iso);
                        openNew(iso);
                      }}
                      aria-label={`${formatLongDate(d, locale)}${occ.length ? ` · ${occ.map((o) => o.title).join(', ')}` : ''}`}
                      aria-pressed={selected === iso}
                      title={selected === iso ? s.addOnDay : undefined}
                    >
                      <span className={styles.calDay}>{d.getDate()}</span>
                      {occ.length > 0 ? (
                        <span className={styles.calDots} aria-hidden="true">
                          {occ.slice(0, 3).map((o, i) => (
                            <span key={i} className={styles.calDot} style={{ background: KIND_COLORS[o.kind].dot }} />
                          ))}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              <div className={styles.calLegend} aria-hidden="true">
                {legend.map((l) => (
                  <span key={l.kind}>
                    <span className={styles.calDot} style={{ background: KIND_COLORS[l.kind].dot }} />
                    {l.label}
                  </span>
                ))}
              </div>
              <p style={{ fontSize: 12, color: 'var(--ink-soft)', margin: '10px 0 0', lineHeight: 1.5 }}>{s.gridHint}</p>

              {selected ? (
                <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                    <strong style={{ fontSize: 14 }}>{formatLongDate(parseIso(selected) ?? today, locale)}</strong>
                    <button type="button" className={`${styles.calBtn} ${styles.calBtnGhost}`} style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => openNew(selected)}>
                      + {s.addOnDay}
                    </button>
                  </div>
                  {selectedList.length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: 0 }}>{s.selectedEmpty}</p>
                  ) : (
                    <ul className={styles.calList}>{selectedList.map((o) => renderRow(o, true))}</ul>
                  )}
                </div>
              ) : null}
            </div>

            <div className={styles.card}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <div>
                  <h3>{s.upcomingTitle}</h3>
                  <div className={styles.hSub}>{s.upcomingSub}</div>
                </div>
                {addButton({ padding: '7px 13px', fontSize: 12.5, flexShrink: 0 })}
              </div>
              {upcomingList.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: 0 }}>{s.upcomingEmpty}</p>
              ) : (
                <>
                  <ul className={styles.calList}>{visibleUpcoming.map((o) => renderRow(o))}</ul>
                  {upcomingList.length > 8 ? (
                    <button type="button" className={styles.link} style={{ marginTop: 12 }} onClick={() => setShowAll((v) => !v)}>
                      {showAll ? s.showLess : s.showMore}
                    </button>
                  ) : null}
                </>
              )}
            </div>
          </div>

          {/* Colonne secondaire : fêtes, puis agenda (export / import) */}
          <div className={styles.col}>
            <div className={styles.card}>
              <h3>{s.holidaysTitle}</h3>
              <div className={styles.hSub}>{s.holidaysSub}</div>
              <div>
                {HOLIDAYS.map((h) => {
                  const on = holidaysOn.includes(h.key);
                  let next = holidayDateInYear(h, today.getFullYear());
                  if (next < today) next = holidayDateInYear(h, today.getFullYear() + 1);
                  return (
                    <div key={h.key} className={styles.calToggleRow}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <span aria-hidden="true" style={{ fontSize: 16 }}>{h.emoji}</span>
                        <span style={{ minWidth: 0 }}>
                          <span style={{ display: 'block', fontWeight: 500 }}>{h.name[locale] ?? h.name.fr}</span>
                          <span style={{ display: 'block', fontSize: 11.5, color: 'var(--ink-soft)' }}>{s.nextOn(formatLongDate(next, locale))}</span>
                        </span>
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={on}
                        aria-label={h.name[locale] ?? h.name.fr}
                        className={`${styles.calSwitch} ${on ? styles.calSwitchOn : ''}`}
                        onClick={() => toggleHoliday(h.key)}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={styles.card}>
              <h3>{s.exportTitle}</h3>
              <div className={styles.hSub}>{s.exportSub}</div>
              <button type="button" className={styles.calBtn} onClick={downloadAll} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
                </svg>
                {s.exportBtn}
              </button>
              <p style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5, margin: '12px 0 0' }}>{s.exportHelp}</p>
            </div>

            <div className={styles.card}>
              <h3>{s.importTitle}</h3>
              <div className={styles.hSub}>{s.importSub}</div>
              <input ref={fileRef} type="file" accept=".ics,text/calendar" onChange={onImportFile} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
              <button type="button" className={`${styles.calBtn} ${styles.calBtnGhost}`} onClick={() => fileRef.current?.click()} style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 16V5M7 10l5-5 5 5M5 20h14" />
                </svg>
                {s.importBtn}
              </button>
              {importMsg ? (
                <p role="status" style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500, margin: '12px 0 0' }}>
                  {importMsg}
                </p>
              ) : null}
              <p style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5, margin: '12px 0 0' }}>{s.importHelp}</p>
            </div>

            <p style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5, margin: 0 }}>
              {duo.status === 'linked' ? s.privacyDuo : s.privacy}
              {hasQuizDates ? (
                <>
                  {' '}
                  <button
                    type="button"
                    className={styles.link}
                    style={{ display: 'inline', padding: 0 }}
                    onClick={() => {
                      seedDates(suggestionsFromQuiz(quizDates, { firstName: profile.firstName, partnerName: profile.partnerName }, locale));
                      setJustSeeded(true);
                    }}
                  >
                    {s.reseed}
                  </button>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {/* Fenêtre d'ajout / modification */}
        {editing ? (
          <div className={styles.calBackdrop} onClick={closeForm}>
            <div
              className={styles.calModal}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cal-modal-title"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
                <h3 id="cal-modal-title" style={{ margin: 0 }}>{editing === 'new' ? s.newDate : s.editDate}</h3>
                <button type="button" className={styles.calIconBtn} onClick={closeForm} aria-label={s.close} title={s.close}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              <form
                className={styles.calForm}
                onSubmit={(e) => {
                  e.preventDefault();
                  saveForm();
                }}
              >
                <label className={styles.calLabel}>
                  {s.fTitle}
                  <input ref={titleRef} className={styles.calInput} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={s.fTitlePlaceholder} maxLength={80} />
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label className={styles.calLabel}>
                    {s.fDate}
                    <input className={styles.calInput} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                  </label>
                  <label className={styles.calLabel}>
                    {s.fKind}
                    <select className={styles.calInput} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as FormState['kind'] })}>
                      {(Object.keys(s.kinds) as Array<Exclude<DateKind, 'holiday'>>).map((k) => (
                        <option key={k} value={k}>
                          {s.kinds[k]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <label className={styles.calLabel}>
                    {s.fEmoji}
                    <input className={styles.calInput} value={form.emoji} onChange={(e) => setForm({ ...form, emoji: e.target.value })} placeholder={kindEmoji(form.kind)} maxLength={4} />
                  </label>
                  <label className={styles.calCheck} style={{ alignSelf: 'end', paddingBottom: 9 }}>
                    <input type="checkbox" checked={form.yearly} onChange={(e) => setForm({ ...form, yearly: e.target.checked })} />
                    {s.fYearly}
                  </label>
                </div>
                <div className={styles.calLabel}>
                  {s.fReminders}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 2 }}>
                    {[
                      { n: 7, label: s.rem7 },
                      { n: 1, label: s.rem1 },
                      { n: 0, label: s.rem0 },
                    ].map((r) => (
                      <label key={r.n} className={styles.calCheck}>
                        <input type="checkbox" checked={form.reminders.includes(r.n)} onChange={() => toggleReminder(r.n)} />
                        {r.label}
                      </label>
                    ))}
                  </div>
                </div>
                <label className={styles.calLabel}>
                  {s.fNote}
                  <textarea className={styles.calInput} rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder={s.fNotePlaceholder} maxLength={240} />
                </label>
                {duo.status === 'linked' ? (
                  <label className={styles.calCheck} title={s.fSharedHint}>
                    <input type="checkbox" checked={form.shared} onChange={(e) => setForm({ ...form, shared: e.target.checked })} />
                    {s.fShared}
                    <span style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>({s.fSharedHint})</span>
                  </label>
                ) : null}
                {formError ? (
                  <p role="alert" style={{ margin: 0, fontSize: 12.5, color: 'var(--rose-700, #B12541)' }}>
                    {formError}
                  </p>
                ) : null}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                  <button type="submit" className={styles.calBtn}>
                    {s.save}
                  </button>
                  <button type="button" className={`${styles.calBtn} ${styles.calBtnGhost}`} onClick={closeForm}>
                    {s.cancel}
                  </button>
                  {editing !== 'new' ? (
                    <button type="button" className={`${styles.calBtn} ${styles.calBtnGhost}`} style={{ marginLeft: 'auto', color: 'var(--rose)' }} onClick={() => deleteItem(editing)}>
                      {s.delete}
                    </button>
                  ) : null}
                </div>
              </form>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
