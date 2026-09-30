'use client';
import { ChoiceQuestion } from './ChoiceQuestion';
import type { Question, Answer } from '../../lib/types';

export function ScenarioQuestion({
  question,
  current,
  onAnswer,
}: {
  question: Question;
  current?: Answer;
  onAnswer: (a: Omit<Answer, 'answeredAt' | 'questionId'>) => void;
}) {
  return (
    <div className="space-y-6">
      {question.intro && (
        <div className="rounded-2xl border border-[#E8E2DA] bg-[#FFF8F0] p-5">
          <p className="text-[15px] text-[#5A5A5A] leading-relaxed italic">
            « {question.intro} »
          </p>
        </div>
      )}
      <ChoiceQuestion question={question} current={current} onAnswer={onAnswer} />
    </div>
  );
}
