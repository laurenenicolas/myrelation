import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../../components/JsonLd';
import { SiteHeader } from '../../../../components/site/SiteHeader';
import { SiteFooter } from '../../../../components/site/SiteFooter';
import { Inline } from '../../../../components/site/Inline';
import { SeoFaq } from '../../../../components/seo/SeoSection';
import { GameLauncher } from '../../../../components/jeux/GameLauncher';
import { breadcrumbJsonLd } from '../../../../components/seo/breadcrumb';
import { getGamePage } from '../../../../content/jeux/pages';
import { CATEGORY_LABELS, DURATION_LABELS, LEVEL_LABELS, LIVE_GAMES, gameTexts, getGame } from '../../../../lib/jeux/registry';
import { LOCALES, alternatesFor, isLocale, langTag, localePath, type Locale } from '../../../../lib/i18n';
import '../../../../components/site/site.css';
import '../../../../components/jeux/jeux.css';

const base = 'https://www.mylovelab.fr';

const STR = {
  fr: { home: 'Accueil', games: 'Jeux', breadcrumbAria: "Fil d'Ariane", faq: 'Questions fréquentes', others: 'Les autres jeux', all: 'Tous les jeux', cta: 'Tester mon couple', cards: (n: number) => `${n} cartes`, sameBank: 'mêmes cartes que Tu préfères, + 100' },
  en: { home: 'Home', games: 'Games', breadcrumbAria: 'Breadcrumb', faq: 'Frequently asked questions', others: 'Other games', all: 'All games', cta: 'Test my relationship', cards: (n: number) => `${n} cards`, sameBank: 'same cards as Would you rather, + 100' },
};

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => LIVE_GAMES.map((g) => ({ locale, slug: g.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const game = getGame(slug);
  const page = getGamePage(slug, locale);
  if (!game || game.status !== 'live' || !page) return {};
  const path = `/jeux/${slug}`;
  return {
    title: page.title,
    description: page.description,
    alternates: alternatesFor(locale, path),
    openGraph: { title: page.title, description: page.description, url: localePath(locale, path) },
    twitter: { title: page.title, description: page.description },
  };
}

export default async function JeuPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const game = getGame(slug);
  const page = getGamePage(slug, locale);
  if (!game || game.status !== 'live' || !page) notFound();
  const s = STR[locale];
  const t = gameTexts(game, locale);
  const p = (path: string) => localePath(locale, path);
  const path = `/jeux/${slug}`;
  const style = { '--jx-tint': game.tint, '--jx-deep': game.deep } as React.CSSProperties;
  const others = LIVE_GAMES.filter((g) => g.slug !== slug).slice(0, 5);

  const breadcrumb = breadcrumbJsonLd(
    [
      { name: s.games, path: '/jeux' },
      { name: t.name, path },
    ],
    locale,
  );
  const app = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t.name,
    url: `${base}${p(path)}`,
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any',
    inLanguage: langTag(locale),
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    description: page.description,
  };

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16" style={style}>
        <nav aria-label={s.breadcrumbAria} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">
            {s.home}
          </Link>
          <span aria-hidden="true">›</span>
          <Link href={p('/jeux')} className="hover:text-brand">
            {s.games}
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{t.name}</span>
        </nav>

        <span className="kicker-small">{CATEGORY_LABELS[locale][game.category]}</span>
        <div className="jx-hero">
          <span className="jx-card-emoji" aria-hidden="true">
            {game.emoji}
          </span>
          <div>
            <h1 className="text-3xl sm:text-4xl text-balance" style={{ margin: 0 }}>
              {t.name}
            </h1>
            <p className="jx-lead" style={{ margin: '6px 0 0', fontSize: 16 }}>
              {t.tagline}
            </p>
          </div>
        </div>
        <div className="jx-meta" style={{ marginBottom: 6 }}>
          <span className="jx-pill">⏱ {DURATION_LABELS[locale][game.duration]}</span>
          {game.levels.map((l) => (
            <span key={l} className="jx-pill jx-pill-level">
              {LEVEL_LABELS[locale][l]}
            </span>
          ))}
          <span className="jx-pill">{game.sharesBankWith ? s.sameBank : s.cards(game.bankSize)}</span>
        </div>

        <GameLauncher slug={slug} />

        <article className="prose-mll">
          {page.intro.map((para) => (
            <p key={para.slice(0, 40)}>
              <Inline text={para} locale={locale} />
            </p>
          ))}
        </article>

        <section className="mt-10" aria-labelledby="jx-faq">
          <h2 id="jx-faq" className="text-2xl mb-2">
            {s.faq}
          </h2>
          <SeoFaq items={page.faq} />
        </section>

        <section className="jx-others" aria-labelledby="jx-others">
          <h2 id="jx-others">{s.others}</h2>
          <div className="jx-grid">
            {others.map((g) => {
              const gt = gameTexts(g, locale);
              const st = { '--jx-tint': g.tint, '--jx-deep': g.deep } as React.CSSProperties;
              return (
                <Link key={g.slug} href={p(`/jeux/${g.slug}`)} className="jx-card" style={st}>
                  <div className="jx-card-head">
                    <span className="jx-card-emoji" aria-hidden="true">
                      {g.emoji}
                    </span>
                    <div>
                      <h3 className="jx-card-name">{gt.name}</h3>
                      <div className="jx-card-cat">{CATEGORY_LABELS[locale][g.category]}</div>
                    </div>
                  </div>
                  <p className="jx-card-tag">{gt.tagline}</p>
                </Link>
              );
            })}
          </div>
          <p style={{ marginTop: 14 }}>
            <Link href={p('/jeux')} className="hover:text-brand underline underline-offset-4">
              {s.all}
            </Link>
          </p>
        </section>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.cta}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={app} />
    </div>
  );
}
