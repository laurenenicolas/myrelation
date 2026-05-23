'use client';
import type { Card, UserProfile } from '../../lib/types';
import { genderize } from '../../lib/accord';
import styles from '../../programme.module.css';
import { CapsuleCard } from './CapsuleCard';
import { QcmCard } from './QcmCard';
import { SelectCard } from './SelectCard';
import { MultiCard } from './MultiCard';
import { TextCard } from './TextCard';
import { SliderCard } from './SliderCard';
import { CommitCard } from './CommitCard';

export type CardAnswerPayload =
  | { type: 'qcm'; correct: boolean; pick: string }
  | { type: 'select'; pick: string }
  | { type: 'multi'; picks: string[] }
  | { type: 'text'; value: string }
  | { type: 'slider'; value: number }
  | { type: 'commit'; committed: boolean }
  | { type: 'capsule' };

export function CardRenderer({
  card,
  profile,
  onAnswered,
}: {
  card: Card;
  profile: UserProfile;
  onAnswered: (payload: CardAnswerPayload) => void;
}) {
  const kicker = card.kicker;
  return (
    <>
      {kicker && <p className={styles.qKicker}>{kicker}</p>}
      {(() => {
        switch (card.type) {
          case 'capsule':
            return <CapsuleCard card={card} profile={profile} />;
          case 'qcm':
            return (
              <QcmCard
                card={card}
                profile={profile}
                onAnswered={(correct, pick) =>
                  onAnswered({ type: 'qcm', correct, pick })
                }
              />
            );
          case 'select':
            return (
              <SelectCard
                card={card}
                profile={profile}
                onAnswered={(pick) => onAnswered({ type: 'select', pick })}
              />
            );
          case 'multi':
            return (
              <MultiCard
                card={card}
                profile={profile}
                onAnswered={(picks) => onAnswered({ type: 'multi', picks })}
              />
            );
          case 'text':
            return (
              <TextCard
                card={card}
                profile={profile}
                onAnswered={(value) => onAnswered({ type: 'text', value })}
              />
            );
          case 'slider':
            return (
              <SliderCard
                card={card}
                profile={profile}
                onAnswered={(value) => onAnswered({ type: 'slider', value })}
              />
            );
          case 'commit':
            return (
              <CommitCard
                card={card}
                profile={profile}
                onAnswered={(committed) => onAnswered({ type: 'commit', committed })}
              />
            );
          default:
            return <p>Type de carte inconnu.</p>;
        }
      })()}
    </>
  );
}

// Re-export pour usage externe
export { genderize };
