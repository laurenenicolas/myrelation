import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { blogPosts } from '../../../content/blog';
import { getDimensionPage } from '../../../content/dimensions';
import { getDimensionMeta } from '../programme/data/dimensions';
import '../../../components/site/site.css';

const TITLE = 'Le blog MyLoveLab : comprendre son couple';
const DESCRIPTION =
  'Ce qui fait tenir un couple : communication, disputes, attachement, désir, confiance. Ce que dit la recherche, et un exercice à faire ce soir.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/blog' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/blog' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const base = 'https://www.mylovelab.fr';

export default function BlogIndexPage() {
  const posts = [...blogPosts].sort((a, b) => (a.published < b.published ? 1 : -1));
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Le blog MyLoveLab',
    url: `${base}/blog`,
    inLanguage: 'fr-FR',
    blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.h1, url: `${base}/blog/${p.slug}`, datePublished: p.published })),
  };

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <span className="kicker-small">Le blog</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-4 text-balance">Comprendre son couple, un sujet à la fois</h1>
        <p className="dim-lead mb-10">
          Ce que dit la recherche sur ce qui fait tenir un couple, écrit pour être lu sur un téléphone, avec à chaque fois un exercice à faire ce soir. Pas de statistique sans source, pas de recette miracle.
        </p>

        <ul className="grid gap-4">
          {posts.map((p) => {
            const dim = getDimensionPage(p.dimension);
            const m = dim ? getDimensionMeta(dim.key) : undefined;
            return (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="dim-card">
                  {dim ? <span className="kicker-small" style={{ color: m?.deep ?? '#E63E5C' }}>{dim.name}</span> : null}
                  <span className="dim-card-name text-[18px]">{p.h1}</span>
                  <span className="dim-card-lead">{p.lead}</span>
                  <span className="dim-updated">{formatDate(p.published)} · {p.readingMinutes} min</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
      <SiteFooter />
      <JsonLd data={jsonLd} />
    </div>
  );
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
