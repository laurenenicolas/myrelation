import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '../../../../components/JsonLd';
import { SiteHeader } from '../../../../components/site/SiteHeader';
import { SiteFooter } from '../../../../components/site/SiteFooter';
import { SeoFaq } from '../../../../components/seo/SeoSection';
import { Inline } from '../../../../components/site/Inline';
import { breadcrumbJsonLd } from '../../../../components/seo/breadcrumb';
import { dimensionPages, getDimensionPage, type DimensionPage } from '../../../../content/dimensions';
import { postsForDimension } from '../../../../content/blog';
import { podcastsForDimension } from '../../../../content/podcasts';
import { authorsForDimension } from '../../../../content/recherche';
import { getDimensionMeta } from '../../programme/data/dimensions';
import { LOCALES, alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../../lib/i18n';
import '../../../../components/site/site.css';

const base = 'https://www.mylovelab.fr';

const STR = {
  fr: {
    home: 'Accueil',
    breadcrumbLabel: "Fil d'Ariane",
    hub: 'Les 7 dimensions',
    kickerPrefix: 'Dimension · ',
    by: 'Par Laurène · mis à jour le ',
    hCovers: 'Ce que recouvre cette dimension',
    hSigns: 'Les signes que ça coince',
    hResearch: 'Ce que dit la recherche',
    authorsLead: 'Les auteurs derrière cette dimension :',
    authorsTail: '. Chaque page explique le parcours, les concepts, les études et leurs limites.',
    hMeasure: 'Comment MyLoveLab la mesure',
    measureLink: (n: string) => `Mesurer ta dimension ${n} en 15 minutes`,
    hProgramme: 'Comment le programme la travaille',
    exercise: (n: number) => `Exercice à faire ce soir · niveau ${n}`,
    hFaq: 'Questions fréquentes',
    hMore: 'Pour aller plus loin',
    moreText: 'Le test mesure cette dimension avec les six autres. Passe-le pour connaître ton score, ton niveau (fragile, à renforcer, solide ou excellent) et par quelle dimension commencer dans le programme.',
    hPods: 'Des podcasts sur ce sujet',
    podsA: 'Pour prolonger en écoutant : des émissions animées par des thérapeutes et des psychologues, choisies pour cette dimension. Les lecteurs officiels sont sur ',
    podsLink: 'notre page podcasts',
    podsB: '.',
    ctaTest: 'Passer le test de couple en ligne',
    ctaProgramme: 'Découvrir le programme',
    others: 'Autres dimensions',
    hubLead: 'Vue d’ensemble de ce que le test mesure et de ce que le programme travaille.',
  },
  en: {
    home: 'Home',
    breadcrumbLabel: 'Breadcrumb',
    hub: 'The 7 dimensions',
    kickerPrefix: 'Dimension · ',
    by: 'By Laurène · updated ',
    hCovers: 'What this dimension covers',
    hSigns: 'Signs that something is stuck',
    hResearch: 'What the research says',
    authorsLead: 'The authors behind this dimension:',
    authorsTail: '. Each page explains their background, their concepts, their studies and the limits of their work.',
    hMeasure: 'How MyLoveLab measures it',
    measureLink: (n: string) => `Measure your ${n} dimension in 15 minutes`,
    hProgramme: 'How the program works on it',
    exercise: (n: number) => `Exercise to try tonight · level ${n}`,
    hFaq: 'Frequently asked questions',
    hMore: 'Going further',
    moreText: 'The test measures this dimension along with the other six. Take it to get your score, your level (fragile, needs work, solid or excellent) and which dimension to start with in the program.',
    hPods: 'Podcasts on this topic',
    podsA: 'To keep going by listening: French-language shows hosted by therapists and psychologists, chosen for this dimension. The official players are on ',
    podsLink: 'our podcasts page',
    podsB: '.',
    ctaTest: 'Take the online couple test',
    ctaProgramme: 'Explore the program',
    others: 'Other dimensions',
    hubLead: 'An overview of what the test measures and what the program works on.',
  },
};

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => dimensionPages.map((d) => ({ locale, slug: d.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const d = getDimensionPage(slug, locale);
  if (!d) return {};
  const path = `/dimensions/${d.slug}`;
  return {
    title: d.metaTitle,
    description: d.metaDescription,
    alternates: alternatesFor(locale, path),
    openGraph: { title: d.metaTitle, description: d.metaDescription, url: localePath(locale, path), type: 'article' },
    twitter: { title: d.metaTitle, description: d.metaDescription },
  };
}

export default async function DimensionPageRoute({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const d = getDimensionPage(slug, locale);
  if (!d) notFound();
  const meta = getDimensionMeta(d.key, locale);
  const deep = meta?.deep ?? '#E63E5C';
  const tint = meta?.tint ?? '#FFF1F4';
  const related = d.related.map((r) => getDimensionPage(r, locale)).filter((x): x is DimensionPage => Boolean(x));
  const dimVars = { '--dim-deep': deep, '--dim-tint': tint } as React.CSSProperties;
  const posts = postsForDimension(d.slug, locale);
  const pods = podcastsForDimension(d.slug, locale);
  const authors = authorsForDimension(d.slug, locale);

  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: d.h1,
    description: d.metaDescription,
    inLanguage: langTag(locale),
    dateModified: d.updated,
    datePublished: d.updated,
    author: { '@type': 'Person', name: 'Laurène', url: `${base}${p('/a-propos')}` },
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base, logo: { '@type': 'ImageObject', url: `${base}/logo.png` } },
    mainEntityOfPage: `${base}${p(`/dimensions/${d.slug}`)}`,
    citation: d.references.map((r) => ({ '@type': 'CreativeWork', name: r })),
  };
  const breadcrumb = breadcrumbJsonLd(
    [
      { name: s.hub, path: '/dimensions' },
      { name: d.name, path: `/dimensions/${d.slug}` },
    ],
    locale,
  );

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label={s.breadcrumbLabel} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">{s.home}</Link>
          <span aria-hidden="true">›</span>
          <Link href={p('/dimensions')} className="hover:text-brand">{s.hub}</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{d.name}</span>
        </nav>

        <header className="dim-hero" style={{ background: tint }}>
          <span className="kicker-small" style={{ color: deep }}>{s.kickerPrefix}{d.name}</span>
          <h1 className="text-[28px] sm:text-[38px] leading-[1.12] mt-3 text-balance">{d.h1}</h1>
          <p className="dim-lead">{d.lead}</p>
          <p className="dim-updated">{s.by}{formatDate(d.updated, locale)}</p>
        </header>

        <article className="prose-mll">
          <h2>{s.hCovers}</h2>
          {d.intro.map((t, i) => (
            <p key={i}><Inline text={t} locale={locale} /></p>
          ))}

          <h2>{s.hSigns}</h2>
          <ul className="dim-signs" style={dimVars}>
            {d.signs.map((t, i) => (
              <li key={i}><Inline text={t} locale={locale} /></li>
            ))}
          </ul>

          <h2>{s.hResearch}</h2>
          {d.research.map((t, i) => (
            <p key={i}><Inline text={t} locale={locale} /></p>
          ))}

          {authors.length > 0 ? (
            <p className="rech-inline">
              <strong>{s.authorsLead}</strong>{' '}
              {authors.map((a, i) => (
                <span key={a.slug}>
                  {i > 0 ? ', ' : ''}
                  <Link href={p(`/recherche/${a.slug}`)}>{a.name}</Link>
                </span>
              ))}
              {s.authorsTail}
            </p>
          ) : null}

          <h2>{s.hMeasure}</h2>
          {d.measure.map((t, i) => (
            <p key={i}><Inline text={t} locale={locale} /></p>
          ))}
          <p>
            <Link href={p('/test')}>{s.measureLink(d.shortName)}</Link>
          </p>

          <h2>{s.hProgramme}</h2>
          <p><Inline text={d.programme.intro} locale={locale} /></p>
          <ol className="dim-levels" style={dimVars}>
            {d.programme.levels.map((l) => (
              <li key={l.n}>
                <span className="dim-level-n">{l.n}</span>
                <span><strong>{l.title}</strong>, {l.line}</span>
              </li>
            ))}
          </ol>

          <aside className="dim-exercise" style={{ borderColor: deep }}>
            <span className="kicker-small" style={{ color: deep }}>{s.exercise(d.programme.exercise.level)}</span>
            <h3>{d.programme.exercise.title}</h3>
            <p><Inline text={d.programme.exercise.text} locale={locale} /></p>
            <ol>
              {d.programme.exercise.steps.map((t, i) => (
                <li key={i}><Inline text={t} locale={locale} /></li>
              ))}
            </ol>
            {d.programme.exercise.note ? (
              <p className="dim-exercise-note"><Inline text={d.programme.exercise.note} locale={locale} /></p>
            ) : null}
          </aside>

          <h2>{s.hFaq}</h2>
          <SeoFaq items={d.faq} />

          <h2>{s.hMore}</h2>
          <p>
            {s.moreText}
          </p>
          {posts.length > 0 ? (
            <ul className="blog-list">
              {posts.map((bp) => (
                <li key={bp.slug}>
                  <Link href={p(`/blog/${bp.slug}`)}>{bp.h1}</Link>
                </li>
              ))}
            </ul>
          ) : null}
          {pods.length > 0 ? (
            <>
              <h3>{s.hPods}</h3>
              <p>
                {s.podsA}<Link href={p(`/podcasts#dim-${d.slug}`)}>{s.podsLink}</Link>{s.podsB}
              </p>
              <ul className="blog-list">
                {pods.slice(0, 4).map((pod) => (
                  <li key={pod.slug}>
                    <Link href={p(`/podcasts#${pod.slug}`)}>{pod.name}</Link>, {pod.host} ({pod.who})
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </article>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.ctaTest}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href={p('/programme')} className="contact-instagram">{s.ctaProgramme}</Link>
        </div>

        {related.length > 0 ? (
          <section className="mt-14">
            <p className="kicker-small">{s.others}</p>
            <ul className="mt-3 grid sm:grid-cols-2 gap-3">
              {related.map((r) => {
                const rm = getDimensionMeta(r.key, locale);
                return (
                  <li key={r.slug}>
                    <Link href={p(`/dimensions/${r.slug}`)} className="dim-card" style={{ background: rm?.tint ?? '#fff' }}>
                      <span className="dim-card-name" style={{ color: rm?.deep ?? '#2A2A2A' }}>{r.name}</span>
                      <span className="dim-card-lead">{r.lead}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href={p('/dimensions')} className="dim-card">
                  <span className="dim-card-name">{s.hub}</span>
                  <span className="dim-card-lead">{s.hubLead}</span>
                </Link>
              </li>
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
  const date = new Date(iso);
  return date.toLocaleDateString(locale === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
