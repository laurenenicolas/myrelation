'use client';
import { useState } from 'react';
import type { Question, Answer } from '../../lib/types';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../../lib/i18n';

const STR = {
  fr: {
    outOf: (n: number) => `sur ${n}`,
    notChosen: 'pas encore choisi',
    choose: (t: number) => `Choisir ${t}`,
    help: 'Tape sur une valeur ou fais glisser la poignée pour confirmer ta réponse.',
  },
  en: {
    outOf: (n: number) => `out of ${n}`,
    notChosen: 'not chosen yet',
    choose: (t: number) => `Choose ${t}`,
    help: 'Tap a value or drag the handle to confirm your answer.',
  },
};

/**
 * v9 : poignée bien visible (rond saillant avec ombre).
 * Démarre en état non touché (, ). Validation possible sur la valeur centrale.
 * Tap direct sur graduation 0-10 autorisé.
 */
export function SliderQuestion({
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
  const min = question.min ?? 0;
  const max = question.max ?? 10;
  const initialVisual = question.initial_visual_position ?? 5;

  const wasAnswered = current?.touched === true;
  const [value, setValue] = useState<number>(
    wasAnswered && typeof current?.value === 'number' ? current.value : initialVisual,
  );
  const [touched, setTouched] = useState<boolean>(wasAnswered);

  function commit(v: number) {
    setValue(v);
    if (!touched) setTouched(true);
    onAnswer({ value: v, score: v, touched: true });
  }

  const pct = ((value - min) / (max - min)) * 100;
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <div
          className={`text-5xl font-display tabular-nums transition-colors ${
            touched ? 'text-[#E63E5C]' : 'text-[#C4BDB3]'
          }`}
        >
          {touched ? value : '–'}
        </div>
        <div className="text-[11px] uppercase tracking-widest text-[#5A5A5A] mt-2 font-medium">
          {touched ? s.outOf(max) : s.notChosen}
        </div>
      </div>

      {/* Slider with visible thumb */}
      <div className="relative h-10 flex items-center select-none">
        {/* Track */}
        <div className="absolute inset-x-0 h-2 bg-[#E8E2DA] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-150 ${
              touched ? 'bg-gradient-to-r from-[#F08399] to-[#E63E5C]' : 'bg-[#D7CFC2]'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {/* Visible thumb */}
        <div
          className={`absolute w-7 h-7 rounded-full border-2 transition-all pointer-events-none ${
            touched
              ? 'bg-white border-[#E63E5C] shadow-[0_4px_12px_-2px_rgba(230,62,92,0.55)]'
              : 'bg-white border-[#C4BDB3] shadow-md'
          }`}
          style={{
            left: `calc(${pct}% - 14px)`,
            top: '50%',
            transform: 'translateY(-50%)',
          }}
        >
          <div
            className={`absolute inset-0 m-auto w-2 h-2 rounded-full ${
              touched ? 'bg-[#E63E5C]' : 'bg-[#C4BDB3]'
            }`}
            style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
          />
        </div>
        {/* Range input on top (transparent) */}
        <input
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(e) => commit(Number(e.target.value))}
          onMouseDown={() => !touched && setTouched(true)}
          onTouchStart={() => !touched && setTouched(true)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-label={question.label}
        />
      </div>

      {/* Tick buttons */}
      <div className="flex justify-between gap-1">
        {ticks.map((t) => {
          const active = touched && value === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => commit(t)}
              className={`flex-1 h-9 rounded-full text-[12px] font-medium transition-all ${
                active
                  ? 'bg-[#E63E5C] text-white shadow-sm'
                  : 'bg-white border border-[#E8E2DA] text-[#5A5A5A] hover:border-[#E63E5C]/60'
              }`}
              aria-label={s.choose(t)}
            >
              {t}
            </button>
          );
        })}
      </div>

      <div className="flex justify-between text-[12px] text-[#5A5A5A] leading-tight">
        <span className="max-w-[45%]">{question.min_label}</span>
        <span className="max-w-[45%] text-right">{question.max_label}</span>
      </div>

      {!touched && (
        <p className="text-center text-[12px] text-[#5A5A5A]/80 italic">
          {s.help}
        </p>
      )}
    </div>
  );
}
