'use client';
import { useState } from 'react';
import type { TextCard as TCard, UserProfile } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';

export function TextCard({
  card,
  profile,
  onAnswered,
}: {
  card: TCard;
  profile: UserProfile;
  onAnswered: (value: string) => void;
}) {
  const [value, setValue] = useState('');

  return (
    <>
      <h2 className={styles.q}>{genderize(card.q, profile)}</h2>

      <textarea
        className={styles.field}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onAnswered(e.target.value);
        }}
        placeholder={genderize(card.placeholder, profile)}
      />

      {card.starters && card.starters.length > 0 && (
        <div className={styles.starters}>
          {card.starters.map((raw, i) => {
            const s = genderize(raw, profile);
            return (
              <button
                key={i}
                type="button"
                className={styles.starter}
                onClick={() => {
                  const next = value ? value + ' ' + s : s;
                  setValue(next);
                  onAnswered(next);
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
