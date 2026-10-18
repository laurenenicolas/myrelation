import type { Locale } from '../i18n';
import type { DuoErrorCode, NudgeKind } from './types';

/** Les pensées qu'on peut envoyer à l'autre : clé stable, emoji, texte dans la langue de qui lit. */
export const NUDGE_KINDS: { kind: NudgeKind; emoji: string; fr: string; en: string }[] = [
  { kind: 'coeur', emoji: '❤️', fr: 'Je pense à toi', en: 'Thinking of you' },
  { kind: 'calin', emoji: '🤗', fr: 'Envie d’un câlin', en: 'I want a hug' },
  { kind: 'merci', emoji: '🙏', fr: 'Merci pour hier', en: 'Thank you for yesterday' },
  { kind: 'manque', emoji: '🥺', fr: 'Tu me manques', en: 'I miss you' },
  { kind: 'fier', emoji: '🌟', fr: 'Je suis fier·e de toi', en: 'I’m proud of you' },
  { kind: 'message', emoji: '✍️', fr: 'Un petit mot', en: 'A little note' },
];

export function nudgeLabel(kind: NudgeKind, locale: Locale): { emoji: string; text: string } {
  const k = NUDGE_KINDS.find((n) => n.kind === kind) ?? NUDGE_KINDS[0];
  return { emoji: k.emoji, text: locale === 'en' ? k.en : k.fr };
}

const ERRORS: Record<Locale, Record<DuoErrorCode, string>> = {
  fr: {
    not_configured: 'Le Mode Duo n’est pas encore activé sur ce site.',
    network: 'Pas de connexion. Vérifie ton réseau et réessaie.',
    not_authenticated: 'Ta session a expiré. Reconnecte-toi.',
    invalid_credentials: 'E-mail ou mot de passe incorrect.',
    email_taken: 'Un compte existe déjà avec cet e-mail. Connecte-toi, ou demande un nouveau mot de passe.',
    weak_password: 'Choisis un mot de passe d’au moins 8 caractères.',
    invalid_email: 'Cette adresse e-mail ne semble pas valide.',
    email_not_confirmed: 'Confirme d’abord ton e-mail : regarde ta boîte de réception (et les spams).',
    rate_limited: 'Trop d’essais d’un coup. Patiente une minute puis réessaie.',
    invalid_code: 'Ce code n’existe pas. Vérifie les 6 caractères.',
    expired_code: 'Ce code a expiré. Demande à ton ou ta partenaire d’en générer un nouveau.',
    own_code: 'C’est ton propre code : il est à donner à ton ou ta partenaire.',
    already_member: 'Vous êtes déjà reliés.',
    already_linked: 'Ton compte est déjà relié à quelqu’un. Délie-le d’abord dans les réglages du Duo.',
    couple_full: 'Ce duo est déjà complet.',
    confirmation_sent: 'Un e-mail de confirmation vient de partir.',
    unknown: 'Quelque chose a coincé. Réessaie dans un instant.',
  },
  en: {
    not_configured: 'Duo mode is not enabled on this site yet.',
    network: 'No connection. Check your network and try again.',
    not_authenticated: 'Your session expired. Please sign in again.',
    invalid_credentials: 'Incorrect email or password.',
    email_taken: 'An account already exists with this email. Sign in, or request a new password.',
    weak_password: 'Choose a password of at least 8 characters.',
    invalid_email: 'This email address doesn’t look valid.',
    email_not_confirmed: 'Confirm your email first: check your inbox (and spam).',
    rate_limited: 'Too many attempts at once. Wait a minute and try again.',
    invalid_code: 'This code doesn’t exist. Check the 6 characters.',
    expired_code: 'This code has expired. Ask your partner to generate a new one.',
    own_code: 'That’s your own code: it’s for your partner to enter.',
    already_member: 'You are already linked.',
    already_linked: 'Your account is already linked to someone. Unlink it first in the Duo settings.',
    couple_full: 'This duo is already complete.',
    confirmation_sent: 'A confirmation email is on its way.',
    unknown: 'Something went wrong. Try again in a moment.',
  },
};

export function errorText(code: DuoErrorCode, locale: Locale): string {
  return ERRORS[locale][code] ?? ERRORS[locale].unknown;
}

/** « il y a 5 min », « hier », etc. */
export function relativeTime(iso: string, locale: Locale, now = Date.now()): string {
  const t = new Date(iso).getTime();
  const diff = Math.max(0, now - t);
  const min = Math.floor(diff / 60000);
  const h = Math.floor(min / 60);
  const d = Math.floor(h / 24);
  if (locale === 'en') {
    if (min < 1) return 'just now';
    if (min < 60) return `${min} min ago`;
    if (h < 24) return `${h} h ago`;
    if (d === 1) return 'yesterday';
    return `${d} days ago`;
  }
  if (min < 1) return 'à l’instant';
  if (min < 60) return `il y a ${min} min`;
  if (h < 24) return `il y a ${h} h`;
  if (d === 1) return 'hier';
  return `il y a ${d} jours`;
}

/** Prénom affichable (le serveur peut renvoyer une chaîne vide). */
export function nameOr(name: string | null | undefined, locale: Locale): string {
  const n = (name ?? '').trim();
  if (n) return n;
  return locale === 'en' ? 'your partner' : 'ton ou ta partenaire';
}

export function initialOf(name: string | null | undefined): string {
  const n = (name ?? '').trim();
  return n ? n.charAt(0).toUpperCase() : '♥';
}

/** Date du jour en yyyy-mm-dd (date civile locale). */
export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Adresse publique du site, pour les liens d'invitation et de réinitialisation. */
export function siteOrigin(): string {
  if (typeof window !== 'undefined') return window.location.origin;
  return 'https://www.mylovelab.fr';
}
