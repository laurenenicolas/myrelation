/**
 * Mesure du Mode Duo : événements envoyés à Microsoft Clarity et à GA4
 * uniquement quand ils sont chargés (donc après « Accepter » sur le bandeau
 * cookies). Aucune donnée personnelle : des noms d'événements seulement.
 */
export type DuoEvent =
  | 'duo_signup'
  | 'duo_login'
  | 'duo_logout'
  | 'duo_invite_created'
  | 'duo_invite_shared'
  | 'duo_joined'
  | 'duo_mood_synced'
  | 'duo_question_answered'
  | 'duo_nudge_sent'
  | 'duo_backup_saved'
  | 'duo_backup_restored'
  | 'duo_unlinked'
  | 'duo_account_deleted';

type Props = Record<string, string | number | boolean | undefined>;

type W = Window & {
  clarity?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

export function trackDuo(event: DuoEvent, props: Props = {}) {
  if (typeof window === 'undefined') return;
  const w = window as W;
  try {
    if (typeof w.clarity === 'function') w.clarity('event', event);
  } catch {
    /* ignore */
  }
  try {
    if (typeof w.gtag === 'function') w.gtag('event', event, props);
    else if (Array.isArray(w.dataLayer)) w.dataLayer.push({ event, ...props });
  } catch {
    /* ignore */
  }
}
