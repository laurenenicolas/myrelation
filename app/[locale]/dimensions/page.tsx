import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { dimensionPages } from '../../../content/dimensions';
import { getDimensionMeta } from '../programme/data/dimensions';
import '../../../components/site/site.css';

const TITLE = 'Les 7 dimensions du couple';
const DESCRIPTION =
  'Communication, conflits, attachement, langages d’amour, intimité, confiance, projet commun : ce que le test mesure et ce que le programme travaille.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/dimensions' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/dimensions' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const base = 'https://www.mylovelab.fr';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: TITLE,
  url: `${base}/dimensions`,
  inLanguage: 'fr-FR',
  hasPart: dimensionPages.map((d) => ({ '@type': 'Article', headline: d.h1, url: `${base}/dimensions/${d.slug}` })),
};
const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/` },
    { '@type': 'ListItem', position: 2, name: 'Les 7 dimensions', item: `${base}/dimensions` },
  ],
};

export default function DimensionsHubPage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">Les 7 dimensions</span>
        </nav>

        <span className="kicker-small">Les 7 dimensions</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-6 text-balance">Ce qui fait tenir un couple se mesure sur sept dimensions</h1>

        <article className="prose-mll">
          <p>
            Un couple <strong>ne va pas « bien » ou « mal » en bloc</strong>. Il va bien sur certains terrains et coince sur d’autres, souvent sans que les deux personnes mettent les mêmes mots dessus. C’est pour ça que le test MyLoveLab ne donne pas une note globale seule : il mesure <strong>sept dimensions séparément</strong>, chacune avec <strong>un score sur 100</strong>, et le programme les travaille une par une, dix niveaux chacune.
          </p>
          <p>
            Ces sept dimensions <strong>viennent de la recherche en psychologie du couple</strong>, celle de Gottman sur la communication et les conflits, de Bowlby et Sue Johnson sur l’attachement, de Chapman sur les langages d’amour, de Perel et Basson sur le désir, de Bodenmann sur le soutien. Chaque page ci-dessous explique ce que la dimension recouvre, <strong>les signes que ça coince</strong>, ce que dit la recherche, comment on la mesure et comment on la travaille.
          </p>
        </article>

        <ul className="mt-8 grid sm:grid-cols-2 gap-3">
          {dimensionPages.map((d) => {
            const m = getDimensionMeta(d.key);
            return (
              <li key={d.slug}>
                <Link href={`/dimensions/${d.slug}`} className="dim-card" style={{ background: m?.tint ?? '#fff' }}>
                  <span className="dim-card-name" style={{ color: m?.deep ?? '#2A2A2A' }}>{d.name}</span>
                  <span className="dim-card-lead">{d.lead}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-12 flex flex-col sm:flex-row gap-3">
          <Link href="/test" className="contact-btn-primary">
            Mesurer mes 7 dimensions
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href="/methode" className="contact-instagram">Lire la méthode</Link>
        </div>
      </main>
      <SiteFooter />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
