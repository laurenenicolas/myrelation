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
    title: 'Pense-bête',
    sub: 'Idées cadeaux, sorties, envies, choses à dire ou à faire pour une date précise. Note vite, retrouve au bon moment.',
    placeholder: 'Une idée, un cadeau, une envie…',
    add: 'Ajouter',
    details: 'Détails',
    detailsPlaceholder: 'Où, combien, un lien, un indice…',
    forDate: 'Pour une date',
    noDate: 'Aucune date',
    all: 'Toutes',
    showDone: (n: number) => `Afficher les faites (${n})`,
    hideDone: 'Masquer les faites',
    empty: 'Ton pense-bête est vide. Quelques idées pour commencer :',
    emptyFilter: 'Rien dans cette catégorie pour l’instant.',
    done: 'Fait',
    undo: 'À refaire',
    pin: 'Épingler',
    unpin: 'Désépingler',
    edit: 'Modifier',
    delete: 'Supprimer',
    confirmDelete: 'Supprimer cette idée ?',
    save: 'Enregistrer',
    cancel: 'Annuler',
    needText: 'Écris d’abord ton idée.',
    linked: (label: string, when: string) => `pour ${label} · ${when}`,
    linkedNoDate: (label: string) => `pour ${label}`,
    calendarHint: 'Les idées rattachées à une date apparaissent dans le calendrier et dans les rappels envoyés à ton téléphone.',
    openCalendar: 'Voir le calendrier',
    privacy: 'Ces notes restent dans ton navigateur. Rien n’est envoyé à MyLoveLab.',
    count: (n: number) => (n === 1 ? '1 idée' : `${n} idées`),
    addedOn: (d: string) => `ajouté le ${d}`,
    category: 'Catégorie',
  },
  en: {
    title: 'Notes',
    sub: 'Gift ideas, outings, wishes, things to say or do for a specific date. Jot it down fast, find it at the right time.',
    placeholder: 'An idea, a gift, a wish…',
    add: 'Add',
    details: 'Details',
    detailsPlaceholder: 'Where, how much, a link, a hint…',
    forDate: 'For a date',
    noDate: 'No date',
    all: 'All',
    showDone: (n: number) => `Show done (${n})`,
    hideDone: 'Hide done',
    empty: 'Your notes are empty. A few ideas to start:',
    emptyFilter: 'Nothing in this category yet.',
    done: 'Done',
    undo: 'Not done',
    pin: 'Pin',
    unpin: 'Unpin',
    edit: 'Edit',
    delete: 'Delete',
    confirmDelete: 'Delete this idea?',
    save: 'Save',
    cancel: 'Cancel',
    needText: 'Write your idea first.',
    linked: (label: string, when: string) => `for ${label} · ${when}`,
    linkedNoDate: (label: string) => `for ${label}`,
    calendarHint: 'Ideas linked to a date show up in the calendar and in the reminders sent to your phone.',
    openCalendar: 'See the calendar',
    privacy: 'These notes stay in your browser. Nothing is sent to MyLoveLab.',
    count: (n: number) => (n === 1 ? '1 idea' : `${n} ideas`),
    addedOn: (d: string) => `added on ${d}`,
    category: 'Category',
  },
};

type Draft = { text: string; details: string; category: NoteCategory; linkedDate: string };

const EMPTY_DRAFT: Draft = { text: '', details: '', category: 'cadeau', linkedDate: '' };

export default function PenseBetePage() {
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

  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [showDetails, setShowDetails] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [filter, setFilter] = useState<NoteCategory | 'all'>('all');
  const [showDone, setShowDone] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Draft>(EMPTY_DRAFT);
  const inputRef = useRef<HTMLInputElement>(null);

  // Lien direct « ?pour=<ref> » depuis le calendrier : la date est pré-rattachée.
  useEffect(() => {
    if (!hydrated || !hasCompletedQuiz) return;
    try {
      const ref = new URLSearchParams(window.location.search).get('pour');
      if (ref) {
        setDraft((d) => ({ ...d, linkedDate: ref }));
        window.history.replaceState(null, '', window.location.pathname);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    } catch {
      /* ignore */
    }
  }, [hydrated, hasCompletedQuiz]);

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  if (!hasCompletedQuiz) return <QuizGateScreen />;

  const doneCount = notes.filter((n) => n.done).length;
  const visible = sortNotes(notes).filter((n) => (filter === 'all' || n.category === filter) && (showDone || !n.done));
  const countByCat = (c: NoteCategory) => notes.filter((n) => n.category === c && !n.done).length;

  function submitDraft() {
    const text = draft.text.trim();
    if (!text) {
      setDraftError(s.needText);
      return;
    }
    addNote({ text, details: draft.details.trim() || undefined, category: draft.category, linkedDate: draft.linkedDate || undefined });
    setDraft({ ...EMPTY_DRAFT, category: draft.category, linkedDate: draft.linkedDate });
    setShowDetails(false);
    setDraftError(null);
    inputRef.current?.focus();
  }
  function startEdit(n: Note) {
    setEditingId(n.id);
    setEditDraft({ text: n.text, details: n.details ?? '', category: n.category, linkedDate: n.linkedDate ?? '' });
  }
  function saveEdit() {
    if (!editingId) return;
    const text = editDraft.text.trim();
    if (!text) return;
    updateNote(editingId, {
      text,
      details: editDraft.details.trim() || undefined,
      category: editDraft.category,
      linkedDate: editDraft.linkedDate || undefined,
    });
    setEditingId(null);
  }
  function del(n: Note) {
    if (!window.confirm(s.confirmDelete)) return;
    removeNote(n.id);
    if (editingId === n.id) setEditingId(null);
  }
  function usePrompt(p: { category: NoteCategory; text: string }) {
    setDraft((d) => ({ ...d, text: p.text, category: p.category }));
    inputRef.current?.focus();
  }

  function linkedLabel(ref: string | undefined): string {
    const info = findLinked(ref, linkOptions);
    if (!info) return '';
    if (info.daysUntil === null) return s.linkedNoDate(`${info.emoji} ${info.label}`);
    return s.linked(`${info.emoji} ${info.label}`, countdownLabel(info.daysUntil, locale));
  }

  const dateSelect = (value: string, onChange: (v: string) => void) => (
    <select className={styles.calInput} value={value} onChange={(e) => onChange(e.target.value)} aria-label={s.forDate}>
      <option value="">{s.noDate}</option>
      {linkOptions.map((o) => (
        <option key={o.ref} value={o.ref}>
          {o.emoji} {o.label}
          {o.next ? ` · ${formatLongDate(o.next, locale)}` : ''}
        </option>
      ))}
    </select>
  );

  const categoryChips = (value: NoteCategory, onChange: (c: NoteCategory) => void) => (
    <div className={styles.noteChips} role="radiogroup" aria-label={s.category}>
      {NOTE_CATEGORIES.map((c) => {
        const on = value === c.key;
        return (
          <button
            key={c.key}
            type="button"
            role="radio"
            aria-checked={on}
            className={`${styles.noteChip} ${on ? styles.noteChipOn : ''}`}
            style={on ? { background: c.bg, color: c.deep, borderColor: c.dot } : undefined}
            onClick={() => onChange(c.key)}
          >
            <span aria-hidden="true">{c.emoji}</span> {c.label[locale] ?? c.label.fr}
          </button>
        );
      })}
    </div>
  );

  return (
    <WindowChrome>
      <div className={styles.view}>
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
        <p className={styles.pageSub}>{s.sub}</p>

        <div className={styles.calLayout} style={{ marginTop: 18 }}>
          <div className={styles.col}>
            {/* Saisie rapide */}
            <div className={styles.card} style={{ borderColor: 'rgba(230,62,92,0.35)' }}>
              <form
                className={styles.calForm}
                onSubmit={(e) => {
                  e.preventDefault();
                  submitDraft();
                }}
              >
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    ref={inputRef}
                    className={styles.calInput}
                    value={draft.text}
                    onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                    placeholder={s.placeholder}
                    maxLength={140}
                    aria-label={s.placeholder}
                    style={{ fontSize: 15, padding: '12px 14px' }}
                  />
                  <button type="submit" className={styles.calBtn} style={{ flexShrink: 0 }}>
                    {s.add}
                  </button>
                </div>
                {categoryChips(draft.category, (c) => setDraft({ ...draft, category: c }))}
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 8, alignItems: 'center' }}>
                  <label className={styles.calLabel}>
                    {s.forDate}
                    {dateSelect(draft.linkedDate, (v) => setDraft({ ...draft, linkedDate: v }))}
                  </label>
                  <button
                    type="button"
                    className={`${styles.calBtn} ${styles.calBtnGhost}`}
                    style={{ padding: '8px 12px', fontSize: 12.5, alignSelf: 'end' }}
                    onClick={() => setShowDetails((v) => !v)}
                    aria-expanded={showDetails}
                  >
                    {showDetails ? '−' : '+'} {s.details}
                  </button>
                </div>
                {showDetails ? (
                  <textarea
                    className={styles.calInput}
                    rows={2}
                    value={draft.details}
                    onChange={(e) => setDraft({ ...draft, details: e.target.value })}
                    placeholder={s.detailsPlaceholder}
                    maxLength={400}
                  />
                ) : null}
                {draftError ? (
                  <p role="alert" style={{ margin: 0, fontSize: 12.5, color: 'var(--rose-700, #B12541)' }}>
                    {draftError}
                  </p>
                ) : null}
              </form>
            </div>

            {/* Filtres */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className={`${styles.noteChip} ${filter === 'all' ? styles.noteChipOn : ''}`}
                style={filter === 'all' ? { background: '#2A2A2A', color: '#fff', borderColor: '#2A2A2A' } : undefined}
                onClick={() => setFilter('all')}
              >
                {s.all} ({notes.filter((n) => !n.done).length})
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

            {/* Liste */}
            {notes.length === 0 ? (
              <div className={styles.card}>
                <p style={{ fontSize: 14, color: 'var(--ink-soft)', margin: '0 0 12px' }}>{s.empty}</p>
                <ul className={styles.calList}>
                  {STARTER_PROMPTS[locale].map((p) => {
                    const c = categoryMeta(p.category);
                    return (
                      <li key={p.text}>
                        <button type="button" className={styles.notePrompt} onClick={() => usePrompt(p)}>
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
            ) : visible.length === 0 ? (
              <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', margin: 0 }}>{s.emptyFilter}</p>
            ) : (
              <ul className={styles.noteGrid}>
                {visible.map((n) => {
                  const c = categoryMeta(n.category);
                  const isEditing = editingId === n.id;
                  return (
                    <li key={n.id} className={`${styles.noteCard} ${n.done ? styles.noteCardDone : ''}`} style={{ borderTopColor: c.dot }}>
                      {isEditing ? (
                        <form
                          className={styles.calForm}
                          onSubmit={(e) => {
                            e.preventDefault();
                            saveEdit();
                          }}
                        >
                          <input className={styles.calInput} value={editDraft.text} onChange={(e) => setEditDraft({ ...editDraft, text: e.target.value })} maxLength={140} autoFocus />
                          <textarea className={styles.calInput} rows={2} value={editDraft.details} onChange={(e) => setEditDraft({ ...editDraft, details: e.target.value })} placeholder={s.detailsPlaceholder} maxLength={400} />
                          {categoryChips(editDraft.category, (cat) => setEditDraft({ ...editDraft, category: cat }))}
                          <label className={styles.calLabel}>
                            {s.forDate}
                            {dateSelect(editDraft.linkedDate, (v) => setEditDraft({ ...editDraft, linkedDate: v }))}
                          </label>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button type="submit" className={styles.calBtn} style={{ padding: '8px 14px', fontSize: 12.5 }}>
                              {s.save}
                            </button>
                            <button type="button" className={`${styles.calBtn} ${styles.calBtnGhost}`} style={{ padding: '8px 14px', fontSize: 12.5 }} onClick={() => setEditingId(null)}>
                              {s.cancel}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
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
                          <p className={styles.noteText}>{n.text}</p>
                          {n.details ? <p className={styles.noteDetails}>{n.details}</p> : null}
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
                              <button type="button" className={styles.calIconBtn} onClick={() => startEdit(n)} title={s.edit} aria-label={s.edit}>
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
                        </>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className={styles.col}>
            <div className={styles.card}>
              <h3>{s.count(notes.filter((n) => !n.done).length)}</h3>
              <div className={styles.hSub}>{s.calendarHint}</div>
              <Link href={localePath(locale, '/programme/calendrier')} className={styles.link}>
                {s.openCalendar}
              </Link>
            </div>
            <p style={{ fontSize: 12, color: 'var(--ink-soft)', lineHeight: 1.5, margin: 0 }}>{s.privacy}</p>
          </div>
        </div>
      </div>
    </WindowChrome>
  );
}
