'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQuizStore } from '../../lib/store';

/**
 * Lien de retour de la page portrait. La page est statique (consultable sans
 * avoir fait le test), donc le libellé dépend du store du test, lu après
 * hydratation :
 *   - phase 'results' → « Retour à mes résultats »
 *   - sinon           → « Faire le test »
 * Les deux mènent à /test, qui affiche l'intro ou les résultats selon la phase.
 */
export function BackLink({ className }: { className: string }) {
  const phase = useQuizStore((s) => s.phase);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const hasResults = hydrated && phase === 'results';

  return (
    <Link href="/test" className={className}>
      {hasResults ? '← Retour à mes résultats' : '← Faire le test'}
    </Link>
  );
}
