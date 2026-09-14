'use client';
import { useState } from 'react';
import type { SliderCard as TCard, UserProfile } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';

export function SliderCard({
  card,
  profile,
  onAnswered,
}: {
  card: TCard;
  profile: UserProfile;
  onAnswered: (value: number) => void;
}) {
  const [value, setValue] = useState(5);
  const [touched, setTouched] = useState(false);

  return (
    <>
      <h2 className={styles.q}>{genderize(card.q, profile)}</h2>

      <div className={styles.slider}>
        <span className={styles.val}>{touched ? value : '–'}</span>
        <input
          type="range"
          min={0}
          max={10}
          step={1}
          value={value}
          className={styles.progRange}
          onChange={(e) => {
            const v = Number(e.target.value);
            setValue(v);
            if (!touched) setTouched(true);
            onAnswered(v);
          }}
          onMouseDown={() => {
            if (!touched) {
              setTouched(true);
              onAnswered(value);
            }
          }}
          onTouchStart={() => {
            if (!touched) {
              setTouched(true);
              onAnswered(value);
            }
          }}
        />
      </div>

      {card.note && <p className={styles.microNote}>{genderize(card.note, profile)}</p>}
    </>
  );
}
