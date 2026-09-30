import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../../components/JsonLd';
import { SiteHeader } from '../../../../components/site/SiteHeader';
import { SiteFooter } from '../../../../components/site/SiteFooter';
import { SeoFaq } from '../../../../components/seo/SeoSection';
import { Inline } from '../../../../components/site/Inline';
import { dimensionPages, getDimensionPage, type DimensionPage } from '../../../../content/dimensions';
import { postsForDimension } from '../../../../content/blog';
import { podcastsForDimension } from '../../../../content/podcasts';
import { authorsForDimension } from '../../../../content/recherche';
import { getDimensionMeta } from '../../programme/data/dimensions';
import '../../../../components/site/site.css';

const base = 'https://www.mylovelab.fr';

export function generateStaticParams() {
  return dimensionPages.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = getDimensionPage(slug);
  if (!d) return {};
  return {
    title: d.metaTitle,
    description: d.metaDescription,
    alternates: { canonical: `/dimensions/${d.slug}` },
    openGraph: { title: d.metaTitle, description: d.metaDescription, url: `/dimensions/${d.slug}`, type: 'article' },
    twitter: { title: d.metaTitle, description: d.metaDescription },
  };
}

export default async function DimensionPageRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = getDimensionPage(slug);
  if (!d) notFound();
  const meta = getDimensionMeta(d.key);
  const deep = meta?.deep ?? '#E63E5C';
  const tint = meta?.tint ?? '#FFF1F4';
  const related = d.related.map((s) => getDimensionPage(s)).filter((x): x is DimensionPage => Boolean(x));
  const dimVars = { '--dim-deep': deep, '--dim-tint': tint } as React.CSSProperties;
  const posts = postsForDimension(d.slug);
  const pods = podcastsForDimension(d.slug);
  const authors = authorsForDimension(d.slug);

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: d.h1,
    description: d.metaDescription,
    inLanguage: 'fr-FR',
    dateModified: d.updated,
    datePublished: d.updated,
    author: { '@type': 'Person', name: 'Laurène', url: `${base}/a-propos` },
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base, logo: { '@type': 'ImageObject', url: `${base}/logo.png` } },
    mainEntityOfPage: `${base}/dimensions/${d.slug}`,
    citation: d.references.map((r) => ({ '@type': 'CreativeWork', name: r })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: 'Les 7 dimensions', item: `${base}/dimensions` },
      { '@type': 'ListItem', position: 3, name: d.name, item: `${base}/dimensions/${d.slug}` },
    ],
  };

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span aria-hidden="true">›</span>
          <Link href="/dimensions" className="hover:text-brand">Les 7 dimensions</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{d.name}</span>
        </nav>

        <header className="dim-hero" style={{ background: tint }}>
          <span className="kicker-small" style={{ color: deep }}>Dimension · {d.name}</span>
          <h1 className="text-[28px] sm:text-[38px] leading-[1.12] mt-3 text-balance">{d.h1}</h1>
          <p className="dim-lead">{d.lead}</p>
          <p className="dim-updated">Par Laurène · mis à jour le {formatDate(d.updated)}</p>
        </header>

        <article className="prose-mll">
          <h2>Ce que recouvre cette dimension</h2>
          {d.intro.map((p, i) => (
            <p key={i}><Inline text={p} /></p>
          ))}

          <h2>Les signes que ça coince</h2>
          <ul className="dim-signs" style={dimVars}>
            {d.signs.map((s, i) => (
              <li key={i}><Inline text={s} /></li>
            ))}
          </ul>

          <h2>Ce que dit la recherche</h2>
          {d.research.map((p, i) => (
            <p key={i}><Inline text={p} /></p>
          ))}

          {authors.length > 0 ? (
            <p className="rech-inline">
              <strong>Les auteurs derrière cette dimension :</strong>{' '}
              {authors.map((a, i) => (
                <span key={a.slug}>
                  {i > 0 ? ', ' : ''}
                  <Link href={`/recherche/${a.slug}`}>{a.name}</Link>
                </span>
              ))}
              . Chaque page explique le parcours, les concepts, les études et leurs limites.
            </p>
          ) : null}

          <h2>Comment MyLoveLab la mesure</h2>
          {d.measure.map((p, i) => (
            <p key={i}><Inline text={p} /></p>
          ))}
          <p>
            <Link href="/test">Mesurer ta dimension {d.shortName} en 15 minutes</Link>
          </p>

          <h2>Comment le programme la travaille</h2>
          <p><Inline text={d.programme.intro} /></p>
          <ol className="dim-levels" style={dimVars}>
            {d.programme.levels.map((l) => (
              <li key={l.n}>
                <span className="dim-level-n">{l.n}</span>
                <span><strong>{l.title}</strong>, {l.line}</span>
              </li>
            ))}
          </ol>

          <aside className="dim-exercise" style={{ borderColor: deep }}>
            <span className="kicker-small" style={{ color: deep }}>Exercice à faire ce soir · niveau {d.programme.exercise.level}</span>
            <h3>{d.programme.exercise.title}</h3>
            <p><Inline text={d.programme.exercise.text} /></p>
            <ol>
              {d.programme.exercise.steps.map((s, i) => (
                <li key={i}><Inline text={s} /></li>
              ))}
            </ol>
            {d.programme.exercise.note ? (
              <p className="dim-exercise-note"><Inline text={d.programme.exercise.note} /></p>
            ) : null}
          </aside>

          <h2>Questions fréquentes</h2>
          <SeoFaq items={d.faq} />

          <h2>Pour aller plus loin</h2>
          <p>
            Le test mesure cette dimension avec les six autres. Passe-le pour connaître ton score, ton niveau (fragile, à renforcer, solide ou excellent) et par quelle dimension commencer dans le programme.
          </p>
          {posts.length > 0 ? (
            <ul className="blog-list">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`}>{p.h1}</Link>
                </li>
              ))}
            </ul>
          ) : null}
          {pods.length > 0 ? (
            <>
              <h3>Des podcasts sur ce sujet</h3>
              <p>
                Pour prolonger en écoutant : des émissions animées par des thérapeutes et des psychologues, choisies pour cette dimension. Les lecteurs officiels sont sur <Link href={`/podcasts#dim-${d.slug}`}>notre page podcasts</Link>.
              </p>
              <ul className="blog-list">
                {pods.slice(0, 4).map((p) => (
                  <li key={p.slug}>
                    <Link href={`/podcasts#${p.slug}`}>{p.name}</Link>, {p.host} ({p.who})
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </article>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href="/test" className="contact-btn-primary">
            Passer le test
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href="/programme" className="contact-instagram">Découvrir le programme</Link>
        </div>

        {related.length > 0 ? (
          <section className="mt-14">
            <p className="kicker-small">Autres dimensions</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-3">
              {related.map((r) => {
                const rm = getDimensionMeta(r.key);
                return (
                  <li key={r.slug}>
                    <Link href={`/dimensions/${r.slug}`} className="dim-card" style={{ background: rm?.tint ?? '#fff' }}>
                      <span className="dim-card-name" style={{ color: rm?.deep ?? '#2A2A2A' }}>{r.name}</span>
                      <span className="dim-card-lead">{r.lead}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href="/dimensions" className="dim-card">
                  <span className="dim-card-name">Les 7 dimensions</span>
                  <span className="dim-card-lead">Vue d’ensemble de ce que le test mesure et de ce que le programme travaille.</span>
                </Link>
              </li>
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
  const d = new Date(iso);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
