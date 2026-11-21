'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { WindowChrome } from '../components/WindowChrome';
import { DuoSpace } from '../../../../components/duo/space/DuoSpace';
import { backendMode } from '../../../../lib/duo/config';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import { localePath } from '../../../../lib/i18n';

/**
 * Espace Duo du programme : accessible sans avoir fait le test (le ou la
 * partenaire invité·e arrive souvent ici en premier). WindowChrome fournit
 * le DuoProvider.
 */
export default function ProgrammeDuoPage() {
  const router = useRouter();
  const locale = useLocale();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    // Tant que le Mode Duo n'est pas activé, une seule page en parle : /duo.
    if (backendMode() === 'off') {
      router.replace(localePath(locale, '/duo'));
      return;
    }
    setHydrated(true);
  }, [router, locale]);
  if (!hydrated) return <div style={{ minHeight: '100vh', background: '#FFF8F0' }} />;
  return (
    <WindowChrome>
      <DuoSpace />
    </WindowChrome>
  );
}
