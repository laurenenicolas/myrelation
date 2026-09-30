'use client';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import { pick } from '../../../../lib/i18n';
import { getQuizData } from '../lib/quiz-data';

const STR = {
  fr: { block: 'Bloc', of: 'sur' },
  en: { block: 'Block', of: 'of' },
};

const BRAND = '#E63E5C';
const TRACK = '#E8E2DA';

/**
 * Barre de progression du quiz :
 * - 11 segments visuels (un par bloc)
 * - Tout en rose brand (uniforme, plus de couleurs par dimension)
 * - Chaque segment se remplit en CONTINU au fur et à mesure que la personne
 *   répond aux questions, pas juste en 0 / 50 / 100% par bloc.
 *
 * Si on passe `cursor` + `total` (recommandé), on calcule la progression
 * fine. Sinon on retombe sur une approximation par bloc.
 */
export function QuizProgress({
  currentBlockIndex,
  cursor,
  total,
}: {
  currentBlockIndex: number;
  cursor?: number;
  total?: number;
  /** @deprecated kept for backward compat */
  blockColor?: string;
}) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const { blocks } = getQuizData(locale);
  const blockCount = blocks.length;

  // Progression globale (0 → 1) sur l'ensemble de la séquence.
  // Si on a cursor + total, on l'utilise. Sinon on approxime par bloc.
  const overallProgress = (() => {
    if (typeof cursor === 'number' && typeof total === 'number' && total > 0) {
      // cursor est 0-based, on ajoute 1 pour compter la question en cours
      return Math.max(0, Math.min(1, (cursor + 1) / total));
    }
    // Fallback : approximation par bloc (la question en cours = moitié du bloc)
    const idx = Math.max(0, currentBlockIndex - 1);
    return Math.max(0, Math.min(1, (idx + 0.5) / blockCount));
  })();

  const segmentSize = 1 / blockCount;

  return (
    <div className="w-full max-w-2xl mx-auto px-6 pt-5">
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${blockCount}, 1fr)` }}
      >
        {blocks.map((b, i) => {
          // Portion de la progression globale qui appartient à ce segment
          const segStart = i * segmentSize;
          const localFill = Math.max(
            0,
            Math.min(1, (overallProgress - segStart) / segmentSize),
          );
          return (
            <div
              key={b.id}
              title={b.label}
              style={{
                height: 5,
                borderRadius: 30,
                background: TRACK,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${localFill * 100}%`,
                  height: '100%',
                  background: BRAND,
                  borderRadius: 30,
                  transition: 'width .35s ease',
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-widest text-[#5A5A5A]">
        <span className="font-semibold">
          {s.block} {currentBlockIndex} {s.of} {blockCount}
        </span>
        <span>{blocks[currentBlockIndex - 1]?.label}</span>
      </div>
    </div>
  );
}
