import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '../../../lib/i18n';

/**
 * Attrape-tout : toute adresse qui ne correspond à aucune page dans la langue
 * courante déclenche notFound(), ce qui affiche app/[locale]/not-found.tsx
 * (notre 404) au lieu de la 404 par défaut de Next. Nécessaire parce que le
 * layout racine vit dans le segment [locale] (voir docs/i18n-plan.md).
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: isLocale(locale) && locale === 'en' ? 'Page not found' : 'Page introuvable',
    robots: { index: false, follow: true },
  };
}

export default function CatchAll() {
  notFound();
}
