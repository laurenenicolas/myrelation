import type { Locale } from '../../../../lib/i18n';

/**
 * v9.2 : formulation neutre par défaut.
 * On garde Q3 (genre) et Q4 (config couple) pour la data et usages futurs,
 * mais on ne modifie plus les textes selon le genre. Le texte source utilise
 * "ton partenaire" partout, qui fonctionne pour tous les genres et configurations.
 *
 * Cette fonction est conservée comme no-op pour ne pas avoir à modifier tous
 * les composants qui l'appellent ; elle renvoie le texte tel quel.
 */
export function genderize(text: string | undefined, _gender?: unknown, _locale?: Locale): string {
  return text ?? '';
}

/**
 * Calcule l'âge à partir d'une date ISO yyyy-mm-dd.
 */
export function ageFromDate(iso: string | undefined): number | undefined {
  if (!iso || typeof iso !== 'string') return undefined;
  // Accepte yyyy-mm-dd ou yyyy-mm (le jour vaut alors 1)
  const m = iso.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?$/);
  if (!m) return undefined;
  const [, y, mo, d] = m;
  const birth = new Date(Number(y), Number(mo) - 1, d ? Number(d) : 1);
  if (isNaN(birth.getTime())) return undefined;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}
