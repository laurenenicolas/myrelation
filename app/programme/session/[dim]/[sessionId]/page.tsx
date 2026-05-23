'use client';
import { use, useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import { SessionPlayer } from '../../../components/SessionPlayer';
import { getSession } from '../../../lib/program';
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
