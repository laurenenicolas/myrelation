/**
 * Mesure des jeux : événements envoyés à Microsoft Clarity et à GA4 quand ils
 * sont chargés (c'est-à-dire seulement après « Accepter » sur le bandeau
 * cookies, voir public/cookie-consent.js). Sans consentement : rien.
 *
 * Événements : jeu_start (slug, level, count), jeu_card (slug, index),
 * jeu_quit (slug, index), jeu_end (slug, score), jeu_share (slug),
 * jeu_cta_diagnostic (slug), jeu_bucket_match (slug, matches)…
 */
export type JeuEvent =
  | 'jeu_start'
  | 'jeu_card'
  | 'jeu_quit'
  | 'jeu_end'
  | 'jeu_share'
  | 'jeu_cta_diagnostic'
  | 'jeu_bucket_match'
  | 'jeu_date_kept'
  | 'jeu_defi_accepted'
  | 'jeu_defi_done';

type Props = Record<string, string | number | boolean | undefined>;

type W = Window & {
  clarity?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

export function trackJeu(event: JeuEvent, props: Props = {}) {
  if (typeof window === 'undefined') return;
  const w = window as W;
  try {
    if (typeof w.clarity === 'function') {
      w.clarity('event', event);
      if (typeof props.slug === 'string') w.clarity('set', 'jeu', props.slug);
    }
  } catch {
    /* ignore */
  }
  try {
    if (typeof w.gtag === 'function') {
      w.gtag('event', event, props);
    } else if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({ event, ...props });
    }
  } catch {
    /* ignore */
  }
}
