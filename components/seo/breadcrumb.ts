const base = 'https://www.mylovelab.fr';

/**
 * Fil d'Ariane structuré (BreadcrumbList) pour les pages qui n'en ont pas
 * encore. `items` = les étapes après « Accueil », dans l'ordre.
 */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/` },
      ...items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 2,
        name: it.name,
        item: `${base}${it.path}`,
      })),
    ],
  };
}
