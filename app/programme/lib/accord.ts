import type { UserProfile } from './types';

/**
 * Système d'accord en genre et de prénom de la maquette.
 *
 * Le contenu est écrit une seule fois avec deux marqueurs :
 *   - «p»                       → remplacé par le prénom du partenaire
 *   - ⟨forme_fem|forme_masc⟩    → choisi selon le genre de l'utilisateur
 *
 * Au rendu, chaque texte affiché passe par genderize(text, profile).
 * Pour la comparaison QCM, on accorde la réponse attendue avant comparaison.
 */
export function genderize(text: string | undefined, profile: UserProfile): string {
  if (!text) return '';
  let out = text;

  // 1. ⟨fem|masc⟩ → forme selon le genre
  out = out.replace(/⟨([^|⟩]*)\|([^⟩]*)⟩/g, (_, fem: string, masc: string) =>
    profile.gender === 'f' ? fem : masc,
  );

  // 2. «p» → prénom du partenaire
  out = out.replace(/«p»/g, profile.partnerName || 'mon partenaire');

  return out;
}

/**
 * Variante qui transforme les marqueurs sur un tableau de chaînes.
 */
export function genderizeAll(items: string[] | undefined, profile: UserProfile): string[] {
  if (!items) return [];
  return items.map((s) => genderize(s, profile));
}
