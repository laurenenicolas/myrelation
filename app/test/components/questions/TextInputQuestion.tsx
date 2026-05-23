'use client';
import { useState } from 'react';
import type { Question, Answer } from '../../lib/types';

/**
 * Question texte sur une seule ligne. Utilisée pour les prénoms (utilisateur, partenaire).
 * Valide la réponse à chaque frappe — le bouton Continuer du QuizScreen s'active
 * dès qu'il y a au moins un caractère non vide.
 */
export function TextInputQuestion({
  question,
  current,
  onAnswer,
}: {
  question: Question;
  current?: Answer;
  onAnswer: (a: Omit<Answer, 'answeredAt' | 'questionId'>) => void;
}) {
  const [value, setValue] = useState<string>(
    typeof current?.value === 'string' ? current.value : '',
  );

  function commit(v: string) {
    setValue(v);
    const trimmed = v.trim();
    onAnswer({ value: trimmed, touched: trimmed.length > 0 });
  }

  return (
    <div className="space-y-3">
      <input
        type="text"
        value={value}
        onChange={(e) => commit(e.target.value)}
        placeholder={question.placeholder ?? ''}
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        className="w-full px-5 py-4 rounded-2xl border border-[#E8E2DA] bg-white text-[17px] text-[#2A2A2A] focus:border-[#E63E5C] focus:outline-none"
        aria-label={question.label}
      />
    </div>
  );
}
