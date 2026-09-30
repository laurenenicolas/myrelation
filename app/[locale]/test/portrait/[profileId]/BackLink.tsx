'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQuizStore } from '../../lib/store';
import { useLocale } from '../../../../../components/i18n/LocaleProvider';
import { localePath, pick } from '../../../../../lib/i18n';

const STR = {
  fr: {
    results: '← Retour à mes résultats',
    test: '← Faire le test',
  },
  en: {
    results: '← Back to my results',
    test: '← Take the test',
  },
};

/**
 * Lien de retour de la page portrait. La page est statique (consultable sans
 * avoir fait le test), donc le libellé dépend du store du test, lu après
 * hydratation :
 *   - phase 'results' → « Retour à mes résultats »
 *   - sinon           → « Faire le test »
 * Les deux mènent à /test, qui affiche l'intro ou les résultats selon la phase.
 */
export function BackLink({ className }: { className: string }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const phase = useQuizStore((st) => st.phase);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const hasResults = hydrated && phase === 'results';

  return (
    <Link href={localePath(locale, '/test')} className={className}>
      {hasResults ? s.results : s.test}
    </Link>
  );
}
