import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SiteFooter } from '../../components/site/SiteFooter';
import { ContactClient } from './ContactClient';
import '../../components/site/site.css';

const TITLE = 'Contact';
const DESCRIPTION = 'Une question sur ton test, ton parcours ou un partenariat ? Écris-nous, on répond vite.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/contact' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/contact' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

export default function ContactPage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-4">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Retour à l&apos;accueil
        </Link>
        {/* useSearchParams (état ?sent=1) impose une frontière Suspense */}
        <Suspense fallback={null}>
          <ContactClient />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
