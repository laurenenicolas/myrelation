'use client';
import { useEffect, useState } from 'react';
import { useQuizStore } from '../../lib/store';
import { QuizHeader } from '../QuizHeader';

const MESSAGES = [
  'Nous analysons tes réponses…',
  'Nous croisons les indicateurs des 7 dimensions…',
  'Nous identifions tes 3 portraits dominants…',
  'Nous préparons ton analyse personnalisée…',
];

export function CalculatingScreen() {
  const setPhase = useQuizStore((s) => s.setPhase);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = setInterval(() => setStep((p) => (p < MESSAGES.length - 1 ? p + 1 : p)), 1100);
    const t2 = setTimeout(() => setPhase('results'), 4800);
    return () => {
      clearInterval(t1);
      clearTimeout(t2);
    };
  }, [setPhase]);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#FFF8F0' }}>
      <QuizHeader />
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="text-center space-y-10">
        <div className="relative w-24 h-24 mx-auto">
          <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#E8E2DA" strokeWidth="6" />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="#E63E5C"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="264"
              strokeDashoffset="66"
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
                animation: 'mr-spin 1.4s linear infinite',
              }}
            />
          </svg>
          <style>{`@keyframes mr-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>

        <p
          key={step}
          className="text-lg text-[#2A2A2A] font-medium"
          style={{ animation: 'mr-fade .5s ease' }}
        >
          {MESSAGES[step]}
        </p>
        <style>{`@keyframes mr-fade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }`}</style>
        </div>
      </main>
    </div>
  );
}
