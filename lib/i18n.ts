/**
 * Langues du site. Le français est la langue par défaut et vit à la racine
 * (/test) ; l'anglais est préfixé (/en/test). Voir docs/i18n-plan.md.
 */
export const LOCALES = ['fr', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'fr';

/**
 * Interrupteur unique d'ouverture de la version anglaise. Tant qu'il est à
 * false : pages /en en noindex, pas de hreflang, sélecteur de langue masqué,
 * /en absent du sitemap. À passer à true quand toute la traduction est en ligne.
 */
export const EN_PUBLIC = false;

export function isLocale(value: string | undefined): value is Locale {
  return value === 'fr' || value === 'en';
}

/** Chemin public d'une page dans une langue : localePath('en', '/test') → '/en/test'. */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}

/** Retire le préfixe de langue d'un chemin public : stripLocale('/en/test') → { locale: 'en', path: '/test' }. */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const m = pathname.match(/^\/(en)(\/|$)/);
  if (m) {
    const rest = pathname.slice(m[0].length - (m[2] === '/' ? 1 : 0));
    return { locale: 'en', path: rest === '' ? '/' : rest };
  }
  return { locale: 'fr', path: pathname || '/' };
}

/**
 * Bloc `alternates` des métadonnées Next pour une page traduite : canonical
 * dans la langue courante + hreflang fr / en / x-default (x-default = français).
 */
export function alternatesFor(locale: Locale, path: string) {
  if (!EN_PUBLIC) return { canonical: localePath(locale, path) };
  return {
    canonical: localePath(locale, path),
    languages: {
      fr: localePath('fr', path),
      en: localePath('en', path),
      'x-default': localePath('fr', path),
    },
  };
}

/**
 * Dictionnaire colocalisé : pick(STR, locale) avec repli sur le français.
 * Le type renvoyé est celui du français ; l'anglais doit avoir les mêmes
 * clés (vérifié à la compilation), sans que les littéraux (« an » / « ans »
 * contre « year » / « years ») aient besoin d'être identiques.
 */
export function pick<F, E extends { [K in keyof F]: unknown }>(dict: { fr: F; en: E }, locale: Locale): F {
  return (dict[locale] ?? dict.fr) as F;
}

/** Code BCP 47 pour <html lang> et les données structurées. */
export function langTag(locale: Locale): string {
  return locale === 'en' ? 'en' : 'fr-FR';
}

export function ogLocale(locale: Locale): string {
  return locale === 'en' ? 'en_US' : 'fr_FR';
}
