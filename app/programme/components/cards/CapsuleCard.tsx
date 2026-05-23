'use client';
import type { CapsuleCard as TCard, UserProfile } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';

export function CapsuleCard({ card, profile }: { card: TCard; profile: UserProfile }) {
  const html = genderize(card.html, profile);
  return (
    <div
      className={styles.capsule}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
