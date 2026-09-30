'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQuizStore } from '../../test/lib/store';

/**
 * Écran affiché sur /programme quand l'utilisateur n'a pas encore fait le test.
 * Pas de profil → pas de programme : on l'invite à passer par le test d'abord.
 */
export function QuizGateScreen() {
  // Le store du test est persisté côté client : on attend l'hydratation avant
  // de lire la phase, pour que le premier rendu corresponde au SSR.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const quizPhase = useQuizStore((s) => s.phase);
  const testInProgress = hydrated && quizPhase === 'quiz';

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
            href="/"
            aria-label="Retour à l'accueil MyLoveLab"
            style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-full.png"
              alt="MyLoveLab"
              width={Math.round(38 * (1689 / 424))}
              height={38}
              style={{ display: 'block', objectFit: 'contain', height: 38, width: 'auto' }}
            />
          </Link>
        </div>
      </header>

      {/* Contenu central, centré verticalement sur desktop, plus haut sur mobile */}
      <main
        className="mlb-gate-main"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
        }}
      >
        <style>{`
          @media (max-width: 640px) {
            .mlb-gate-main {
              align-items: flex-start !important;
              padding: 28px 20px 40px !important;
            }
            .mlb-gate-title { font-size: 26px !important; }
            .mlb-gate-desc { font-size: 14.5px !important; }
          }
        `}</style>
        <div style={{ maxWidth: 520, textAlign: 'center', width: '100%' }}>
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

          {/* h2 : le h1 de /programme est rendu côté serveur (ProgrammeSeoContent) */}
          <h2
            className="mlb-gate-title"
            style={{
              marginTop: 16,
              fontFamily: 'Roboto, ui-sans-serif, system-ui, sans-serif',
              fontWeight: 700,
              fontSize: 'clamp(26px, 5vw, 44px)',
              lineHeight: 1.15,
              letterSpacing: '-0.025em',
              color: '#2A2A2A',
              overflowWrap: 'break-word',
              wordBreak: 'break-word',
            }}
          >
            Fais d&apos;abord le test pour débloquer ton programme
          </h2>

          <p
            className="mlb-gate-desc"
            style={{
              marginTop: 20,
              fontSize: 16,
              lineHeight: 1.55,
              color: '#5A5A5A',
            }}
          >
            Le programme s&apos;appuie sur tes résultats au test : tes scores sur les
            7 dimensions choisissent par quoi commencer, et tes prénoms adaptent les
            textes. Sans le test, il n&apos;a rien sur quoi s&apos;appuyer.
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
              {testInProgress ? 'Reprendre le test' : 'Commencer le test'}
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
              href="/"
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
