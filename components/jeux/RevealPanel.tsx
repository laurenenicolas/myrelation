'use client';
import { useEffect } from 'react';
import { sound } from '../../lib/jeux/sound';

type Side = { name: string; answer: string; tone?: 'good' | 'bad' | 'neutral' };

type Props = {
  a: Side;
  b: Side;
  /** true = d'accord (vert), false = pas d'accord (orange), null = pas de verdict. */
  agree: boolean | null;
  labels: { agree: string; disagree: string; neutral?: string };
  /** Question de relance affichée sous les réponses. */
  followUp?: { title: string; text: string };
  /** Son joué à l'affichage (par défaut selon le verdict). */
  silent?: boolean;
  children?: React.ReactNode;
};

/** Réponses de {A} et {B} côte à côte, verdict coloré, son de retour. */
export function RevealPanel({ a, b, agree, labels, followUp, silent, children }: Props) {
  useEffect(() => {
    if (silent) return;
    if (agree === true) sound('agree');
    else if (agree === false) sound('disagree');
    else sound('reveal');
  }, [agree, silent]);
  const col = (side: Side) => `jx-reveal-col${side.tone === 'good' ? ' jx-reveal-col-good' : side.tone === 'bad' ? ' jx-reveal-col-bad' : ''}`;
  return (
    <div className="jx-reveal">
      <div className="jx-reveal-cols">
        <div className={col(a)}>
          <span className="who">{a.name}</span>
          <span className="ans">{a.answer}</span>
        </div>
        <div className={col(b)}>
          <span className="who">{b.name}</span>
          <span className="ans">{b.answer}</span>
        </div>
      </div>
      {agree === true ? (
        <span className="jx-verdict jx-verdict-good">✓ {labels.agree}</span>
      ) : agree === false ? (
        <span className="jx-verdict jx-verdict-bad">{labels.disagree}</span>
      ) : labels.neutral ? (
        <span className="jx-verdict jx-verdict-neutral">{labels.neutral}</span>
      ) : null}
      {followUp ? (
        <div className="jx-followup">
          <b>{followUp.title}</b>
          {followUp.text}
        </div>
      ) : null}
      {children}
    </div>
  );
}
