import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../../components/JsonLd';
import { SiteHeader } from '../../../../components/site/SiteHeader';
import { SiteFooter } from '../../../../components/site/SiteFooter';
import { SeoFaq } from '../../../../components/seo/SeoSection';
import { Blocks } from '../../../../components/blog/Blocks';
import { blogPosts, getBlogPost } from '../../../../content/blog';
import { getDimensionPage } from '../../../../content/dimensions';
import { getDimensionMeta } from '../../programme/data/dimensions';
import '../../../../components/site/site.css';

const base = 'https://www.mylovelab.fr';

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getBlogPost(slug);
  if (!p) return {};
  return {
    title: p.metaTitle,
    description: p.metaDescription,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      title: p.metaTitle,
      description: p.metaDescription,
      url: `/blog/${p.slug}`,
      type: 'article',
      publishedTime: p.published,
      modifiedTime: p.updated,
      authors: [`${base}/a-propos`],
    },
    twitter: { title: p.metaTitle, description: p.metaDescription },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getBlogPost(slug);
  if (!p) notFound();
  const dim = getDimensionPage(p.dimension);
  const meta = dim ? getDimensionMeta(dim.key) : undefined;
  const accent = meta?.deep ?? '#E63E5C';
  const tint = meta?.tint ?? '#FFF1F4';
  const related = p.related.map((s) => getBlogPost(s)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: p.h1,
    description: p.metaDescription,
    inLanguage: 'fr-FR',
    datePublished: p.published,
    dateModified: p.updated,
    author: { '@type': 'Person', name: 'Laurène', url: `${base}/a-propos` },
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base, logo: { '@type': 'ImageObject', url: `${base}/logo.png` } },
    mainEntityOfPage: `${base}/blog/${p.slug}`,
    citation: p.references.map((r) => ({ '@type': 'CreativeWork', name: r })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${base}/blog` },
      { '@type': 'ListItem', position: 3, name: p.h1, item: `${base}/blog/${p.slug}` },
    ],
  };

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span aria-hidden="true">›</span>
          <Link href="/blog" className="hover:text-brand">Blog</Link>
          {dim ? (
            <>
              <span aria-hidden="true">›</span>
              <Link href={`/dimensions/${dim.slug}`} className="hover:text-brand">{dim.shortName}</Link>
            </>
          ) : null}
        </nav>

        <header className="mb-8">
          {dim ? (
            <Link href={`/dimensions/${dim.slug}`} className="kicker-small" style={{ color: accent }}>
              {dim.name}
            </Link>
          ) : null}
          <h1 className="text-[28px] sm:text-[38px] leading-[1.12] mt-3 text-balance">{p.h1}</h1>
          <p className="dim-lead">{p.lead}</p>
          <p className="dim-updated">
            Par <Link href="/a-propos" className="underline underline-offset-2">Laurène</Link> · publié le {formatDate(p.published)}
            {p.updated !== p.published ? ` · mis à jour le ${formatDate(p.updated)}` : ''} · {p.readingMinutes} min de lecture
          </p>
        </header>

        <article className="prose-mll">
          <Blocks blocks={p.blocks} accent={accent} />

          <h2>Questions fréquentes</h2>
          <SeoFaq items={p.faq} />

          {p.references.length > 0 ? (
            <>
              <h2>Références</h2>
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
            <span className="kicker-small" style={{ color: accent }}>Mesure ta dimension {dim.shortName}</span>
            <p className="dim-lead">Le test MyLoveLab mesure cette dimension avec les six autres, en 15 minutes, sans inscription.</p>
            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <Link href="/test" className="contact-btn-primary">
                Passer le test
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </Link>
              <Link href={`/dimensions/${dim.slug}`} className="contact-instagram">Comprendre la dimension {dim.shortName}</Link>
            </div>
          </section>
        ) : null}

        {related.length > 0 ? (
          <section className="mt-12">
            <p className="kicker-small">À lire ensuite</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/blog/${r.slug}`} className="dim-card">
                    <span className="dim-card-name">{r.h1}</span>
                    <span className="dim-card-lead">{r.metaDescription}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
      <SiteFooter />
      <JsonLd data={article} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
