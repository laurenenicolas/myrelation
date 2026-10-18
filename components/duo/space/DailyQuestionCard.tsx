'use client';
import { useState } from 'react';
import styles from '../../../app/[locale]/programme/programme.module.css';
import { useLocale } from '../../i18n/LocaleProvider';
import { pick } from '../../../lib/i18n';
import { questionById, questionText } from '../../../lib/duo/daily';
import { errorText, nameOr } from '../../../lib/duo/strings';
import { errorCode, type HistoryEntry } from '../../../lib/duo/types';
import { useDuo } from '../DuoProvider';

const STR = {
  fr: {
    title: 'La question du jour',
    sub: 'Vous répondez chacun de votre côté. Les réponses s’affichent quand vous avez répondu tous les deux.',
    placeholder: 'Ta réponse, en une ou deux phrases…',
    send: 'Envoyer ma réponse',
    busy: 'Envoi…',
    need: 'Écris quelques mots avant d’envoyer.',
    partnerDone: (n: string) => `${n} a déjà répondu. À toi !`,
    waiting: (n: string) => `Ta réponse est enregistrée. Dès que ${n} répond, vous découvrez vos deux réponses.`,
    both: 'Vos deux réponses',
    mine: 'Toi',
    talk: 'Une bonne occasion d’en parler ce soir.',
    weekend: 'Question du week-end, un peu plus profonde.',
    count: (n: number) => (n === 1 ? '1 question répondue ensemble' : `${n} questions répondues ensemble`),
    history: 'Voir nos réponses passées',
    hide: 'Masquer',
    empty: 'Pas encore de question révélée à deux. Ça commence aujourd’hui !',
    loading: 'Chargement…',
  },
  en: {
    title: 'Question of the day',
    sub: 'You each answer on your own. The answers appear once you have both answered.',
    placeholder: 'Your answer, in a sentence or two…',
    send: 'Send my answer',
    busy: 'Sending…',
    need: 'Write a few words before sending.',
    partnerDone: (n: string) => `${n} has already answered. Your turn!`,
    waiting: (n: string) => `Your answer is saved. As soon as ${n} answers, you both discover your answers.`,
    both: 'Your two answers',
    mine: 'You',
    talk: 'A good excuse to talk about it tonight.',
    weekend: 'Weekend question, a little deeper.',
    count: (n: number) => (n === 1 ? '1 question answered together' : `${n} questions answered together`),
    history: 'See our past answers',
    hide: 'Hide',
    empty: 'No question revealed together yet. It starts today!',
    loading: 'Loading…',
  },
};

export function DailyQuestionCard() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const duo = useDuo();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[] | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const t = duo.today;
  const q = duo.question;
  if (!t || !q) return null;
  const partnerName = nameOr(duo.partner?.display_name, locale);
  const mine = t.my_answer;
  const theirs = t.partner_answer;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (text.trim().length < 2) return setError(s.need);
    setBusy(true);
    try {
      await duo.answer(text.trim());
      setText('');
    } catch (err) {
      setError(errorText(errorCode(err), locale));
    } finally {
      setBusy(false);
    }
  }

  async function toggleHistory() {
    if (showHistory) return setShowHistory(false);
    setShowHistory(true);
    if (history || !duo.api) return;
    setLoadingHistory(true);
    try {
      setHistory(await duo.api.getHistory(30));
    } catch {
      setHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  }

  const fmtDay = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long' }).format(new Date(y, m - 1, d));
  };

  return (
    <div className={styles.card}>
      <h3>{s.title}</h3>
      <div className={styles.hSub}>{s.sub}</div>
      {q.level === 'profond' ? <span className="du-pill du-pill-soft">{s.weekend}</span> : null}
      <p className="du-question">{questionText(q, locale)}</p>

      {!mine ? (
        <form className="du-stack" onSubmit={submit}>
          {t.partner_answered ? <p className="du-ok">{s.partnerDone(partnerName)}</p> : null}
          <textarea className="du-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder={s.placeholder} maxLength={400} rows={3} />
          {error ? <p className="du-error" role="alert">{error}</p> : null}
          <button type="submit" className="du-btn du-btn-primary" disabled={busy}>
            {busy ? s.busy : s.send}
          </button>
        </form>
      ) : theirs ? (
        <div className="du-stack">
          <div className="du-answer du-answer-mine">
            <span className="du-answer-who">{s.mine}</span>
            {mine.answer}
          </div>
          <div className="du-answer du-answer-partner">
            <span className="du-answer-who">{partnerName}</span>
            {theirs.answer}
          </div>
          <p className="du-muted" style={{ margin: 0 }}>
            {s.talk}
          </p>
        </div>
      ) : (
        <div className="du-stack">
          <div className="du-answer du-answer-mine">
            <span className="du-answer-who">{s.mine}</span>
            {mine.answer}
          </div>
          <div className="du-locked">
            <span aria-hidden="true">🔒</span>
            <span>{s.waiting(partnerName)}</span>
          </div>
        </div>
      )}

      <div className="du-row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
        <button type="button" className={styles.link} onClick={toggleHistory}>
          {showHistory ? s.hide : s.history}
        </button>
        {t.answers_count > 0 ? <span className="du-count" style={{ margin: 0 }}>{s.count(t.answers_count)}</span> : null}
      </div>
      {showHistory ? (
        <div className="du-stack" style={{ marginTop: 12 }}>
          {loadingHistory ? <p className="du-muted" style={{ margin: 0 }}>{s.loading}</p> : null}
          {history && history.length === 0 && !loadingHistory ? <p className="du-muted" style={{ margin: 0 }}>{s.empty}</p> : null}
          {(history ?? []).map((h) => (
            <div key={h.day} style={{ paddingTop: 10, borderTop: '1px solid rgba(42,42,42,0.08)' }}>
              <p className="du-person-name" style={{ margin: '0 0 4px' }}>
                {fmtDay(h.day)}
              </p>
              <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600, color: '#2A2422' }}>{questionText(questionById(h.question_id), locale) || h.question_id}</p>
              <div className="du-two">
                <div className="du-answer du-answer-mine" style={{ fontSize: 13.5 }}>
                  <span className="du-answer-who">{s.mine}</span>
                  {h.mine}
                </div>
                <div className="du-answer du-answer-partner" style={{ fontSize: 13.5 }}>
                  <span className="du-answer-who">{partnerName}</span>
                  {h.partner}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
