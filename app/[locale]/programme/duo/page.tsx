'use client';
import { useEffect, useState } from 'react';
import { WindowChrome } from '../components/WindowChrome';
import { DuoSpace } from '../../../../components/duo/space/DuoSpace';

/**
 * Espace Duo du programme : accessible sans avoir fait le test (le ou la
 * partenaire invité·e arrive souvent ici en premier). WindowChrome fournit
 * le DuoProvider.
 */
export default function ProgrammeDuoPage() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  return (
    <WindowChrome>
      <DuoSpace />
    </WindowChrome>
  );
}
