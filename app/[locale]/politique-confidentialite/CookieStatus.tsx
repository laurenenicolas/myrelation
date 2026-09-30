'use client';
import { useEffect, useState } from 'react';

declare global {
  interface Window {
    __mlbCookieMode?: 'always-on' | 'gated';
    getCookieConsent?: () => 'accepted' | 'refused' | null;
    resetCookieConsent?: () => { note?: string } | undefined;
  }
}

type Choice = 'accepted' | 'refused' | null;

/**
 * Statut du consentement aux outils de mesure d'audience + bouton pour le
 * modifier. Lit le choix via window.getCookieConsent() (posé par
 * public/cookie-consent.js), qui tient compte de l'expiration à 6 mois.
 */
export function CookieStatus() {
  const [ready, setReady] = useState(false);
  const [choice, setChoice] = useState<Choice>(null);
  const [note, setNote] = useState<string | null>(null);

  function refresh() {
    setChoice(typeof window.getCookieConsent === 'function' ? window.getCookieConsent() : null);
    setReady(true);
  }

  useEffect(() => {
    // cookie-consent.js est chargé en lazyOnload : on attend qu'il soit là.
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (typeof window.getCookieConsent === 'function' || tries > 100) {
        window.clearInterval(timer);
        refresh();
      }
    }, 50);
    // Mise à jour immédiate quand un choix est fait dans le bandeau.
    const onChange = () => refresh();
    window.addEventListener('mlb-consent-change', onChange);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('mlb-consent-change', onChange);
    };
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

  if (!ready) {
    return <div className="cookie-status" aria-busy="true" />;
  }

  const pill =
    choice === 'accepted'
      ? { cls: 'accepted', label: 'Accepté', detail: 'Microsoft Clarity et Google Analytics 4 sont activés.' }
      : choice === 'refused'
        ? { cls: 'refused', label: 'Refusé', detail: 'Aucun outil de mesure d’audience n’est chargé.' }
        : { cls: 'pending', label: 'Pas encore choisi', detail: 'Le bandeau s’affiche tant que tu n’as pas choisi. Aucun outil n’est chargé d’ici là.' };

  return (
    <>
      <div className="cookie-status">
        <span className="status-label">Ton choix actuel</span>
        <span className={`status-pill ${pill.cls}`}><span className="dot" />{pill.label}</span>
        <span className="status-detail">{pill.detail}</span>
      </div>
      <p style={{ marginBottom: 14 }}>
        Ton choix est conservé 6 mois, puis on te le redemande. Tu peux le modifier à tout moment : clique ci-dessous, le bandeau s’affichera à nouveau.
      </p>
      <button type="button" className="btn" onClick={reset}>
        Modifier mon choix
      </button>
      {note && <div className="reset-note">{note}</div>}
    </>
  );
}
