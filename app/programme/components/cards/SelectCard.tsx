'use client';
import { useState } from 'react';
import type { SelectCard as TCard, UserProfile } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';

export function SelectCard({
  card,
  profile,
  onAnswered,
}: {
  card: TCard;
  profile: UserProfile;
  onAnswered: (pick: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);

  function handlePick(opt: string) {
    setPicked(opt);
    onAnswered(opt);
  }

  return (
    <>
      {card.scenario && (
        <div className={styles.scenario}>{genderize(card.scenario, profile)}</div>
      )}
      <h2 className={styles.q}>{genderize(card.q, profile)}</h2>

      <div>
        {card.opts.map((raw, i) => {
          const o = genderize(raw, profile);
          const cls = styles.opt + (picked === o ? ' ' + styles.pick : '');
          return (
            <button key={i} type="button" className={cls} onClick={() => handlePick(o)}>
              {o}
            </button>
          );
        })}
      </div>

      {card.note && <p className={styles.microNote}>{genderize(card.note, profile)}</p>}
    </>
  );
}
