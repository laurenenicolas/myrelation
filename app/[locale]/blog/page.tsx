import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { getBlogPosts } from '../../../content/blog';
import { getDimensionPage } from '../../../content/dimensions';
import { getDimensionMeta } from '../programme/data/dimensions';
import { alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

const PATH = '/blog';
const base = 'https://www.mylovelab.fr';

const META = {
  fr: {
    title: 'Le blog MyLoveLab : comprendre son couple',
    description:
      'Ce qui fait tenir un couple : communication, disputes, attachement, désir, confiance. Ce que dit la recherche, et un exercice à faire ce soir.',
  },
  en: {
    title: 'The MyLoveLab blog: understand your couple',
    description:
      'What keeps a couple together: communication, fights, attachment, desire, trust. What the research says, and an exercise to try tonight.',
  },
};

const STR = {
  fr: {
    blogName: 'Le blog MyLoveLab',
    kicker: 'Le blog',
    h1: 'Comprendre son couple, un sujet à la fois',
    lead: 'Ce que dit la recherche sur ce qui fait tenir un couple, écrit pour être lu sur un téléphone, avec à chaque fois un exercice à faire ce soir. Pas de statistique sans source, pas de recette miracle.',
    minutes: ' min',
  },
  en: {
    blogName: 'The MyLoveLab blog',
    kicker: 'The blog',
    h1: 'Understand your couple, one topic at a time',
    lead: 'What the research says about what keeps a couple together, written to be read on a phone, each time with an exercise to try tonight. No statistic without a source, no miracle recipe.',
    minutes: ' min read',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const m = pick(META, locale);
  return {
    title: { absolute: m.title },
    description: m.description,
    alternates: alternatesFor(locale, PATH),
    openGraph: { title: m.title, description: m.description, url: localePath(locale, PATH) },
    twitter: { title: m.title, description: m.description },
  };
}

export default async function BlogIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const posts = [...getBlogPosts(locale)].sort((a, b) => (a.published < b.published ? 1 : -1));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: s.blogName,
    url: `${base}${p(PATH)}`,
    inLanguage: langTag(locale),
    blogPost: posts.map((post) => ({ '@type': 'BlogPosting', headline: post.h1, url: `${base}${p(`/blog/${post.slug}`)}`, datePublished: post.published })),
  };

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <span className="kicker-small">{s.kicker}</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-4 text-balance">{s.h1}</h1>
        <p className="dim-lead mb-10">
          {s.lead}
        </p>

        <ul className="grid gap-4">
          {posts.map((post) => {
            const dim = getDimensionPage(post.dimension, locale);
            const m = dim ? getDimensionMeta(dim.key, locale) : undefined;
            return (
              <li key={post.slug}>
                <Link href={p(`/blog/${post.slug}`)} className="dim-card">
                  {dim ? <span className="kicker-small" style={{ color: m?.deep ?? '#E63E5C' }}>{dim.name}</span> : null}
                  <span className="dim-card-name text-[18px]">{post.h1}</span>
                  <span className="dim-card-lead">{post.lead}</span>
                  <span className="dim-updated">{formatDate(post.published, locale)} · {post.readingMinutes}{s.minutes}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={jsonLd} />
    </div>
  );
}

function formatDate(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleDateString(locale === 'en' ? 'en-US' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
