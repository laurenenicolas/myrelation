'use client';
import { useState } from 'react';
import type { MultiCard as TCard, UserProfile } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';

export function MultiCard({
  card,
  profile,
  onAnswered,
}: {
  card: TCard;
  profile: UserProfile;
  onAnswered: (picks: string[]) => void;
}) {
  const [picks, setPicks] = useState<string[]>([]);

  function toggle(opt: string) {
    const next = picks.includes(opt) ? picks.filter((p) => p !== opt) : [...picks, opt];
    setPicks(next);
    onAnswered(next);
  }

  return (
    <>
      <h2 className={styles.q}>{genderize(card.q, profile)}</h2>

      <div>
        {card.opts.map((raw, i) => {
          const o = genderize(raw, profile);
          const cls = styles.opt + (picks.includes(o) ? ' ' + styles.pick : '');
          return (
            <button key={i} type="button" className={cls} onClick={() => toggle(o)}>
              {o}
            </button>
          );
        })}
      </div>

      {card.note && <p className={styles.microNote}>{genderize(card.note, profile)}</p>}
    </>
  );
}
