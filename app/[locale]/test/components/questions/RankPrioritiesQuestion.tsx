'use client';
import { useState } from 'react';
import type { Question, Answer } from '../../lib/types';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../../lib/i18n';

const STR = {
  fr: {
    hint: "De la plus importante à la moins importante. Tape dans l'ordre de ta préférence, le plus important d'abord. Re-tape pour retirer.",
    remaining: (n: number) => `${n} encore à classer`,
  },
  en: {
    hint: 'From most important to least important. Tap in the order of your preference, the most important first. Tap again to remove.',
    remaining: (n: number) => `${n} left to rank`,
  },
};

/**
 * v9 : tap-to-order. L'utilisateur tape les items dans l'ordre de sa préférence.
 * Un numéro 1, 2, 3... apparaît à côté. Re-tap = retire de l'ordre.
 */
export function RankPrioritiesQuestion({
  question,
  current,
  onAnswer,
}: {
  question: Question;
  current?: Answer;
  onAnswer: (a: Omit<Answer, 'answeredAt' | 'questionId'>) => void;
}) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const items = question.items ?? [];
  const [ranked, setRanked] = useState<string[]>(current?.ranked ?? []);

  function toggle(key: string) {
    let next: string[];
    if (ranked.includes(key)) {
      next = ranked.filter((k) => k !== key);
    } else {
      next = [...ranked, key];
    }
    setRanked(next);
    if (next.length === items.length) onAnswer({ ranked: next });
  }

  return (
    <div className="space-y-5">
      <p className="text-[13px] text-[#5A5A5A] leading-relaxed">
        {s.hint}
      </p>

      <div className="space-y-2.5">
        {items.map((it) => {
          const idx = ranked.indexOf(it.key);
          const isRanked = idx >= 0;
          return (
            <button
              key={it.key}
              type="button"
              onClick={() => toggle(it.key)}
              className={`w-full text-left px-4 py-3.5 rounded-2xl border transition-all flex items-center gap-3 ${
                isRanked
                  ? 'border-[#E63E5C] bg-[#FFF1F4]'
                  : 'border-[#E8E2DA] bg-white hover:border-[#E63E5C]/60'
              }`}
            >
              <span
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-[14px] font-bold flex-shrink-0 transition-all ${
                  isRanked
                    ? 'bg-[#E63E5C] text-white shadow-sm'
                    : 'bg-[#FFF8F0] text-[#C4BDB3] border border-[#E8E2DA]'
                }`}
              >
                {isRanked ? idx + 1 : ''}
              </span>
              <span className="flex-1 text-[14.5px] text-[#2A2A2A] leading-snug">
                {it.label}
              </span>
            </button>
          );
        })}
      </div>

      {ranked.length > 0 && ranked.length < items.length && (
        <p className="text-center text-[12px] text-[#5A5A5A]/80 italic">
          {s.remaining(items.length - ranked.length)}
        </p>
      )}
    </div>
  );
}
