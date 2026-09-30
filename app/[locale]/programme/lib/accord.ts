import type { UserProfile } from './types';
import type { Locale } from '../../../../lib/i18n';

/**
 * Système d'accord en genre et de prénom de la maquette.
 *
 * Le contenu est écrit une seule fois avec deux marqueurs :
 *   - «p»                       → remplacé par le prénom du partenaire
 *   - ⟨forme_fem|forme_masc⟩    → choisi selon le genre de l'utilisateur
 *
 * Au rendu, chaque texte affiché passe par genderize(text, profile, locale).
 * Pour la comparaison QCM, on accorde la réponse attendue avant comparaison.
 * En anglais, le contenu n'a normalement pas de marqueur ⟨fem|masc⟩ ; seul
 * le repli du prénom absent change (« your partner »).
 */
const PARTNER_FALLBACK: Record<Locale, string> = {
  fr: 'ton ou ta partenaire',
  en: 'your partner',
};

export function genderize(text: string | undefined, profile: UserProfile, locale: Locale = 'fr'): string {
  if (!text) return '';
  let out = text;

  // 1. ⟨fem|masc⟩ → forme selon le genre
  out = out.replace(/⟨([^|⟩]*)\|([^⟩]*)⟩/g, (_, fem: string, masc: string) =>
    profile.gender === 'f' ? fem : masc,
  );

  // 2. «p» → prénom du partenaire
  out = out.replace(/«p»/g, profile.partnerName || PARTNER_FALLBACK[locale] || PARTNER_FALLBACK.fr);

  return out;
}

/**
 * Variante qui transforme les marqueurs sur un tableau de chaînes.
 */
export function genderizeAll(items: string[] | undefined, profile: UserProfile, locale: Locale = 'fr'): string[] {
  if (!items) return [];
  return items.map((s) => genderize(s, profile, locale));
}

/**
 * Met en majuscule la première lettre d'un texte à l'AFFICHAGE.
 * Le contenu source (markdown/JSON) reste verbatim : beaucoup de
 * feedbacks et de titres y commencent volontairement en minuscule,
 * mais à l'écran une phrase qui démarre sans majuscule perturbe.
 * Saute les caractères non alphabétiques (guillemets, chiffres…).
 */
export function capitalizeFirst(text: string | undefined): string {
  if (!text) return '';
  const i = text.search(/\p{L}/u);
  if (i === -1) return text;
  return text.slice(0, i) + text[i].toUpperCase() + text.slice(i + 1);
}
