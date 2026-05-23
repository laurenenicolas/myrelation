'use client';
import { blocks, designSystem } from '../lib/quiz-data';

export function QuizProgress({
  currentBlockIndex,
  blockColor,
}: {
  currentBlockIndex: number;
  blockColor: string;
}) {
  const total = blocks.length;
  return (
    <div className="w-full max-w-2xl mx-auto px-6 pt-5">
      <div className="flex gap-1.5">
        {blocks.map((b, i) => {
          const done = i < currentBlockIndex - 1;
          const active = i === currentBlockIndex - 1;
          return (
            <div
              key={b.id}
              className="flex-1 h-1 rounded-full overflow-hidden bg-[#E8E2DA]"
              title={b.label}
            >
              <div
                className="h-full transition-all duration-500"
                style={{
                  width: done ? '100%' : active ? '50%' : '0%',
                  background: done || active ? blockColor : designSystem.border_subtle,
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-widest text-[#5A5A5A]">
        <span className="font-semibold">
          Bloc {currentBlockIndex} sur {total}
        </span>
        <span>{blocks[currentBlockIndex - 1]?.label}</span>
      </div>
    </div>
  );
}
