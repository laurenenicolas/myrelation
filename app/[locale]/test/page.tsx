import type { Metadata } from 'next';
import JsonLd from '../../../components/JsonLd';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../../lib/i18n';
import { TestClient } from './TestClient';
import { TestSeoContent } from './TestSeoContent';

const PATH = '/test';

const META = {
  fr: {
    title: 'Test de couple en ligne à faire à deux (15 min)',
    description:
      'Tester son couple en ligne, fondé sur la recherche, pas un calcul de pourcentage : 7 dimensions, attachement, 24 portraits. À deux, seul·e ou à distance.',
    crumb: 'Le test de couple',
  },
  en: {
    title: 'Online couple test to take together (15 min)',
    description:
      'Test your relationship online, based on research, not a percentage score: 7 dimensions, attachment style, 24 profiles. Together, solo or long distance.',
    crumb: 'The couple test',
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
 * Page /test. Le questionnaire adaptatif est un composant client
 * (TestClient) ; ce wrapper serveur porte les métadonnées SEO et le contenu
 * rendu côté serveur (TestSeoContent), affiché tant que le test n'a pas démarré.
 */
export default async function TestPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const m = pick(META, locale);
  return (
    <div id="top" data-clarity-mask="true">
      <TestClient>
        <TestSeoContent locale={locale} />
      </TestClient>
      <JsonLd data={breadcrumbJsonLd([{ name: m.crumb, path: PATH }], locale)} />
    </div>
  );
}
