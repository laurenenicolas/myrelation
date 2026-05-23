'use client';
import { blocks, dimensionColors } from '../lib/quiz-data';
import type { DimensionId } from '../lib/types';

const BRAND = '#E63E5C';
const TINT = '#F3ECE4';

function colorForBlock(colorRef: string): string {
  if ((dimensionColors as Record<string, string>)[colorRef]) {
    return (dimensionColors as Record<string, string>)[colorRef as DimensionId];
  }
  return BRAND;
}

export function QuizProgress({
  currentBlockIndex,
}: {
  currentBlockIndex: number;
  /** @deprecated kept for backward compat, color is now computed per segment */
  blockColor?: string;
}) {
  const total = blocks.length;
  return (
    <div className="w-full max-w-2xl mx-auto px-6 pt-5">
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }}>
        {blocks.map((b, i) => {
          const color = colorForBlock(b.color_ref);
          const done = i < currentBlockIndex - 1;
          const active = i === currentBlockIndex - 1;
          const reached = done || active;
          return (
            <div
              key={b.id}
              title={b.label}
              style={{
                height: 5,
                borderRadius: 30,
                background: reached
                  ? color
                  : `color-mix(in oklab, ${color} 25%, ${TINT})`,
                transition: 'background .35s ease',
              }}
            />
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
