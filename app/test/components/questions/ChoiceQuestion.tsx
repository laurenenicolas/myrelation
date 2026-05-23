'use client';
import type { Question, Answer } from '../../lib/types';

export function ChoiceQuestion({
  question,
  current,
  onAnswer,
}: {
  question: Question;
  current?: Answer;
  onAnswer: (a: Omit<Answer, 'answeredAt' | 'questionId'>) => void;
}) {
  return (
    <div className="space-y-3">
      {question.options?.map((opt) => {
        const isSelected = current?.key === opt.key;
        return (
          <button
            key={opt.key}
            type="button"
            onClick={() => onAnswer({ key: opt.key, score: opt.score })}
            className={`w-full text-left px-5 py-4 rounded-2xl border transition-all ${
              isSelected
                ? 'border-[#E63E5C] bg-[#FFF1F4] shadow-sm'
                : 'border-[#E8E2DA] bg-white hover:border-[#E63E5C]/60 hover:bg-[#FFFBF9]'
            }`}
          >
            <span className="text-[15px] text-[#2A2A2A] leading-snug">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
