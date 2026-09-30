import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import {
  authorPages,
  authorsForPillar,
  fullBibliography,
  PILLAR_ORDER,
  PILLAR_LABELS,
  PILLAR_DIMENSION_KEY,
} from '../../../content/recherche';
import { getDimensionMeta } from '../programme/data/dimensions';
import type { DimensionKey } from '../programme/lib/types';
import '../../../components/site/site.css';

const TITLE = 'La recherche derrière MyLoveLab : auteurs et études';
const DESCRIPTION =
  'Gottman, Bowlby, Sue Johnson, Chapman, Perel, Bodenmann… Les chercheurs et les études sur lesquels reposent le test et le programme, leurs limites, et la bibliographie complète.';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} · MyLoveLab` },
  description: DESCRIPTION,
  alternates: { canonical: '/recherche' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/recherche' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const base = 'https://www.mylovelab.fr';

/** Couleurs d'un pilier : celles de la dimension correspondante, sinon la marque. */
function pillarColors(pillar: keyof typeof PILLAR_DIMENSION_KEY): { deep: string; tint: string } {
  const key = PILLAR_DIMENSION_KEY[pillar];
  const meta = key ? getDimensionMeta(key as DimensionKey) : undefined;
  return { deep: meta?.deep ?? '#E63E5C', tint: meta?.tint ?? '#FFF1F4' };
}

export default function RecherchePage() {
  const bibliography = fullBibliography();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    url: `${base}/recherche`,
    inLanguage: 'fr-FR',
    description: DESCRIPTION,
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base },
    hasPart: {
      '@type': 'ItemList',
      itemListElement: authorPages.map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: a.name,
        url: `${base}/recherche/${a.slug}`,
      })),
    },
    citation: bibliography.map((r) => ({ '@type': 'CreativeWork', name: r })),
  };
  const breadcrumb = breadcrumbJsonLd([{ name: 'La recherche', path: '/recherche' }]);

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">La recherche</span>
        </nav>

        <span className="kicker-small">La recherche</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-4 text-balance">La recherche derrière MyLoveLab : les auteurs et les études</h1>
        <p className="dim-lead mb-4">
          Le test et le programme ne sortent pas de nulle part : ils s’appuyent sur des décennies de psychologie du couple. Voici les chercheurs, les
          cliniciens et les études dont on s’inspire, <strong>ce qu’ils ont montré, leurs limites</strong>, et comment on s’en sert concrètement.
          Une page par auteur, une bibliographie complète en bas de page.
        </p>
        <p className="text-[14px] text-ink-soft mb-2">
          Pour la vue d’ensemble en une page, lis <Link href="/methode" className="text-brand underline underline-offset-2">la méthode</Link>.
        </p>

        {PILLAR_ORDER.map((pillar) => {
          const authors = authorsForPillar(pillar);
          if (authors.length === 0) return null;
          const c = pillarColors(pillar);
          const vars = { '--dim-deep': c.deep, '--dim-tint': c.tint } as React.CSSProperties;
          return (
            <section key={pillar} className="rech-pillar" style={vars} aria-labelledby={`pilier-${pillar}`}>
              <h2 id={`pilier-${pillar}`} className="rech-pillar-title">
                <span className="rech-dot" aria-hidden="true" />
                {PILLAR_LABELS[pillar]}
              </h2>
              <ul className="rech-grid">
                {authors.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/recherche/${a.slug}`} className="dim-card">
                      <span className="dim-card-name">{a.name}</span>
                      <span className="rech-role">{a.role}</span>
                      <span className="rech-chips">
                        {a.keyIdeas.slice(0, 3).map((k) => (
                          <span key={k} className="rech-chip">{k}</span>
                        ))}
                      </span>
                      <span className="dim-updated">{a.readingMinutes} min de lecture</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className="mt-14" aria-labelledby="biblio">
          <h2 id="biblio" className="text-2xl mb-3">Bibliographie complète</h2>
          <p className="text-[15px] text-ink-soft mb-5">
            Toutes les références citées sur les pages auteur, classées par ordre alphabétique. Les traductions françaises sont indiquées quand elles existent.
          </p>
          <ol className="references rech-biblio">
            {bibliography.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>
        </section>

        <div className="mt-12 flex flex-col sm:flex-row gap-3">
          <Link href="/test" className="contact-btn-primary">
            Tester mon couple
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
