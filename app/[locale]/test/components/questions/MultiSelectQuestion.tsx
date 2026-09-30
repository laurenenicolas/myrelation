'use client';
import { useState } from 'react';
import type { Question, Answer } from '../../lib/types';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../../lib/i18n';

const STR = {
  fr: { max: (n: number) => `${n} maximum` },
  en: { max: (n: number) => `Up to ${n}` },
};

export function MultiSelectQuestion({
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
  const [selected, setSelected] = useState<string[]>(current?.selected ?? []);
  const maxSel = question.max_select ?? Infinity;

  function toggle(key: string) {
    let next: string[];
    if (selected.includes(key)) {
      next = selected.filter((k) => k !== key);
    } else if (selected.length < maxSel) {
      next = [...selected, key];
    } else {
      return;
    }
    setSelected(next);
    onAnswer({ selected: next });
  }

  const showCap = Number.isFinite(maxSel) && maxSel > 1;

  return (
    <div className="space-y-3">
      {showCap && (
        <p className="text-[12px] text-[#5A5A5A]">{s.max(maxSel)}</p>
      )}
      {question.options?.map((opt) => {
        const isSelected = selected.includes(opt.key);
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => toggle(opt.key)}
            className={`w-full text-left px-5 py-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
              isSelected
                ? 'border-[#E63E5C] bg-[#FFF1F4]'
                : 'border-[#E8E2DA] bg-white hover:border-[#E63E5C]/60'
            }`}
          >
            <span
              className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded border flex-shrink-0 transition-all ${
                isSelected ? 'bg-[#E63E5C] border-[#E63E5C]' : 'border-[#C4BDB3] bg-white'
              }`}
            >
              {isSelected && (
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path
                    d="m5 12 5 5L20 7"
                    stroke="#fff"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </span>
            <span className="text-[15px] text-[#2A2A2A] leading-snug">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
