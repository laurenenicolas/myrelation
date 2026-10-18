'use client';
import { useEffect, useState } from 'react';
import { AuthCard } from '../../../components/duo/AuthCard';

/** Lit ?mode=signup et ?next=… dans l'adresse (sans useSearchParams, pour rester en rendu statique). */
export function CompteClient() {
  const [params, setParams] = useState<{ mode: 'login' | 'signup'; next?: string } | null>(null);
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      setParams({ mode: q.get('mode') === 'signup' ? 'signup' : 'login', next: q.get('next') ?? undefined });
    } catch {
      setParams({ mode: 'login' });
    }
  }, []);
  if (!params) return <div className="du-card" style={{ minHeight: 320 }} aria-busy="true" />;
  return <AuthCard initialMode={params.mode} next={params.next} />;
}
