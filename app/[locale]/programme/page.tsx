import type { Metadata } from 'next';
import JsonLd from '../../../components/JsonLd';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../../lib/i18n';
import { ProgrammeClient } from './ProgrammeClient';
import { ProgrammeSeoContent } from './ProgrammeSeoContent';

const PATH = '/programme';

const META = {
  fr: {
    title: 'Améliorer son couple : le programme guidé',
    description:
      'Renforcer et améliorer son couple au quotidien : une session guidée de 8 minutes par jour, exercices à deux, 7 dimensions, 10 niveaux. Seul·e ou à deux.',
    crumb: 'Le programme',
  },
  en: {
    title: 'Improve your relationship: the guided program',
    description:
      'Strengthen your relationship every day: a guided 8-minute session, exercises for two, 7 dimensions, 10 levels. Solo or together.',
    crumb: 'The program',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const m = pick(META, locale);
  return {
    title: m.title,
    description: m.description,
    alternates: alternatesFor(locale, PATH),
    openGraph: { title: m.title, description: m.description, url: localePath(locale, PATH) },
    twitter: { title: m.title, description: m.description },
  };
}

/**
 * Page /programme. L'accueil du programme est un composant client
 * (ProgrammeClient) ; ce wrapper serveur porte les métadonnées SEO et le
 * contenu rendu côté serveur (ProgrammeSeoContent), affiché aux visiteurs
 * qui n'ont pas encore de profil.
 */
export default async function ProgrammePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const m = pick(META, locale);
  return (
    <>
      <ProgrammeClient>
        <ProgrammeSeoContent locale={locale} />
      </ProgrammeClient>
      <JsonLd data={breadcrumbJsonLd([{ name: m.crumb, path: PATH }], locale)} />
    </>
  );
}
