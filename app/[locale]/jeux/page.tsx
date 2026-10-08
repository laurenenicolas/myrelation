import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { Inline } from '../../../components/site/Inline';
import { GamesHub } from '../../../components/jeux/GamesHub';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { HUB_TEXTS } from '../../../content/jeux/pages';
import { LIVE_GAMES, gameTexts } from '../../../lib/jeux/registry';
import { alternatesFor, isLocale, langTag, localePath, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';
import '../../../components/jeux/jeux.css';

const PATH = '/jeux';
const base = 'https://www.mylovelab.fr';

const STR = {
  fr: { home: 'Accueil', here: 'Jeux', kicker: 'Jeux à deux', breadcrumbAria: "Fil d'Ariane", cta: 'Tester mon couple', blog: 'Lire le blog' },
  en: { home: 'Home', here: 'Games', kicker: 'Games for two', breadcrumbAria: 'Breadcrumb', cta: 'Test my relationship', blog: 'Read the blog' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const h = HUB_TEXTS[locale];
  return {
    title: h.title,
    description: h.description,
    alternates: alternatesFor(locale, PATH),
    openGraph: { title: h.title, description: h.description, url: localePath(locale, PATH) },
    twitter: { title: h.title, description: h.description },
  };
}

export default async function JeuxHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = STR[locale];
  const h = HUB_TEXTS[locale];
  const p = (path: string) => localePath(locale, path);

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: h.title,
    url: `${base}${p(PATH)}`,
    inLanguage: langTag(locale),
    itemListElement: LIVE_GAMES.map((g, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${base}${p(`/jeux/${g.slug}`)}`,
      name: gameTexts(g, locale).name,
    })),
  };
  const breadcrumb = breadcrumbJsonLd([{ name: s.here, path: PATH }], locale);

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label={s.breadcrumbAria} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">
            {s.home}
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{s.here}</span>
        </nav>

        <span className="kicker-small">{s.kicker}</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-4 text-balance">{h.h1}</h1>
        <p className="jx-lead">
          <Inline text={h.lead} locale={locale} />
        </p>

        <ul className="jx-trust">
          {h.trust.map((t) => {
            const [emoji, ...rest] = t.split(' ');
            return (
              <li key={t}>
                <span aria-hidden="true">{emoji}</span>
                <span>{rest.join(' ')}</span>
              </li>
            );
          })}
        </ul>

        <GamesHub />

        <section className="jx-why" aria-labelledby="jx-why-title">
          <h2 id="jx-why-title">{h.whyTitle}</h2>
          {h.why.map((para) => (
            <p key={para}>
              <Inline text={para} locale={locale} />
            </p>
          ))}
        </section>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.cta}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <Link href={p('/blog')} className="contact-instagram">
            {s.blog}
          </Link>
        </div>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={itemList} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
