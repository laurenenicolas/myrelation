import type { Metadata } from 'next';
import JsonLd from '../../components/JsonLd';
import { Landing, FAQ } from '../../components/landing/Landing';

const TITLE = 'MyLoveLab : le test qui révèle où en est ton couple';
const DESCRIPTION =
  'Tester son couple en ligne en 15 minutes : score sur 7 dimensions, 24 portraits relationnels, et un programme guidé pour améliorer son couple au quotidien.';

export const metadata: Metadata = {
  // absolute : on ne veut pas le template "· MyLoveLab" sur la home
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

// FAQPage : texte strictement identique à celui affiché dans la section FAQ.
const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function HomePage() {
  return (
    <>
      <Landing />
      <JsonLd data={faqJsonLd} />
    </>
  );
}
