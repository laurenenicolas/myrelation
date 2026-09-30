import type { Metadata } from 'next';
import JsonLd from '../../components/JsonLd';
import { Landing, getFaq } from '../../components/landing/Landing';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../lib/i18n';

const META = {
  fr: {
    title: 'MyLoveLab : le test qui révèle où en est ton couple',
    description:
      'Tester son couple en ligne en 15 minutes : score sur 7 dimensions, 24 portraits relationnels, et un programme guidé pour améliorer son couple au quotidien.',
  },
  en: {
    title: 'MyLoveLab: the couple test that shows where you really stand',
    description:
      'Take the couple test online in 15 minutes: a score across 7 dimensions, 24 relationship profiles, and a guided program to improve your relationship.',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const m = pick(META, locale);
  return {
    // absolute : on ne veut pas le template "· MyLoveLab" sur la home
    title: { absolute: m.title },
    description: m.description,
    alternates: alternatesFor(locale, '/'),
    openGraph: { title: m.title, description: m.description, url: localePath(locale, '/') },
    twitter: { title: m.title, description: m.description },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';

  // FAQPage : texte strictement identique à celui affiché dans la section FAQ.
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: getFaq(locale).map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <>
      <Landing locale={locale} />
      <JsonLd data={faqJsonLd} />
    </>
  );
}
