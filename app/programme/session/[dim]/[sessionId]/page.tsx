'use client';
import { use, useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import { SessionPlayer } from '../../../components/SessionPlayer';
import { SessionPlayerV2 } from '../../../components/SessionPlayerV2';
import { getSession } from '../../../lib/program';
import { resolveV2Session } from '../../../lib/v2-registry';
import type { DimensionKey } from '../../../lib/types';

export default function SessionPage({
  params,
}: {
  params: Promise<{ dim: string; sessionId: string }>;
}) {
  const { dim, sessionId } = use(params);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;

  // Niveau au format v2 (contenu JSON) → moteur générique SessionPlayerV2
  const v2 = resolveV2Session(dim as DimensionKey, sessionId);
  if (v2) {
    return (
      <SessionPlayerV2
        level={v2.level}
        sessionNumero={v2.sessionNumero}
        dimensionKey={dim as DimensionKey}
      />
    );
  }

  const found = getSession(dim as DimensionKey, sessionId);
  if (!found) return notFound();

  return (
    <SessionPlayer
      session={found.session}
      level={found.level}
      dimensionKey={dim as DimensionKey}
    />
  );
}
