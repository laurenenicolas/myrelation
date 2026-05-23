'use client';
import Link from 'next/link';

/**
 * En-tête commun aux écrans du quiz (intro, quiz, calcul, résultats).
 * Affiche le logo cliquable à gauche pour revenir à la landing.
 * Variante "compact" pour les écrans de quiz qui ont déjà une barre de progression.
 */
export function QuizHeader({
  variant = 'default',
}: {
  variant?: 'default' | 'compact';
}) {
  const isCompact = variant === 'compact';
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
        style={{ height: isCompact ? 56 : 64 }}
      >
        <Link
          href="/landing.html"
          aria-label="Retour à l'accueil MyRelation"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            textDecoration: 'none',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="MyRelation"
            width={isCompact ? 36 : 40}
            height={isCompact ? 36 : 40}
            style={{ display: 'block', objectFit: 'contain', flexShrink: 0 }}
          />
          <span
            style={{
              fontFamily: 'var(--font-display), Manrope, ui-sans-serif, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: 19,
              letterSpacing: '-0.04em',
              color: '#2A2A2A',
              lineHeight: 1,
            }}
          >
            my
            <span style={{ color: '#E63E5C', fontWeight: 700 }}>relation</span>
          </span>
        </Link>
      </div>
    </header>
  );
}
