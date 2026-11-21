import type { Metadata } from 'next';
import JsonLd from '../../../components/JsonLd';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../../lib/i18n';
import { TestClient } from './TestClient';
import { TestSeoContent } from './TestSeoContent';

const PATH = '/test';

const META = {
  fr: {
    title: 'Test de couple en ligne, gratuit et anonyme (15 min)',
    description:
      'Tester son couple en ligne, fondé sur la recherche, pas un calcul de pourcentage : 7 dimensions, attachement, 24 portraits. À deux, seul·e ou à distance.',
    crumb: 'Le test de couple',
    appName: 'MyLoveLab, le test de couple en ligne',
    appDesc:
      'Test de couple en ligne adaptatif : une cinquantaine de questions, 15 minutes, 7 dimensions notées sur 100, style d’attachement et portrait relationnel parmi 24. À deux ou seul·e.',
    howToName: 'Comment tester son couple en ligne avec MyLoveLab',
    howToSteps: [
      { name: 'Réponds aux questions', text: 'Une cinquantaine de questions adaptatives sur ta relation, environ 15 minutes, sur ton téléphone ou ton ordinateur, sans rien télécharger.' },
      { name: 'Lis ton rapport', text: 'Un score sur 100 par dimension, ton style d’attachement et ton portrait relationnel parmi 24, affichés immédiatement.' },
      { name: 'Compare, puis progresse', text: 'Si ton ou ta partenaire passe le test de son côté, comparez vos deux rapports. Le programme te propose ensuite une session courte par jour.' },
    ],
  },
  en: {
    title: 'Free, anonymous online couple test (15 min)',
    description:
      'Test your relationship online, based on research, not a percentage score: 7 dimensions, attachment style, 24 profiles. Together, solo or long distance.',
    crumb: 'The couple test',
    appName: 'MyLoveLab, the online couple test',
    appDesc:
      'Adaptive online couple test: about fifty questions, 15 minutes, 7 dimensions scored out of 100, attachment style and relationship profile out of 24. Together or solo.',
    howToName: 'How to test your relationship online with MyLoveLab',
    howToSteps: [
      { name: 'Answer the questions', text: 'About fifty adaptive questions about your relationship, roughly 15 minutes, on your phone or computer, nothing to download.' },
      { name: 'Read your report', text: 'A score out of 100 per dimension, your attachment style and your relationship profile out of 24, shown right away.' },
      { name: 'Compare, then make progress', text: 'If your partner takes the test too, compare your two reports. The program then offers you one short session a day.' },
    ],
  },
};

const SITE = 'https://www.mylovelab.fr';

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
  const url = `${SITE}${localePath(locale, PATH)}`;
  const inLanguage = locale === 'en' ? 'en' : 'fr-FR';
  const softwareApplication = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: m.appName,
    url,
    description: m.appDesc,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    inLanguage,
    isAccessibleForFree: true,
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: SITE },
  };
  const howTo = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: m.howToName,
    inLanguage,
    totalTime: 'PT15M',
    step: m.howToSteps.map((st, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: st.name,
      text: st.text,
      url: `${url}#a-propos-du-test`,
    })),
  };
  return (
    <div id="top" data-clarity-mask="true">
      <TestClient>
        <TestSeoContent locale={locale} />
      </TestClient>
      <JsonLd data={breadcrumbJsonLd([{ name: m.crumb, path: PATH }], locale)} />
      <JsonLd data={softwareApplication} />
      <JsonLd data={howTo} />
    </div>
  );
}
