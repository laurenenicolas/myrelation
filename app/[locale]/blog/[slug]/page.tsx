import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../../components/JsonLd';
import { SiteHeader } from '../../../../components/site/SiteHeader';
import { SiteFooter } from '../../../../components/site/SiteFooter';
import { SeoFaq } from '../../../../components/seo/SeoSection';
import { Blocks } from '../../../../components/blog/Blocks';
import { breadcrumbJsonLd } from '../../../../components/seo/breadcrumb';
import { blogPosts, getBlogPost } from '../../../../content/blog';
import { getDimensionPage } from '../../../../content/dimensions';
import { getDimensionMeta } from '../../programme/data/dimensions';
import { LOCALES, alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../../lib/i18n';
import '../../../../components/site/site.css';

const base = 'https://www.mylovelab.fr';

const STR = {
  fr: {
    home: 'Accueil',
    breadcrumbLabel: "Fil d'Ariane",
    blog: 'Blog',
    by: 'Par ',
    published: ' · publié le ',
    updated: ' · mis à jour le ',
    readingTime: ' min de lecture',
    hFaq: 'Questions fréquentes',
    hRefs: 'Références',
    measure: (n: string) => `Mesure ta dimension ${n}`,
    measureText: 'Le test MyLoveLab mesure cette dimension avec les six autres, en 15 minutes, sans inscription.',
    ctaTest: 'Passer le test de couple en ligne',
    understand: (n: string) => `Comprendre la dimension ${n}`,
    readNext: 'À lire ensuite',
  },
  en: {
    home: 'Home',
    breadcrumbLabel: 'Breadcrumb',
    blog: 'Blog',
    by: 'By ',
    published: ' · published ',
    updated: ' · updated ',
    readingTime: ' min read',
    hFaq: 'Frequently asked questions',
    hRefs: 'References',
    measure: (n: string) => `Measure your ${n} dimension`,
    measureText: 'The MyLoveLab test measures this dimension along with the other six, in 15 minutes, with no sign-up.',
    ctaTest: 'Take the online couple test',
    understand: (n: string) => `Understand the ${n} dimension`,
    readNext: 'Read next',
  },
};

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => blogPosts.map((post) => ({ locale, slug: post.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const post = getBlogPost(slug, locale);
  if (!post) return {};
  const path = `/blog/${post.slug}`;
  return {
    title: post.metaTitle,
    description: post.metaDescription,
    alternates: alternatesFor(locale, path),
    openGraph: {
      title: post.metaTitle,
      description: post.metaDescription,
      url: localePath(locale, path),
      type: 'article',
      publishedTime: post.published,
      modifiedTime: post.updated,
      authors: [`${base}${localePath(locale, '/a-propos')}`],
    },
    twitter: { title: post.metaTitle, description: post.metaDescription },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const p = getBlogPost(slug, locale);
  if (!p) notFound();
  const path = (x: string) => localePath(locale, x);
  const dim = getDimensionPage(p.dimension, locale);
  const meta = dim ? getDimensionMeta(dim.key, locale) : undefined;
  const accent = meta?.deep ?? '#E63E5C';
  const tint = meta?.tint ?? '#FFF1F4';
  const related = p.related.map((r) => getBlogPost(r, locale)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: p.h1,
    description: p.metaDescription,
    inLanguage: langTag(locale),
    datePublished: p.published,
    dateModified: p.updated,
    author: { '@type': 'Person', name: 'Laurène', url: `${base}${path('/a-propos')}` },
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base, logo: { '@type': 'ImageObject', url: `${base}/logo.png` } },
    mainEntityOfPage: `${base}${path(`/blog/${p.slug}`)}`,
    citation: p.references.map((r) => ({ '@type': 'CreativeWork', name: r })),
  };
  const breadcrumb = breadcrumbJsonLd(
    [
      { name: s.blog, path: '/blog' },
      { name: p.h1, path: `/blog/${p.slug}` },
    ],
    locale,
  );

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label={s.breadcrumbLabel} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={path('/')} className="hover:text-brand">{s.home}</Link>
          <span aria-hidden="true">›</span>
          <Link href={path('/blog')} className="hover:text-brand">{s.blog}</Link>
          {dim ? (
            <>
              <span aria-hidden="true">›</span>
              <Link href={path(`/dimensions/${dim.slug}`)} className="hover:text-brand">{dim.shortName}</Link>
            </>
          ) : null}
        </nav>

        <header className="mb-8">
          {dim ? (
            <Link href={path(`/dimensions/${dim.slug}`)} className="kicker-small" style={{ color: accent }}>
              {dim.name}
            </Link>
          ) : null}
          <h1 className="text-[28px] sm:text-[38px] leading-[1.12] mt-3 text-balance">{p.h1}</h1>
          <p className="dim-lead">{p.lead}</p>
          <p className="dim-updated">
            {s.by}<Link href={path('/a-propos')} className="underline underline-offset-2">Laurène</Link>{s.published}{formatDate(p.published, locale)}
            {p.updated !== p.published ? `${s.updated}${formatDate(p.updated, locale)}` : ''} · {p.readingMinutes}{s.readingTime}
          </p>
        </header>

        <article className="prose-mll">
          <Blocks blocks={p.blocks} accent={accent} locale={locale} />

          <h2>{s.hFaq}</h2>
          <SeoFaq items={p.faq} />

          {p.references.length > 0 ? (
            <>
              <h2>{s.hRefs}</h2>
              <ol className="references">
                {p.references.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ol>
            </>
          ) : null}
        </article>

        {dim ? (
          <section className="mt-12 dim-hero" style={{ background: tint }}>
            <span className="kicker-small" style={{ color: accent }}>{s.measure(dim.shortName)}</span>
            <p className="dim-lead">{s.measureText}</p>
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <Link href={path('/test')} className="contact-btn-primary">
                {s.ctaTest}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </Link>
              <Link href={path(`/dimensions/${dim.slug}`)} className="contact-instagram">{s.understand(dim.shortName)}</Link>
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="mt-12">
            <p className="kicker-small">{s.readNext}</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={path(`/blog/${r.slug}`)} className="dim-card">
                    <span className="dim-card-name">{r.h1}</span>
                    <span className="dim-card-lead">{r.metaDescription}</span>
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
