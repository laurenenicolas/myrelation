import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../../components/JsonLd';
import { SiteHeader } from '../../../../components/site/SiteHeader';
import { SiteFooter } from '../../../../components/site/SiteFooter';
import { SeoFaq } from '../../../../components/seo/SeoSection';
import { Blocks } from '../../../../components/blog/Blocks';
import { Inline } from '../../../../components/site/Inline';
import { authorPages, getAuthorPage, PILLAR_LABELS, PILLAR_DIMENSION_KEY } from '../../../../content/recherche';
import type { AuthorPage } from '../../../../content/recherche';
import { getDimensionPage } from '../../../../content/dimensions';
import { getBlogPost } from '../../../../content/blog';
import { getDimensionMeta } from '../../programme/data/dimensions';
import type { DimensionKey } from '../../programme/lib/types';
import '../../../../components/site/site.css';

const base = 'https://www.mylovelab.fr';

export function generateStaticParams() {
  return authorPages.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getAuthorPage(slug);
  if (!a) return {};
  return {
    title: a.metaTitle,
    description: a.metaDescription,
    alternates: { canonical: `/recherche/${a.slug}` },
    openGraph: {
      title: a.metaTitle,
      description: a.metaDescription,
      url: `/recherche/${a.slug}`,
      type: 'article',
      publishedTime: a.published,
      modifiedTime: a.updated,
      authors: [`${base}/a-propos`],
    },
    twitter: { title: a.metaTitle, description: a.metaDescription },
  };
}

const WORK_KIND: Record<AuthorPage['works'][number]['kind'], string> = {
  livre: 'Livre',
  article: 'Article',
  chapitre: 'Chapitre',
  echelle: 'Échelle',
};

export default async function AuthorPageRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getAuthorPage(slug);
  if (!a) notFound();

  const dimKey = PILLAR_DIMENSION_KEY[a.pillar];
  const meta = dimKey ? getDimensionMeta(dimKey as DimensionKey) : undefined;
  const deep = meta?.deep ?? '#E63E5C';
  const tint = meta?.tint ?? '#FFF1F4';
  const vars = { '--dim-deep': deep, '--dim-tint': tint } as React.CSSProperties;

  const dims = a.dimensions.map((s) => getDimensionPage(s)).filter((d): d is NonNullable<typeof d> => Boolean(d));
  const related = a.related.map((s) => getAuthorPage(s)).filter((x): x is AuthorPage => Boolean(x));
  const posts = a.posts.map((s) => getBlogPost(s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const isTool = a.slug === 'echelle-ecr-r';

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.h1,
    description: a.metaDescription,
    inLanguage: 'fr-FR',
    datePublished: a.published,
    dateModified: a.updated,
    author: { '@type': 'Person', name: 'Laurène', url: `${base}/a-propos` },
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base, logo: { '@type': 'ImageObject', url: `${base}/logo.png` } },
    mainEntityOfPage: `${base}/recherche/${a.slug}`,
    about: isTool ? { '@type': 'CreativeWork', name: a.name } : { '@type': 'Person', name: a.name, description: a.role },
    citation: a.references.map((r) => ({ '@type': 'CreativeWork', name: r })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: 'La recherche', item: `${base}/recherche` },
      { '@type': 'ListItem', position: 3, name: a.name, item: `${base}/recherche/${a.slug}` },
    ],
  };

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16" style={vars}>
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span aria-hidden="true">›</span>
          <Link href="/recherche" className="hover:text-brand">La recherche</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{a.name}</span>
        </nav>

        <header className="dim-hero" style={{ background: tint }}>
          <span className="kicker-small" style={{ color: deep }}>La recherche · {PILLAR_LABELS[a.pillar]}</span>
          <h1 className="text-[28px] sm:text-[38px] leading-[1.12] mt-3 text-balance">{a.h1}</h1>
          <p className="rech-role mt-2">{a.role}{a.years ? ` · ${a.years}` : ''}</p>
          <p className="dim-lead">{a.lead}</p>
          <div className="rech-chips mt-4">
            {a.keyIdeas.map((k) => (
              <span key={k} className="rech-chip rech-chip-solid">{k}</span>
            ))}
          </div>
          <p className="dim-updated">
            Par <Link href="/a-propos" className="underline underline-offset-2">Laurène</Link> · mis à jour le {formatDate(a.updated)} · {a.readingMinutes} min de lecture
          </p>
        </header>

        <aside className="rech-used" aria-label="Comment MyLoveLab s'en sert">
          <span className="kicker-small" style={{ color: deep }}>Comment MyLoveLab s’en sert</span>
          <p><Inline text={a.usedFor} /></p>
          {dims.length > 0 ? (
            <p className="rech-used-dims">
              Dimensions concernées :{' '}
              {dims.map((d, i) => (
                <span key={d.slug}>
                  {i > 0 ? ', ' : ''}
                  <Link href={`/dimensions/${d.slug}`}>{d.name}</Link>
                </span>
              ))}
              .
            </p>
          ) : (
            <p className="rech-used-dims">
              Concerne <Link href="/test">le test</Link> dans son ensemble.
            </p>
          )}
        </aside>

        <article className="prose-mll">
          <Blocks blocks={a.blocks} accent={deep} />

          {a.works.length > 0 ? (
            <>
              <h2>À lire</h2>
              <ul className="rech-works">
                {a.works.map((w) => (
                  <li key={`${w.title}-${w.year}`}>
                    <span className="rech-work-title">{w.title}</span>
                    {w.fr ? <span className="rech-work-fr"> (en français : {w.fr})</span> : null}
                    <span className="rech-work-meta"> · {WORK_KIND[w.kind]}, {w.year}</span>
                    {w.note ? <span className="rech-work-note"><Inline text={w.note} /></span> : null}
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <h2>Questions fréquentes</h2>
          <SeoFaq items={a.faq} />

          {a.references.length > 0 ? (
            <>
              <h2>Références</h2>
              <ol className="references">
                {a.references.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ol>
              <p className="text-[14px]">
                <Link href="/recherche#biblio">Voir la bibliographie complète</Link>
              </p>
            </>
          ) : null}
        </article>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href="/test" className="contact-btn-primary">
            Tester mon couple
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href="/recherche" className="contact-instagram">Tous les auteurs</Link>
        </div>

        {related.length > 0 ? (
          <section className="mt-14">
            <p className="kicker-small">Auteurs liés</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/recherche/${r.slug}`} className="dim-card">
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
            <p className="kicker-small">À lire sur le blog</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-3">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="dim-card">
                    <span className="dim-card-name">{p.h1}</span>
                    <span className="dim-card-lead">{p.metaDescription}</span>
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
