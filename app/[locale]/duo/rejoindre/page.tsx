import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../../../components/site/SiteHeader';
import { SiteFooter } from '../../../../components/site/SiteFooter';
import { JOIN_PAGE } from '../../../../content/duo/pages';
import { isLocale, localePath, type Locale } from '../../../../lib/i18n';
import { RejoindreClient } from './RejoindreClient';
import '../../../../components/site/site.css';
import '../../../../components/duo/duo.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  return { title: JOIN_PAGE[locale].title, robots: { index: false, follow: false } };
}

export default async function RejoindrePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const t = JOIN_PAGE[locale];
  const p = (path: string) => localePath(locale, path);
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <div className="du-wrap">
          <Link href={p('/')} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-6">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t.back}
          </Link>
          <h1 className="text-3xl mb-2">{t.h1}</h1>
          <p className="du-lead" style={{ fontSize: 15, marginBottom: 18 }}>
            {t.sub}
          </p>
          <RejoindreClient />
          <p className="du-muted" style={{ marginTop: 16 }}>
            <Link href={p('/duo')} className="du-link">
              {t.more}
            </Link>
          </p>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
