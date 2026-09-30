import { localePath, type Locale } from '../../lib/i18n';

const base = 'https://www.mylovelab.fr';

/**
 * Fil d'Ariane structuré (BreadcrumbList). `items` = les étapes après
 * « Accueil », dans l'ordre, avec des chemins SANS préfixe de langue
 * (ex. '/test') : le préfixe est ajouté selon `locale`.
 */
export function breadcrumbJsonLd(items: { name: string; path: string }[], locale: Locale = 'fr') {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: locale === 'en' ? 'Home' : 'Accueil', item: `${base}${localePath(locale, '/')}` },
      ...items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 2,
        name: it.name,
        item: `${base}${localePath(locale, it.path)}`,
      })),
    ],
  };
}
