'use client';
import { useState, useMemo } from 'react';
import type { QcmCard as TCard, UserProfile } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';

/**
 * QCM Duolingo-style :
 * - clic immédiat → on montre la bonne et la mauvaise
 * - bouton Continue activé une fois la réponse cliquée
 * - en mode learn, la mauvaise réponse sera rejouée plus tard (géré par SessionPlayer)
 */
export function QcmCard({
  card,
  profile,
  onAnswered,
}: {
  card: TCard;
  profile: UserProfile;
  onAnswered: (correct: boolean, pick: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const answer = useMemo(() => genderize(card.answer, profile), [card.answer, profile]);
  const opts = useMemo(
    () => card.opts.map((o) => genderize(o, profile)),
    [card.opts, profile],
  );

  function handlePick(opt: string) {
    if (picked) return;
    setPicked(opt);
    onAnswered(opt === answer, opt);
  }

  const useGrid = opts.length === 4 && opts.every((o) => o.length <= 30);

  return (
    <>
      {card.scenario && (
        <div className={styles.scenario}>{genderize(card.scenario, profile)}</div>
      )}
      <h2 className={styles.q}>{genderize(card.prompt, profile)}</h2>

      <div className={useGrid ? styles.opts4 : ''}>
        {opts.map((o, i) => {
          const isPicked = picked === o;
          const isAnswer = o === answer;
          let cls = useGrid ? styles.opt4 : styles.opt;
          if (picked) {
            if (isAnswer) cls += ' ' + styles.good;
            else if (isPicked) cls += ' ' + styles.bad;
          }
          return (
            <button key={i} type="button" className={cls} onClick={() => handlePick(o)}>
              {o}
            </button>
          );
        })}
      </div>

      {picked && card.note && (
        <div className={styles.qnote}>{genderize(card.note, profile)}</div>
      )}
    </>
  );
}
