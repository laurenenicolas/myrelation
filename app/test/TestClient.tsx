'use client';
import { useEffect, useState } from 'react';
import { useQuizStore } from './lib/store';
import { IntroScreen } from './components/screens/IntroScreen';
import { QuizScreen } from './components/screens/QuizScreen';
import { CalculatingScreen } from './components/screens/CalculatingScreen';
import { ResultsScreen } from './components/screens/ResultsScreen';

/**
 * Questionnaire adaptatif (client). `children` = contenu SSR de la page
 * (TestSeoContent), rendu sous l'intro tant que le test n'a pas démarré,
 * pour que Google et les visiteurs venus d'une recherche aient du contenu.
 */
export function TestClient({ children }: { children?: React.ReactNode }) {
  const phase = useQuizStore((s) => s.phase);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <>
        <div className="min-h-screen" style={{ background: '#FFF8F0' }} aria-hidden="true" />
        {children}
      </>
    );
  }

  switch (phase) {
    case 'quiz':
      return <QuizScreen />;
    case 'calculating':
      return <CalculatingScreen />;
    case 'results':
      return <ResultsScreen />;
    case 'intro':
    default:
      return (
        <>
          <IntroScreen />
          {children}
        </>
      );
  }
}
