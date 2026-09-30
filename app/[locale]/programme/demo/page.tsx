'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProgrammeStore, type QuizResultsBridge } from '../lib/store';
import { program } from '../lib/program';
import type { DimensionKey } from '../lib/types';

/**
 * Mode testeur, page cachée /programme/demo.
 *
 * Permet d'activer un profil de démonstration complet (comme si le quiz
 * venait d'être terminé) sans refaire le test à chaque fois. Protégé par
 * le MÊME code d'accès que la gate du site (validé via /api/access,
 * une seule source de vérité : changer le code de la gate change aussi
 * celui-ci).
 *
 * Usage : aller sur mylovelab.fr/programme/demo, saisir le code,
 * choisir "Activer le profil de démo" → redirection vers /programme
 * avec toutes les surfaces débloquées. "Réinitialiser" remet le
 * programme à zéro (profil, progression, réponses) pour re-tester
 * le parcours complet depuis le début.
 *
 * Page volontairement absente de toute navigation. Pas indexée.
 */

/** Profil de démonstration réaliste : couple en phase de consolidation. */
const DEMO_RESULTS: QuizResultsBridge = {
  dimensionScores: {
    communication: 58,
    affection_appreciation: 72,
    conflits_reparation: 51,
    intimite: 66,
    confiance_attachement: 74,
    engagement_projet: 79,
    soutien_coregulation: 63,
  },
  attachment: { anxiety: 32, avoidance: 28, style: 'secure' },
  redFlags: { index: 8, level: 'green', showResources: false, fearFlag: false },
  patternTop3: [
    { pattern: 'builder', percentage: 38 },
    { pattern: 'protector', percentage: 28 },
    { pattern: 'independent', percentage: 19 },
  ],
  profileTop3: [
    { profileId: 'secure_builder', pattern: 'builder', percentage: 38 },
    { profileId: 'secure_protector', pattern: 'protector', percentage: 28 },
    { profileId: 'secure_independent', pattern: 'independent', percentage: 19 },
  ],
  primaryProfileId: 'secure_builder',
  satisfactionGlobale: 7,
  genderIdentity: 'woman',
  coupleConfiguration: 'different_gender',
  userAge: 24,
  partnerAge: 26,
  relationshipDurationMonths: 30,
  relationshipPhase: 'consolidation',
  completedAt: 0, // horodaté à l'activation
};

export default function DemoPage() {
  const router = useRouter();
  const [hydrated, setHydrated] = useState(false);
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'invalid' | 'error'>('idle');
  const [unlocked, setUnlocked] = useState(false);
  const reset = useProgrammeStore((s) => s.reset);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);

  useEffect(() => setHydrated(true), []);
  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;

  async function checkCode(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim() || status === 'loading') return;
    setStatus('loading');
    try {
      const res = await fetch('/api/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
      });
      if (res.ok) {
        setUnlocked(true);
        setStatus('idle');
      } else {
        setStatus(res.status === 401 ? 'invalid' : 'error');
      }
    } catch {
      setStatus('error');
    }
  }

  function activateDemo() {
    useProgrammeStore.setState({
      profile: { firstName: 'Léa', gender: 'f', partnerName: 'Mehdi' },
      quizResults: { ...DEMO_RESULTS, completedAt: Date.now() },
      hasCompletedQuiz: true,
    });
    router.push('/programme');
  }

  /**
   * Mode admin : marque TOUTES les sessions des niveaux disponibles comme
   * terminées et valide tous les niveaux. Plus aucun verrou : tout le
   * parcours est librement navigable (en mode "rejouer"). Active aussi le
   * profil de démo si aucun profil n'est en cours.
   */
  function unlockAll() {
    const state = useProgrammeStore.getState();
    const progress = { ...state.progress };
    for (const dim of Object.values(program)) {
      const done: string[] = [];
      const validated: number[] = [];
      let maxLevel = 1;
      for (const lvl of dim.niveaux) {
        if (!lvl.ready || !lvl.sessions) continue;
        for (const s of lvl.sessions) done.push(s.id);
        validated.push(lvl.n);
        maxLevel = Math.max(maxLevel, Math.min(10, lvl.n + 1));
      }
      const key = dim.key as DimensionKey;
      progress[key] = {
        ...progress[key],
        level: Math.max(progress[key]?.level ?? 1, maxLevel),
        sessionsDone: Array.from(
          new Set([...(progress[key]?.sessionsDone ?? []), ...done]),
        ),
        validatedLevels: Array.from(
          new Set([...(progress[key]?.validatedLevels ?? []), ...validated]),
        ),
      };
    }
    useProgrammeStore.setState({
      progress,
      hasCompletedQuiz: true,
      quizResults: state.quizResults ?? { ...DEMO_RESULTS, completedAt: Date.now() },
      profile: state.hasCompletedQuiz
        ? state.profile
        : { firstName: 'Léa', gender: 'f', partnerName: 'Mehdi' },
    });
    router.push('/programme/parcours');
  }

  function resetAll() {
    reset();
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '13px 16px',
    fontSize: 15,
    fontFamily: 'inherit',
    color: '#2A2422',
    background: '#fff',
    border: `1.5px solid ${status === 'invalid' || status === 'error' ? '#E63E5C' : 'rgba(42,36,34,0.12)'}`,
    borderRadius: 12,
    outline: 'none',
    textAlign: 'center',
    letterSpacing: '0.04em',
  };

  const btnStyle: React.CSSProperties = {
    width: '100%',
    padding: '13px 16px',
    fontSize: 14.5,
    fontFamily: 'inherit',
    fontWeight: 600,
    color: '#fff',
    background: '#E63E5C',
    border: 'none',
    borderRadius: 12,
    cursor: 'pointer',
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#FFF8F0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        fontFamily: 'var(--font-body), Roboto, system-ui, sans-serif',
        color: '#2A2422',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 400,
          background: '#fff',
          border: '1px solid rgba(42,36,34,0.10)',
          borderRadius: 20,
          padding: '28px 26px',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontSize: 11,
            textTransform: 'uppercase',
            letterSpacing: '0.18em',
            fontWeight: 600,
            color: '#9A9088',
            margin: 0,
          }}
        >
          Mode testeur
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-display), Manrope, system-ui, sans-serif',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            margin: '8px 0 6px',
          }}
        >
          Profil de démonstration
        </h1>
        <p style={{ fontSize: 13.5, color: '#6B6259', lineHeight: 1.55, margin: '0 0 20px' }}>
          Active un profil complet sans refaire le test : toutes les surfaces
          du programme se débloquent comme après un vrai test.
        </p>

        {!unlocked ? (
          <form onSubmit={checkCode} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="text"
              inputMode="text"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Code d'accès"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (status !== 'idle' && status !== 'loading') setStatus('idle');
              }}
              style={inputStyle}
            />
            <button
              type="submit"
              disabled={!code.trim() || status === 'loading'}
              style={{
                ...btnStyle,
                opacity: !code.trim() || status === 'loading' ? 0.55 : 1,
              }}
            >
              {status === 'loading' ? 'Vérification…' : 'Déverrouiller'}
            </button>
            {(status === 'invalid' || status === 'error') && (
              <p style={{ fontSize: 12.5, color: '#B12541', margin: 0 }}>
                {status === 'invalid'
                  ? 'Ce code ne correspond pas.'
                  : 'Un souci de connexion, réessaie.'}
              </p>
            )}
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="button" style={btnStyle} onClick={activateDemo}>
              Activer le profil de démo
            </button>
            <button
              type="button"
              style={{ ...btnStyle, background: '#2A2422' }}
              onClick={unlockAll}
            >
              Tout déverrouiller (mode admin)
            </button>
            <button
              type="button"
              style={{
                ...btnStyle,
                background: '#fff',
                color: '#E63E5C',
                border: '1.5px solid #E63E5C',
              }}
              onClick={resetAll}
            >
              Réinitialiser le programme
            </button>
            <p style={{ fontSize: 12, color: '#9A9088', lineHeight: 1.5, margin: '4px 0 0' }}>
              {hasCompletedQuiz
                ? 'Un profil est déjà actif. Activer la démo l’écrase ; tout déverrouiller marque toutes les sessions comme faites (plus aucun verrou, tout est rejouable) ; réinitialiser remet le programme à zéro. Les résultats du test, eux, ne sont pas touchés par la réinitialisation.'
                : 'Profil démo : Léa et Mehdi, ensemble depuis 2 ans et demi, portrait Bâtisseur Sécure. « Tout déverrouiller » ouvre en plus l’accès direct à toutes les sessions de tous les niveaux. Réinitialiser ne touche pas aux résultats du test.'}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
