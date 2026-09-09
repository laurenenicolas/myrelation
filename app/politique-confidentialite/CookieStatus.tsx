'use client';
import { useEffect, useState } from 'react';

declare global {
  interface Window {
    __mlbCookieMode?: 'always-on' | 'gated';
    resetCookieConsent?: () => { note?: string } | undefined;
  }
}

type Status =
  | { mode: 'loading' }
  | { mode: 'always-on' }
  | { mode: 'gated'; choice: 'accepted' | 'refused' | null };

/**
 * Statut du consentement cookies + bouton pour le modifier.
 * Deux modes selon CONSENT_REQUIRED dans public/cookie-consent.js :
 *   - "always-on" (phase actuelle) : mesure active pour tous, pas de bandeau
 *   - "gated" (RGPD strict) : lit le choix utilisateur dans localStorage
 * Repris de l'ancien public/politique-confidentialite.html.
 */
export function CookieStatus() {
  const [status, setStatus] = useState<Status>({ mode: 'loading' });
  const [note, setNote] = useState<string | null>(null);

  function refresh() {
    const mode = window.__mlbCookieMode ?? 'gated';
    if (mode === 'always-on') {
      setStatus({ mode: 'always-on' });
      return;
    }
    let current: string | null = null;
    try {
      current = localStorage.getItem('mylovelab_cookie_consent');
    } catch {
      /* stockage indisponible */
    }
    setStatus({ mode: 'gated', choice: current === 'accepted' || current === 'refused' ? current : null });
  }

  useEffect(() => {
    // cookie-consent.js est chargé en lazyOnload : on attend qu'il ait posé __mlbCookieMode.
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (typeof window.__mlbCookieMode !== 'undefined' || tries > 100) {
        window.clearInterval(timer);
        refresh();
      }
    }, 50);
    return () => window.clearInterval(timer);
  }, []);

  function reset() {
    if (typeof window.resetCookieConsent === 'function') {
      const r = window.resetCookieConsent();
      if (r?.note) setNote(r.note);
      refresh();
    } else {
      try {
        localStorage.removeItem('mylovelab_cookie_consent');
      } catch {
        /* ignore */
      }
      location.reload();
    }
  }

  if (status.mode === 'loading') {
    return <div className="cookie-status" aria-busy="true" />;
  }

  if (status.mode === 'always-on') {
    return (
      <>
        <div className="cookie-status">
          <span className="status-label">Statut actuel</span>
          <span className="status-pill accepted"><span className="dot" />Mesure d’audience active</span>
        </div>
        <p style={{ marginBottom: 14 }}>
          La gestion individuelle du consentement n’est pas activée dans la phase actuelle du site. Microsoft Clarity et Google Analytics 4 sont actifs pour tous les visiteurs afin d’améliorer le service. Une gestion fine du consentement sera proposée prochainement.
        </p>
      </>
    );
  }

  const pill =
    status.choice === 'accepted'
      ? { cls: 'accepted', label: 'Accepté', detail: 'Microsoft Clarity et Google Analytics 4 sont activés.' }
      : status.choice === 'refused'
        ? { cls: 'refused', label: 'Refusé', detail: 'Aucun outil de mesure d’audience n’est chargé.' }
        : { cls: 'pending', label: 'Non défini', detail: 'Le bandeau s’affichera à ta prochaine visite.' };

  return (
    <>
      <div className="cookie-status">
        <span className="status-label">Ton choix actuel</span>
        <span className={`status-pill ${pill.cls}`}><span className="dot" />{pill.label}</span>
        <span className="status-detail">{pill.detail}</span>
      </div>
      <p style={{ marginBottom: 14 }}>
        Tu peux modifier ton consentement à tout moment. Clique ci-dessous, le bandeau s’affichera à nouveau.
      </p>
      <button type="button" className="btn" onClick={reset}>
        Modifier mon choix
      </button>
      {note && <div className="reset-note">{note}</div>}
    </>
  );
}
