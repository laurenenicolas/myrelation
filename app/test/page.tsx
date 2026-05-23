'use client';
import { useEffect, useState } from 'react';
import { useQuizStore } from './lib/store';
import { IntroScreen } from './components/screens/IntroScreen';
import { QuizScreen } from './components/screens/QuizScreen';
import { CalculatingScreen } from './components/screens/CalculatingScreen';
import { ResultsScreen } from './components/screens/ResultsScreen';

export default function TestPage() {
  const phase = useQuizStore((s) => s.phase);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <div className="min-h-screen" style={{ background: '#FFF8F0' }} aria-hidden="true" />
    );
  }

  switch (phase) {
    case 'intro':
      return <IntroScreen />;
    case 'quiz':
      return <QuizScreen />;
    case 'calculating':
      return <CalculatingScreen />;
    case 'results':
      return <ResultsScreen />;
    default:
      return <IntroScreen />;
  }
}
