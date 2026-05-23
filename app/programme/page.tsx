'use client';
import { useEffect, useState } from 'react';
import { useProgrammeStore } from './lib/store';
import { WindowChrome } from './components/WindowChrome';
import { AccueilView } from './components/views/AccueilView';
import { QuizGateScreen } from './components/QuizGateScreen';

export default function ProgrammeHome() {
  const [hydrated, setHydrated] = useState(false);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  }

  if (!hasCompletedQuiz) {
    return <QuizGateScreen />;
  }

  return (
    <WindowChrome>
      <AccueilView />
    </WindowChrome>
  );
}
