import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../../lib/i18n';
import { ContactClient } from './ContactClient';
import '../../../components/site/site.css';

const PATH = '/contact';

const META = {
  fr: {
    title: 'Contact',
    description: 'Une question sur ton test, ton programme ou un partenariat ? Écris-nous, on répond vite.',
  },
  en: {
    title: 'Contact',
    description: 'A question about your test, the program or a partnership? Write to us, we reply quickly.',
  },
};

const STR = {
  fr: { back: "Retour à l'accueil" },
  en: { back: 'Back to home' },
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

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <Link href={localePath(locale, '/')} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-4">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          {s.back}
        </Link>
        <ContactClient />
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
