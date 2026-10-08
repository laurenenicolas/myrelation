'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { WindowChrome } from '../components/WindowChrome';
import { QuizGateScreen } from '../components/QuizGateScreen';
import { useProgrammeStore } from '../lib/store';
import { localePath, pick } from '../../../../lib/i18n';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import styles from '../programme.module.css';
import { startOfDay, countdownLabel, formatLongDate } from '../lib/dates';
import {
  NOTE_CATEGORIES,
  STARTER_PROMPTS,
  categoryMeta,
  linkableDates,
  findLinked,
  sortNotes,
  type Note,
  type NoteCategory,
} from '../lib/notes';

const STR = {
  fr: {
    title: 'Carnet',
    sub: 'Ton carnet à toi : idées cadeaux, sorties à tester, envies, choses à dire, et les pense-bêtes liés à une date. Tout reste sur cet appareil, personne d’autre ne le voit.',
    newNote: 'Nouvelle note',
    editNote: 'Modifier la note',
    fTitle: 'Titre',
    fTitlePlaceholder: 'ex. Idée cadeau pour Noël',
    fBody: 'Texte',
    fBodyPlaceholder: 'Écris ce que tu veux : une liste, un lien, une adresse, un indice qu’il ou elle a laissé…',
    fCategory: 'Catégorie',
    fDate: 'Rattacher à une date (facultatif)',
    noDate: 'Aucune date',
    fPinned: 'Épingler en haut',
    save: 'Enregistrer',
    cancel: 'Annuler',
    close: 'Fermer',
    delete: 'Supprimer',
    confirmDelete: 'Supprimer cette note ?',
    needTitle: 'Donne un titre à ta note.',
    all: 'Toutes',
    showDone: (n: number) => `Afficher les faites (${n})`,
    hideDone: 'Masquer les faites',
    howTitle: 'Comment ça marche',
    how1: 'Tu notes ce qui te passe par la tête : une idée de cadeau, un resto, une envie, une chose à dire.',
    how2: 'Si c’est pour une date précise, tu rattaches la note à cette date : elle s’affiche dans le calendrier et part dans le rappel envoyé à ton téléphone.',
    how3: 'Quand c’est fait, tu coches. Les notes importantes, tu les épingles en haut.',
    startersTitle: 'Pour commencer, quelques idées à cliquer',
    emptyFilter: 'Rien dans cette catégorie pour l’instant.',
    done: 'Fait',
    undo: 'À refaire',
    pin: 'Épingler',
    unpin: 'Désépingler',
    edit: 'Modifier',
    readMore: 'Lire la suite',
    readLess: 'Réduire',
    linked: (label: string, when: string) => `pour ${label} · ${when}`,
    linkedNoDate: (label: string) => `pour ${label}`,
    sideTitle: (n: number) => (n === 1 ? '1 note en cours' : `${n} notes en cours`),
    sideHint: 'Les notes rattachées à une date apparaissent dans le calendrier et dans les rappels de ton agenda.',
    openCalendar: 'Voir le calendrier',
    privacy: 'Ces notes restent dans ton navigateur. Rien n’est envoyé à MyLoveLab.',
  },
  en: {
    title: 'Notebook',
    sub: 'Your own notebook: gift ideas, places to try, wishes, things to say, and reminders tied to a date. Everything stays on this device, nobody else sees it.',
    newNote: 'New note',
    editNote: 'Edit the note',
    fTitle: 'Title',
    fTitlePlaceholder: 'e.g. Gift idea for Christmas',
    fBody: 'Text',
    fBodyPlaceholder: 'Write anything: a list, a link, an address, a hint they dropped…',
    fCategory: 'Category',
    fDate: 'Link to a date (optional)',
    noDate: 'No date',
    fPinned: 'Pin to the top',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    delete: 'Delete',
    confirmDelete: 'Delete this note?',
    needTitle: 'Give your note a title.',
    all: 'All',
    showDone: (n: number) => `Show done (${n})`,
    hideDone: 'Hide done',
    howTitle: 'How it works',
    how1: 'Write down whatever crosses your mind: a gift idea, a restaurant, a wish, something to say.',
    how2: 'If it is for a specific date, link the note to that date: it shows in the calendar and goes into the reminder sent to your phone.',
    how3: 'When it is done, tick it. Pin the important ones to the top.',
    startersTitle: 'To get started, a few ideas to click',
    emptyFilter: 'Nothing in this category yet.',
    done: 'Done',
    undo: 'Not done',
    pin: 'Pin',
    unpin: 'Unpin',
    edit: 'Edit',
    readMore: 'Read more',
    readLess: 'Show less',
    linked: (label: string, when: string) => `for ${label} · ${when}`,
    linkedNoDate: (label: string) => `for ${label}`,
    sideTitle: (n: number) => (n === 1 ? '1 note in progress' : `${n} notes in progress`),
    sideHint: 'Notes linked to a date show up in the calendar and in your calendar app’s reminders.',
    openCalendar: 'See the calendar',
    privacy: 'These notes stay in your browser. Nothing is sent to MyLoveLab.',
  },
};

type Draft = { text: string; details: string; category: NoteCategory; linkedDate: string; pinned: boolean };

const EMPTY_DRAFT: Draft = { text: '', details: '', category: 'autre', linkedDate: '', pinned: false };

const EXCERPT = 180;

export default function CarnetPage() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);

  const hasCompletedQuiz = useProgrammeStore((st) => st.hasCompletedQuiz);
  const notes = useProgrammeStore((st) => st.notes);
  const dates = useProgrammeStore((st) => st.dates);
  const holidaysOn = useProgrammeStore((st) => st.holidaysOn);
  const addNote = useProgrammeStore((st) => st.addNote);
  const updateNote = useProgrammeStore((st) => st.updateNote);
  const removeNote = useProgrammeStore((st) => st.removeNote);
  const toggleNoteDone = useProgrammeStore((st) => st.toggleNoteDone);
  const toggleNotePinned = useProgrammeStore((st) => st.toggleNotePinned);

  const today = useMemo(() => startOfDay(new Date()), []);
  const linkOptions = useMemo(() => linkableDates(dates, holidaysOn, locale, today), [dates, holidaysOn, locale, today]);

  const [editing, setEditing] = useState<Note | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [filter, setFilter] = useState<NoteCategory | 'all'>('all');
  const [showDone, setShowDone] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const titleRef = useRef<HTMLInputElement>(null);

  function openNew(preset?: Partial<Draft>) {
    setEditing('new');
    setDraft({ ...EMPTY_DRAFT, ...preset });
    setDraftError(null);
  }
  function openEdit(n: Note) {
    setEditing(n);
    setDraft({ text: n.text, details: n.details ?? '', category: n.category, linkedDate: n.linkedDate ?? '', pinned: n.pinned });
    setDraftError(null);
  }
  function closeEditor() {
    setEditing(null);
    setDraftError(null);
  }

  // Lien direct « ?pour=<ref> » depuis le calendrier : la fenêtre s'ouvre avec la date rattachée.
  useEffect(() => {
    if (!hydrated || !hasCompletedQuiz) return;
    try {
      const ref = new URLSearchParams(window.location.search).get('pour');
      if (ref) {
        setEditing('new');
        setDraft({ ...EMPTY_DRAFT, linkedDate: ref });
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      /* ignore */
    }
  }, [hydrated, hasCompletedQuiz]);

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

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz) return <QuizGateScreen />;

  const pending = notes.filter((n) => !n.done);
  const doneCount = notes.length - pending.length;
  const visible = sortNotes(notes).filter((n) => (filter === 'all' || n.category === filter) && (showDone || !n.done));
  const countByCat = (c: NoteCategory) => pending.filter((n) => n.category === c).length;

  function save() {
    const text = draft.text.trim();
    if (!text) {
      setDraftError(s.needTitle);
      return;
    }
    const payload = {
      text,
      details: draft.details.trim() || undefined,
      category: draft.category,
      linkedDate: draft.linkedDate || undefined,
      pinned: draft.pinned,
    };
    if (editing && editing !== 'new') updateNote(editing.id, payload);
    else addNote(payload);
    closeEditor();
  }
  function del(n: Note) {
    if (!window.confirm(s.confirmDelete)) return;
    removeNote(n.id);
    if (editing && editing !== 'new' && editing.id === n.id) closeEditor();
  }
  function linkedLabel(ref: string | undefined): string {
    const info = findLinked(ref, linkOptions);
    if (!info) return '';
    if (info.daysUntil === null) return s.linkedNoDate(`${info.emoji} ${info.label}`);
    return s.linked(`${info.emoji} ${info.label}`, countdownLabel(info.daysUntil, locale));
  }

  const newButton = (extraStyle?: React.CSSProperties) => (
    <button type="button" className={styles.calBtn} onClick={() => openNew()} style={extraStyle}>
      + {s.newNote}
    </button>
  );

  return (
    <WindowChrome>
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
          {newButton()}
        </div>

        <div className={styles.calLayout} style={{ marginTop: 22 }}>
          <div className={styles.col}>
            {notes.length === 0 ? (
              <>
                <div className={styles.card}>
                  <h3>{s.howTitle}</h3>
                  <ol className={styles.howList}>
                    <li>{s.how1}</li>
                    <li>{s.how2}</li>
                    <li>{s.how3}</li>
                  </ol>
                  {newButton({ marginTop: 14 })}
                </div>
                <div className={styles.card}>
                  <h3>{s.startersTitle}</h3>
                  <ul className={styles.calList} style={{ marginTop: 10 }}>
                    {STARTER_PROMPTS[locale].map((p) => {
                      const c = categoryMeta(p.category);
                      return (
                        <li key={p.text}>
                          <button type="button" className={styles.notePrompt} onClick={() => openNew({ text: p.text, category: p.category })}>
                            <span className={styles.calEmoji} style={{ background: c.bg, width: 32, height: 32, fontSize: 16 }} aria-hidden="true">
                              {c.emoji}
                            </span>
                            <span>{p.text}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            ) : (
              <>
                {/* Filtres */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className={`${styles.noteChip} ${filter === 'all' ? styles.noteChipOn : ''}`}
                    style={filter === 'all' ? { background: '#2A2A2A', color: '#fff', borderColor: '#2A2A2A' } : undefined}
                    onClick={() => setFilter('all')}
                  >
                    {s.all} ({pending.length})
                  </button>
                  {NOTE_CATEGORIES.map((c) => {
                    const on = filter === c.key;
                    const n = countByCat(c.key);
                    return (
                      <button
                        key={c.key}
                        type="button"
                        className={`${styles.noteChip} ${on ? styles.noteChipOn : ''}`}
                        style={on ? { background: c.bg, color: c.deep, borderColor: c.dot } : undefined}
                        onClick={() => setFilter(on ? 'all' : c.key)}
                      >
                        <span aria-hidden="true">{c.emoji}</span> {c.label[locale] ?? c.label.fr}
                        {n > 0 ? ` (${n})` : ''}
                      </button>
                    );
                  })}
                  {doneCount > 0 ? (
                    <button type="button" className={styles.link} style={{ marginLeft: 'auto' }} onClick={() => setShowDone((v) => !v)}>
                      {showDone ? s.hideDone : s.showDone(doneCount)}
                    </button>
                  ) : null}
                </div>

                {visible.length === 0 ? (
                  <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', margin: 0 }}>{s.emptyFilter}</p>
                ) : (
                  <ul className={styles.noteGrid}>
                    {visible.map((n) => {
                      const c = categoryMeta(n.category);
                      const long = (n.details?.length ?? 0) > EXCERPT;
                      const open = expanded[n.id] === true;
                      const body = n.details ? (long && !open ? `${n.details.slice(0, EXCERPT).trimEnd()}…` : n.details) : '';
                      return (
                        <li key={n.id} className={`${styles.noteCard} ${n.done ? styles.noteCardDone : ''}`} style={{ borderTopColor: c.dot }}>
                          <div className={styles.noteHead}>
                            <span className={styles.noteCat} style={{ background: c.bg, color: c.deep }}>
                              <span aria-hidden="true">{c.emoji}</span> {c.label[locale] ?? c.label.fr}
                            </span>
                            {n.pinned ? (
                              <span className={styles.notePinned} aria-label={s.pin} title={s.pin}>
                                📌
                              </span>
                            ) : null}
                          </div>
                          <button type="button" className={styles.noteOpen} onClick={() => openEdit(n)} title={s.edit}>
                            <p className={styles.noteText}>{n.text}</p>
                            {body ? <p className={styles.noteDetails}>{body}</p> : null}
                          </button>
                          {long ? (
                            <button type="button" className={styles.link} style={{ fontSize: 12.5 }} onClick={() => setExpanded({ ...expanded, [n.id]: !open })}>
                              {open ? s.readLess : s.readMore}
                            </button>
                          ) : null}
                          {n.linkedDate && linkedLabel(n.linkedDate) ? (
                            <Link href={localePath(locale, '/programme/calendrier')} className={styles.noteLinked}>
                              {linkedLabel(n.linkedDate)}
                            </Link>
                          ) : null}
                          <div className={styles.noteFoot}>
                            <label className={styles.calCheck} style={{ fontSize: 12.5 }}>
                              <input type="checkbox" checked={n.done} onChange={() => toggleNoteDone(n.id)} />
                              {n.done ? s.undo : s.done}
                            </label>
                            <div className={styles.calActions}>
                              <button type="button" className={styles.calIconBtn} onClick={() => toggleNotePinned(n.id)} title={n.pinned ? s.unpin : s.pin} aria-label={n.pinned ? s.unpin : s.pin} aria-pressed={n.pinned}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill={n.pinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M12 17v5M9 3h6l1 7 3 3H5l3-3 1-7z" />
                                </svg>
                              </button>
                              <button type="button" className={styles.calIconBtn} onClick={() => openEdit(n)} title={s.edit} aria-label={s.edit}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M4 20h4l10-10-4-4L4 16v4zM13 7l4 4" />
                                </svg>
                              </button>
                              <button type="button" className={styles.calIconBtn} onClick={() => del(n)} title={s.delete} aria-label={s.delete}>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                  <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </div>

          <div className={styles.col}>
            <div className={styles.card}>
              <h3>{s.sideTitle(pending.length)}</h3>
              <div className={styles.hSub}>{s.sideHint}</div>
              <Link href={localePath(locale, '/programme/calendrier')} className={styles.link}>
                {s.openCalendar}
              </Link>
            </div>
            <p style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5, margin: 0 }}>{s.privacy}</p>
          </div>
        </div>

        {/* Fenêtre de saisie */}
        {editing ? (
          <div className={styles.calBackdrop} onClick={closeEditor}>
            <div className={styles.calModal} role="dialog" aria-modal="true" aria-labelledby="note-modal-title" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
                <h3 id="note-modal-title" style={{ margin: 0 }}>{editing === 'new' ? s.newNote : s.editNote}</h3>
                <button type="button" className={styles.calIconBtn} onClick={closeEditor} aria-label={s.close} title={s.close}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              <form
                className={styles.calForm}
                onSubmit={(e) => {
                  e.preventDefault();
                  save();
                }}
              >
                <label className={styles.calLabel}>
                  {s.fTitle}
                  <input ref={titleRef} className={styles.calInput} value={draft.text} onChange={(e) => { const v = e.target.value; setDraft((d) => ({ ...d, text: v })); }} placeholder={s.fTitlePlaceholder} maxLength={120} style={{ fontSize: 15 }} />
                </label>
                <label className={styles.calLabel}>
                  {s.fBody}
                  <textarea className={styles.calInput} rows={5} value={draft.details} onChange={(e) => { const v = e.target.value; setDraft((d) => ({ ...d, details: v })); }} placeholder={s.fBodyPlaceholder} maxLength={2000} />
                </label>
                <div className={styles.calLabel}>
                  {s.fCategory}
                  <div className={styles.noteChips} role="radiogroup" aria-label={s.fCategory} style={{ marginTop: 2 }}>
                    {NOTE_CATEGORIES.map((c) => {
                      const on = draft.category === c.key;
                      return (
                        <button
                          key={c.key}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          className={`${styles.noteChip} ${on ? styles.noteChipOn : ''}`}
                          style={on ? { background: c.bg, color: c.deep, borderColor: c.dot } : undefined}
                          onClick={() => setDraft((d) => ({ ...d, category: c.key }))}
                        >
                          <span aria-hidden="true">{c.emoji}</span> {c.label[locale] ?? c.label.fr}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <label className={styles.calLabel}>
                  {s.fDate}
                  <select className={styles.calInput} value={draft.linkedDate} onChange={(e) => { const v = e.target.value; setDraft((d) => ({ ...d, linkedDate: v })); }}>
                    <option value="">{s.noDate}</option>
                    {linkOptions.map((o) => (
                      <option key={o.ref} value={o.ref}>
                        {o.emoji} {o.label}
                        {o.next ? ` · ${formatLongDate(o.next, locale)}` : ''}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={styles.calCheck}>
                  <input type="checkbox" checked={draft.pinned} onChange={(e) => { const v = e.target.checked; setDraft((d) => ({ ...d, pinned: v })); }} />
                  {s.fPinned}
                </label>
                {draftError ? (
                  <p role="alert" style={{ margin: 0, fontSize: 12.5, color: 'var(--rose-700, #B12541)' }}>
                    {draftError}
                  </p>
                ) : null}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                  <button type="submit" className={styles.calBtn}>
                    {s.save}
                  </button>
                  <button type="button" className={`${styles.calBtn} ${styles.calBtnGhost}`} onClick={closeEditor}>
                    {s.cancel}
                  </button>
                  {editing !== 'new' ? (
                    <button type="button" className={`${styles.calBtn} ${styles.calBtnGhost}`} style={{ marginLeft: 'auto', color: 'var(--rose)' }} onClick={() => del(editing)}>
                      {s.delete}
                    </button>
                  ) : null}
                </div>
              </form>
            </div>
          </div>
        ) : null}
      </div>
    </WindowChrome>
  );
}
