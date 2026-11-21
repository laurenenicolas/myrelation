'use client';
import { useEffect, useState } from 'react';
import { useProgrammeStore } from './lib/store';
import { WindowChrome } from './components/WindowChrome';
import { AccueilView } from './components/views/AccueilView';
import { QuizGateScreen } from './components/QuizGateScreen';

/**
 * Accueil du programme (client). `children` = contenu SSR de la page
 * (ProgrammeSeoContent), rendu sous l'écran "fais d'abord le test" tant que
 * le visiteur n'a pas de profil.
 */
export function ProgrammeClient({ children }: { children?: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);

  useEffect(() => {
    // Relit le localStorage avant de décider : le test vient peut-être
    // d'écrire le profil (navigation client depuis la page de résultats).
    try {
      void useProgrammeStore.persist.rehydrate();
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <>
        <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />
        {children}
      </>
    );
  }

  if (!hasCompletedQuiz) {
    return (
      <>
        <QuizGateScreen />
        {children}
      </>
    );
  }

  return (
    <WindowChrome>
      <AccueilView />
    </WindowChrome>
  );
}
