import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import {
  getAuthorPages,
  authorsForPillar,
  fullBibliography,
  PILLAR_ORDER,
  PILLAR_LABELS_BY_LOCALE,
  PILLAR_DIMENSION_KEY,
} from '../../../content/recherche';
import { getDimensionMeta } from '../programme/data/dimensions';
import type { DimensionKey } from '../programme/lib/types';
import { alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

const PATH = '/recherche';
const base = 'https://www.mylovelab.fr';

const META = {
  fr: {
    title: 'La recherche derrière MyLoveLab : auteurs et études',
    description:
      'Gottman, Bowlby, Sue Johnson, Chapman, Perel, Bodenmann… Les chercheurs et les études sur lesquels reposent le test et le programme, leurs limites, et la bibliographie complète.',
  },
  en: {
    title: 'Research behind MyLoveLab: authors and studies',
    description:
      'Gottman, Bowlby, Sue Johnson, Chapman, Perel, Bodenmann… The research behind the test and program, its limits, and the full bibliography.',
  },
};

const STR = {
  fr: {
    home: 'Accueil',
    breadcrumbLabel: "Fil d'Ariane",
    crumb: 'La recherche',
    kicker: 'La recherche',
    h1: 'La recherche derrière MyLoveLab : les auteurs et les études',
    leadA: 'Le test et le programme ne sortent pas de nulle part : ils s’appuyent sur des décennies de psychologie du couple. Voici les chercheurs, les cliniciens et les études dont on s’inspire, ',
    leadB: 'ce qu’ils ont montré, leurs limites',
    leadC: ', et comment on s’en sert concrètement. Une page par auteur, une bibliographie complète en bas de page.',
    overviewA: 'Pour la vue d’ensemble en une page, lis ',
    overviewLink: 'la méthode',
    overviewB: '.',
    minutes: ' min de lecture',
    hBiblio: 'Bibliographie complète',
    biblioText: 'Toutes les références citées sur les pages auteur, classées par ordre alphabétique. Les traductions françaises sont indiquées quand elles existent.',
    ctaTest: 'Tester mon couple en ligne',
    ctaMethod: 'Lire la méthode',
  },
  en: {
    home: 'Home',
    breadcrumbLabel: 'Breadcrumb',
    crumb: 'The research',
    kicker: 'The research',
    h1: 'The research behind MyLoveLab: the authors and the studies',
    leadA: 'The test and the program don’t come out of nowhere: they draw on decades of couple psychology. Here are the researchers, clinicians and studies we take our inspiration from, ',
    leadB: 'what they showed, their limits',
    leadC: ', and how we actually use them. One page per author, and a full bibliography at the bottom of the page.',
    overviewA: 'For the one-page overview, read ',
    overviewLink: 'the method',
    overviewB: '.',
    minutes: ' min read',
    hBiblio: 'Full bibliography',
    biblioText: 'Every reference cited on the author pages, in alphabetical order. French translations are noted where they exist.',
    ctaTest: 'Test my relationship online',
    ctaMethod: 'Read the method',
  },
};

/** Couleurs d'un pilier : celles de la dimension correspondante, sinon la marque. */
function pillarColors(pillar: keyof typeof PILLAR_DIMENSION_KEY): { deep: string; tint: string } {
  const key = PILLAR_DIMENSION_KEY[pillar];
  const meta = key ? getDimensionMeta(key as DimensionKey) : undefined;
  return { deep: meta?.deep ?? '#E63E5C', tint: meta?.tint ?? '#FFF1F4' };
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const m = pick(META, locale);
  return {
    title: { absolute: `${m.title} · MyLoveLab` },
    description: m.description,
    alternates: alternatesFor(locale, PATH),
    openGraph: { title: m.title, description: m.description, url: localePath(locale, PATH) },
    twitter: { title: m.title, description: m.description },
  };
}

export default async function RecherchePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const m = pick(META, locale);
  const p = (path: string) => localePath(locale, path);
  const labels = PILLAR_LABELS_BY_LOCALE[locale];
  const authorPages = getAuthorPages(locale);
  const bibliography = fullBibliography(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: m.title,
    url: `${base}${p(PATH)}`,
    inLanguage: langTag(locale),
    description: m.description,
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base },
    hasPart: {
      '@type': 'ItemList',
      itemListElement: authorPages.map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: a.name,
        url: `${base}${p(`/recherche/${a.slug}`)}`,
      })),
    },
    citation: bibliography.map((r) => ({ '@type': 'CreativeWork', name: r })),
  };
  const breadcrumb = breadcrumbJsonLd([{ name: s.crumb, path: PATH }], locale);

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label={s.breadcrumbLabel} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">{s.home}</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{s.crumb}</span>
        </nav>

        <span className="kicker-small">{s.kicker}</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-4 text-balance">{s.h1}</h1>
        <p className="dim-lead mb-4">
          {s.leadA}<strong>{s.leadB}</strong>{s.leadC}
        </p>
        <p className="text-[14px] text-ink-soft mb-2">
          {s.overviewA}<Link href={p('/methode')} className="text-brand underline underline-offset-2">{s.overviewLink}</Link>{s.overviewB}
        </p>

        {PILLAR_ORDER.map((pillar) => {
          const authors = authorsForPillar(pillar, locale);
          if (authors.length === 0) return null;
          const c = pillarColors(pillar);
          const vars = { '--dim-deep': c.deep, '--dim-tint': c.tint } as React.CSSProperties;
          return (
            <section key={pillar} className="rech-pillar" style={vars} aria-labelledby={`pilier-${pillar}`}>
              <h2 id={`pilier-${pillar}`} className="rech-pillar-title">
                <span className="rech-dot" aria-hidden="true" />
                {labels[pillar]}
              </h2>
              <ul className="rech-grid">
                {authors.map((a) => (
                  <li key={a.slug}>
                    <Link href={p(`/recherche/${a.slug}`)} className="dim-card">
                      <span className="dim-card-name">{a.name}</span>
                      <span className="rech-role">{a.role}</span>
                      <span className="rech-chips">
                        {a.keyIdeas.slice(0, 3).map((k) => (
                          <span key={k} className="rech-chip">{k}</span>
                        ))}
                      </span>
                      <span className="dim-updated">{a.readingMinutes}{s.minutes}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className="mt-14" aria-labelledby="biblio">
          <h2 id="biblio" className="text-2xl mb-3">{s.hBiblio}</h2>
          <p className="text-[15px] text-ink-soft mb-5">
            {s.biblioText}
          </p>
          <ol className="references rech-biblio">
            {bibliography.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>
        </section>

        <div className="mt-12 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.ctaTest}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href={p('/methode')} className="contact-instagram">{s.ctaMethod}</Link>
        </div>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
