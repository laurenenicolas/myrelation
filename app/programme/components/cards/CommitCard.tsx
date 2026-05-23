'use client';
import { useState } from 'react';
import type { CommitCard as TCard, UserProfile } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';

export function CommitCard({
  card,
  profile,
  onAnswered,
}: {
  card: TCard;
  profile: UserProfile;
  onAnswered: (committed: boolean) => void;
}) {
  const [on, setOn] = useState(false);

  function toggle() {
    const next = !on;
    setOn(next);
    onAnswered(next);
  }

  return (
    <>
      <h2 className={styles.q}>{genderize(card.q, profile)}</h2>

      {card.scenario && (
        <div className={styles.scenario}>{genderize(card.scenario, profile)}</div>
      )}

      <button
        type="button"
        className={styles.commit + (on ? ' ' + styles.on : '')}
        onClick={toggle}
        style={
          on
            ? ({ ['--committed-bg' as never]: 'true' } as never)
            : undefined
        }
      >
        <span className={styles.box} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="m5 12 5 5L20 7" strokeLinecap="round" />
          </svg>
        </span>
        <span>{genderize(card.label, profile)}</span>
      </button>
    </>
  );
}
