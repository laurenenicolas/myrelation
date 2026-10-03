import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../../components/JsonLd';
import { SiteHeader } from '../../../../components/site/SiteHeader';
import { SiteFooter } from '../../../../components/site/SiteFooter';
import { SeoFaq } from '../../../../components/seo/SeoSection';
import { Blocks } from '../../../../components/blog/Blocks';
import { Inline } from '../../../../components/site/Inline';
import { breadcrumbJsonLd } from '../../../../components/seo/breadcrumb';
import { authorPages, getAuthorPage, PILLAR_LABELS_BY_LOCALE, PILLAR_DIMENSION_KEY } from '../../../../content/recherche';
import type { AuthorPage } from '../../../../content/recherche';
import { getDimensionPage } from '../../../../content/dimensions';
import { getBlogPost } from '../../../../content/blog';
import { getDimensionMeta } from '../../programme/data/dimensions';
import type { DimensionKey } from '../../programme/lib/types';
import { LOCALES, alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../../lib/i18n';
import '../../../../components/site/site.css';

const base = 'https://www.mylovelab.fr';

const STR = {
  fr: {
    home: 'Accueil',
    breadcrumbLabel: "Fil d'Ariane",
    research: 'La recherche',
    kickerPrefix: 'La recherche · ',
    by: 'Par ',
    updated: ' · mis à jour le ',
    minutes: ' min de lecture',
    usedAria: "Comment MyLoveLab s'en sert",
    usedTitle: 'Comment MyLoveLab s’en sert',
    dimsLead: 'Dimensions concernées :',
    testA: 'Concerne ',
    testLink: 'le test de couple en ligne',
    testB: ' dans son ensemble.',
    hWorks: 'À lire',
    inFrench: ' (en français : ',
    hFaq: 'Questions fréquentes',
    hRefs: 'Références',
    fullBiblio: 'Voir la bibliographie complète',
    ctaTest: 'Tester mon couple en ligne',
    ctaAll: 'Tous les auteurs',
    relatedAuthors: 'Auteurs liés',
    onBlog: 'À lire sur le blog',
    kinds: { livre: 'Livre', article: 'Article', chapitre: 'Chapitre', echelle: 'Échelle' } as Record<AuthorPage['works'][number]['kind'], string>,
  },
  en: {
    home: 'Home',
    breadcrumbLabel: 'Breadcrumb',
    research: 'The research',
    kickerPrefix: 'The research · ',
    by: 'By ',
    updated: ' · updated ',
    minutes: ' min read',
    usedAria: 'How MyLoveLab uses it',
    usedTitle: 'How MyLoveLab uses it',
    dimsLead: 'Dimensions concerned:',
    testA: 'Applies to ',
    testLink: 'the online couple test',
    testB: ' as a whole.',
    hWorks: 'Further reading',
    inFrench: ' (in French: ',
    hFaq: 'Frequently asked questions',
    hRefs: 'References',
    fullBiblio: 'See the full bibliography',
    ctaTest: 'Test my relationship online',
    ctaAll: 'All authors',
    relatedAuthors: 'Related authors',
    onBlog: 'Read more on the blog',
    kinds: { livre: 'Book', article: 'Article', chapitre: 'Chapter', echelle: 'Scale' } as Record<AuthorPage['works'][number]['kind'], string>,
  },
};

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => authorPages.map((a) => ({ locale, slug: a.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const a = getAuthorPage(slug, locale);
  if (!a) return {};
  const path = `/recherche/${a.slug}`;
  return {
    title: a.metaTitle,
    description: a.metaDescription,
    alternates: alternatesFor(locale, path),
    openGraph: {
      title: a.metaTitle,
      description: a.metaDescription,
      url: localePath(locale, path),
      type: 'article',
      publishedTime: a.published,
      modifiedTime: a.updated,
      authors: [`${base}${localePath(locale, '/a-propos')}`],
    },
    twitter: { title: a.metaTitle, description: a.metaDescription },
  };
}

export default async function AuthorPageRoute({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const a = getAuthorPage(slug, locale);
  if (!a) notFound();

  const dimKey = PILLAR_DIMENSION_KEY[a.pillar];
  const meta = dimKey ? getDimensionMeta(dimKey as DimensionKey, locale) : undefined;
  const deep = meta?.deep ?? '#E63E5C';
  const tint = meta?.tint ?? '#FFF1F4';
  const vars = { '--dim-deep': deep, '--dim-tint': tint } as React.CSSProperties;

  const dims = a.dimensions.map((d) => getDimensionPage(d, locale)).filter((d): d is NonNullable<typeof d> => Boolean(d));
  const related = a.related.map((r) => getAuthorPage(r, locale)).filter((x): x is AuthorPage => Boolean(x));
  const posts = a.posts.map((b) => getBlogPost(b, locale)).filter((b): b is NonNullable<typeof b> => Boolean(b));
  const isTool = a.slug === 'echelle-ecr-r';

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.h1,
    description: a.metaDescription,
    inLanguage: langTag(locale),
    datePublished: a.published,
    dateModified: a.updated,
    author: { '@type': 'Person', name: 'Laurène', url: `${base}${p('/a-propos')}` },
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base, logo: { '@type': 'ImageObject', url: `${base}/logo.png` } },
    mainEntityOfPage: `${base}${p(`/recherche/${a.slug}`)}`,
    about: isTool ? { '@type': 'CreativeWork', name: a.name } : { '@type': 'Person', name: a.name, description: a.role },
    citation: a.references.map((r) => ({ '@type': 'CreativeWork', name: r })),
  };
  const breadcrumb = breadcrumbJsonLd(
    [
      { name: s.research, path: '/recherche' },
      { name: a.name, path: `/recherche/${a.slug}` },
    ],
    locale,
  );

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16" style={vars}>
        <nav aria-label={s.breadcrumbLabel} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">{s.home}</Link>
          <span aria-hidden="true">›</span>
          <Link href={p('/recherche')} className="hover:text-brand">{s.research}</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{a.name}</span>
        </nav>

        <header className="dim-hero" style={{ background: tint }}>
          <span className="kicker-small" style={{ color: deep }}>{s.kickerPrefix}{PILLAR_LABELS_BY_LOCALE[locale][a.pillar]}</span>
          <h1 className="text-[28px] sm:text-[38px] leading-[1.12] mt-3 text-balance">{a.h1}</h1>
          <p className="rech-role mt-2">{a.role}{a.years ? ` · ${a.years}` : ''}</p>
          <p className="dim-lead">{a.lead}</p>
          <div className="rech-chips mt-4">
            {a.keyIdeas.map((k) => (
              <span key={k} className="rech-chip rech-chip-solid">{k}</span>
            ))}
          </div>
          <p className="dim-updated">
            {s.by}<Link href={p('/a-propos')} className="underline underline-offset-2">Laurène</Link>{s.updated}{formatDate(a.updated, locale)} · {a.readingMinutes}{s.minutes}
          </p>
        </header>

        <aside className="rech-used" aria-label={s.usedAria}>
          <span className="kicker-small" style={{ color: deep }}>{s.usedTitle}</span>
          <p><Inline text={a.usedFor} locale={locale} /></p>
          {dims.length > 0 ? (
            <p className="rech-used-dims">
              {s.dimsLead}{' '}
              {dims.map((d, i) => (
                <span key={d.slug}>
                  {i > 0 ? ', ' : ''}
                  <Link href={p(`/dimensions/${d.slug}`)}>{d.name}</Link>
                </span>
              ))}
              .
            </p>
          ) : (
            <p className="rech-used-dims">
              {s.testA}<Link href={p('/test')}>{s.testLink}</Link>{s.testB}
            </p>
          )}
        </aside>

        <article className="prose-mll">
          <Blocks blocks={a.blocks} accent={deep} locale={locale} />

          {a.works.length > 0 ? (
            <>
              <h2>{s.hWorks}</h2>
              <ul className="rech-works">
                {a.works.map((w) => (
                  <li key={`${w.title}-${w.year}`}>
                    <span className="rech-work-title">{w.title}</span>
                    {w.fr ? <span className="rech-work-fr">{s.inFrench}{w.fr})</span> : null}
                    <span className="rech-work-meta"> · {s.kinds[w.kind]}, {w.year}</span>
                    {w.note ? <span className="rech-work-note"><Inline text={w.note} locale={locale} /></span> : null}
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <h2>{s.hFaq}</h2>
          <SeoFaq items={a.faq} />

          {a.references.length > 0 ? (
            <>
              <h2>{s.hRefs}</h2>
              <ol className="references">
                {a.references.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ol>
              <p className="text-[14px]">
                <Link href={p('/recherche#biblio')}>{s.fullBiblio}</Link>
              </p>
            </>
          ) : null}
        </article>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.ctaTest}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href={p('/recherche')} className="contact-instagram">{s.ctaAll}</Link>
        </div>

        {related.length > 0 ? (
          <section className="mt-14">
            <p className="kicker-small">{s.relatedAuthors}</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={p(`/recherche/${r.slug}`)} className="dim-card">
                    <span className="dim-card-name">{r.name}</span>
                    <span className="dim-card-lead">{r.role}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {posts.length > 0 ? (
          <section className="mt-12">
            <p className="kicker-small">{s.onBlog}</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-3">
              {posts.map((b) => (
                <li key={b.slug}>
                  <Link href={p(`/blog/${b.slug}`)} className="dim-card">
                    <span className="dim-card-name">{b.h1}</span>
                    <span className="dim-card-lead">{b.metaDescription}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}

function formatDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
