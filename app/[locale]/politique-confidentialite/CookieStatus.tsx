'use client';
import { useEffect, useState } from 'react';
import { useLocale } from '../../../components/i18n/LocaleProvider';
import { pick } from '../../../lib/i18n';

const STR = {
  fr: {
    accepted: 'Accepté',
    acceptedDetail: 'Microsoft Clarity et Google Analytics 4 sont activés.',
    refused: 'Refusé',
    refusedDetail: 'Aucun outil de mesure d’audience n’est chargé.',
    pending: 'Pas encore choisi',
    pendingDetail: 'Le bandeau s’affiche tant que tu n’as pas choisi. Aucun outil n’est chargé d’ici là.',
    current: 'Ton choix actuel',
    keep: 'Ton choix est conservé 6 mois, puis on te le redemande. Tu peux le modifier à tout moment : clique ci-dessous, le bandeau s’affichera à nouveau.',
    change: 'Modifier mon choix',
  },
  en: {
    accepted: 'Accepted',
    acceptedDetail: 'Microsoft Clarity and Google Analytics 4 are turned on.',
    refused: 'Declined',
    refusedDetail: 'No audience measurement tool is loaded.',
    pending: 'Not chosen yet',
    pendingDetail: 'The banner shows until you make a choice. No tool is loaded until then.',
    current: 'Your current choice',
    keep: 'Your choice is kept for 6 months, then we ask you again. You can change it at any time: click below and the banner will show again.',
    change: 'Change my choice',
  },
};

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
  const locale = useLocale();
  const s = pick(STR, locale);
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
      ? { cls: 'accepted', label: s.accepted, detail: s.acceptedDetail }
      : choice === 'refused'
        ? { cls: 'refused', label: s.refused, detail: s.refusedDetail }
        : { cls: 'pending', label: s.pending, detail: s.pendingDetail };

  return (
    <>
      <div className="cookie-status">
        <span className="status-label">{s.current}</span>
        <span className={`status-pill ${pill.cls}`}><span className="dot" />{pill.label}</span>
        <span className="status-detail">{pill.detail}</span>
      </div>
      <p style={{ marginBottom: 14 }}>
        {s.keep}
      </p>
      <button type="button" className="btn" onClick={reset}>
        {s.change}
      </button>
      {note && <div className="reset-note">{note}</div>}
    </>
  );
}
