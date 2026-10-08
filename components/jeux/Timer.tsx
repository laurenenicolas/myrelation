'use client';
import { useEffect, useRef, useState } from 'react';
import { sound } from '../../lib/jeux/sound';

type Props = {
  seconds: number;
  running: boolean;
  onDone?: () => void;
  /** Tic-tac sonore sur les 3 dernières secondes (par défaut oui). */
  tick?: boolean;
  size?: 'sm' | 'md';
  /** Réinitialise le compte à rebours quand cette clé change. */
  resetKey?: string | number;
};

/** Compte à rebours circulaire (3 s, 5 s, 30 s, 60 s…), réutilisable. */
export function Timer({ seconds, running, onDone, tick = true, size = 'md', resetKey }: Props) {
  const [left, setLeft] = useState(seconds);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    setLeft(seconds);
    doneRef.current = false;
  }, [seconds, resetKey]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((v) => {
        const next = v - 1;
        if (next > 0 && next <= 3 && tick) sound('tick');
        if (next <= 0) {
          clearInterval(id);
          if (!doneRef.current) {
            doneRef.current = true;
            setTimeout(() => onDoneRef.current?.(), 0);
          }
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, resetKey, seconds]);

  const r = 52;
  const c = 2 * Math.PI * r;
  const ratio = seconds > 0 ? left / seconds : 0;
  return (
    <div className={`jx-timer${size === 'sm' ? ' jx-timer-sm' : ''}`} role="timer" aria-live="off" aria-label={`${left}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="bg" cx="60" cy="60" r={r} />
        <circle className={`fg${left <= 3 ? ' urgent' : ''}`} cx="60" cy="60" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - ratio)} />
      </svg>
      <div className="jx-timer-num">{left}</div>
    </div>
  );
}
