'use client';
import { useEffect, useState } from 'react';
import { DuoProvider } from '../../../../components/duo/DuoProvider';
import { JoinCard } from '../../../../components/duo/JoinCard';
import { useLocale } from '../../../../components/i18n/LocaleProvider';
import { localePath } from '../../../../lib/i18n';

/** Lit ?code=… puis affiche la saisie ; après la liaison, ouvre l'espace Duo. */
export function RejoindreClient() {
  const locale = useLocale();
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => {
    try {
      setCode(new URLSearchParams(window.location.search).get('code') ?? '');
    } catch {
      setCode('');
    }
  }, []);
  if (code === null) return <div className="du-card" style={{ minHeight: 220 }} aria-busy="true" />;
  return (
    <DuoProvider>
      <JoinCard
        initialCode={code}
        onJoined={() => {
          window.setTimeout(() => {
            window.location.href = localePath(locale, '/programme/duo');
          }, 900);
        }}
      />
    </DuoProvider>
  );
}
