'use client';
import { use, useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import { SessionPlayerV2 } from '../../../components/SessionPlayerV2';
import { QuizGateScreen } from '../../../components/QuizGateScreen';
import { useProgrammeStore } from '../../../lib/store';
import { resolveV2Session } from '../../../lib/v2-registry';
import type { DimensionKey } from '../../../lib/types';
import { useLocale } from '../../../../../../components/i18n/LocaleProvider';

export default function SessionPage({
  params,
}: {
  params: Promise<{ dim: string; sessionId: string }>;
}) {
  const { dim, sessionId } = use(params);
  const locale = useLocale();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  const hasCompletedQuiz = useProgrammeStore((s) => s.hasCompletedQuiz);

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  // Même gate que les autres pages du programme : pas de test, pas de session.
  if (!hasCompletedQuiz) return <QuizGateScreen />;

  // Toute session réelle ("N.1" à "N.6" des 70 niveaux) est au format v2 ;
  // un id inconnu n'existe pas. Le niveau anglais est servi s'il existe,
  // sinon le français (même progression dans les deux langues).
  const v2 = resolveV2Session(dim as DimensionKey, sessionId, locale);
  if (!v2) return notFound();

  return (
    <SessionPlayerV2
      level={v2.level}
      sessionNumero={v2.sessionNumero}
      dimensionKey={dim as DimensionKey}
    />
  );
}
