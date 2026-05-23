'use client';
import Link from 'next/link';

/**
 * Écran affiché sur /programme quand l'utilisateur n'a pas encore fait le quiz.
 * Pas de profil → pas de programme : on l'invite à passer par le test d'abord.
 */
export function QuizGateScreen() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#FFF8F0',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header simple avec logo cliquable */}
      <header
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
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '14px 24px',
            height: 64,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Link
            href="/landing.html"
            aria-label="Retour à l'accueil MyRelation"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="MyRelation"
              width={40}
              height={40}
              style={{ display: 'block', objectFit: 'contain' }}
            />
            <span
              style={{
                fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif',
                fontWeight: 700,
                fontSize: 19,
                letterSpacing: '-0.04em',
                color: '#2A2A2A',
                lineHeight: 1,
              }}
            >
              my<span style={{ color: '#E63E5C', fontWeight: 800 }}>relation</span>
            </span>
          </Link>
        </div>
      </header>

      {/* Contenu central */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
        }}
      >
        <div style={{ maxWidth: 520, textAlign: 'center' }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: 11,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.18em',
              color: '#E63E5C',
            }}
          >
            Ton programme
          </span>

          <h1
            style={{
              marginTop: 16,
              fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: 'clamp(28px, 5vw, 44px)',
              lineHeight: 1.1,
              letterSpacing: '-0.025em',
              color: '#2A2A2A',
            }}
          >
            Fais d&apos;abord le test pour débloquer ton programme
          </h1>

          <p
            style={{
              marginTop: 20,
              fontSize: 16,
              lineHeight: 1.55,
              color: '#5A5A5A',
            }}
          >
            Ton programme est entièrement personnalisé à partir de tes réponses : tes
            scores sur les 7 dimensions, ton style d&apos;attachement, ton portrait
            relationnel, la phase de votre couple… Il a besoin de ces données pour exister.
          </p>

          <p
            style={{
              marginTop: 12,
              fontSize: 14.5,
              color: '#5A5A5A',
              fontStyle: 'italic',
            }}
          >
            Le test prend ~15 minutes, c&apos;est gratuit et anonyme.
          </p>

          <div
            style={{
              marginTop: 32,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              alignItems: 'center',
            }}
          >
            <Link
              href="/test"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                background: '#E63E5C',
                color: '#fff',
                padding: '17px 32px',
                borderRadius: 999,
                fontWeight: 600,
                fontSize: 16,
                textDecoration: 'none',
                minHeight: 60,
                boxShadow: '0 12px 28px -10px rgba(230, 62, 92, 0.55)',
              }}
            >
              Commencer le test
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14m0 0-5-5m5 5-5 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>

            <Link
              href="/landing.html"
              style={{
                fontSize: 14,
                color: '#5A5A5A',
                textDecoration: 'underline',
                textUnderlineOffset: 4,
              }}
            >
              ← Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
