import type { Metadata } from 'next';
import { isLocale } from '../../../../lib/i18n';

// Page testeur : jamais indexée.
const TITLES = { fr: 'Mode testeur', en: 'Tester mode' };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: isLocale(locale) ? TITLES[locale] : TITLES.fr,
    robots: { index: false, follow: false },
  };
}

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}