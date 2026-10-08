import type { Metadata } from 'next';
import { isLocale } from '../../../../lib/i18n';

// Espace personnel rendu côté client : pas de contenu à indexer.
const TITLES = { fr: 'Notre carnet', en: 'Our notebook' };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: isLocale(locale) ? TITLES[locale] : TITLES.fr,
    robots: { index: false, follow: false },
  };
}

export default function CarnetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
