'use client';
import Link from 'next/link';

/**
 * En-tête commun aux écrans du quiz (intro, quiz, calcul, résultats).
 * Logo combiné cœur + "myrelation" en un seul PNG haute qualité,
 * cliquable pour revenir à la landing.
 */
export function QuizHeader({
  variant = 'default',
}: {
  variant?: 'default' | 'compact';
}) {
  const isCompact = variant === 'compact';
  const height = isCompact ? 32 : 38;
  const ratio = 1727 / 424;
  const width = Math.round(height * ratio);
  return (
    <header
      className="w-full"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 30,
        backdropFilter: 'saturate(140%) blur(12px)',
        WebkitBackdropFilter: 'saturate(140%) blur(12px)',
        background: 'rgba(255, 248, 240, 0.85)',
        borderBottom: '1px solid rgba(42, 42, 42, 0.08)',
      }}
    >
      <div
        className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between"
        style={{ height: isCompact ? 60 : 68 }}
      >
        <Link
          href="/landing.html"
          aria-label="MyRelation, retour à l'accueil"
          style={{ display: 'inline-flex', alignItems: 'center' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-full.png"
            alt="MyRelation"
            width={width}
            height={height}
            style={{
              display: 'block',
              objectFit: 'contain',
              height: height,
              width: 'auto',
            }}
          />
        </Link>
      </div>
    </header>
  );
}
