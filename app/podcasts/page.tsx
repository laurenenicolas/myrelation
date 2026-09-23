import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../components/JsonLd';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SiteFooter } from '../../components/site/SiteFooter';
import { Inline } from '../../components/site/Inline';
import { PodcastPlayer } from '../../components/site/PodcastPlayer';
import { podcasts, podcastGroups, type Podcast } from '../../content/podcasts';
import { getDimensionPage } from '../../content/dimensions';
import { getDimensionMeta } from '../programme/data/dimensions';
import '../../components/site/site.css';

const TITLE = 'Podcasts sur le couple : notre sélection';
const DESCRIPTION =
  'Les podcasts qu’on recommande pour comprendre son couple : thérapeutes, psychologues, témoignages. Classés par dimension, avec les lecteurs officiels.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/podcasts' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/podcasts' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const base = 'https://www.mylovelab.fr';

const itemList = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: TITLE,
  url: `${base}/podcasts`,
  inLanguage: 'fr-FR',
  itemListElement: podcasts.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'PodcastSeries',
      name: p.name,
      url: p.links[0]?.href,
      author: { '@type': 'Person', name: p.host },
    },
  })),
};
const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/` },
    { '@type': 'ListItem', position: 2, name: 'Podcasts', item: `${base}/podcasts` },
  ],
};

function DimensionTags({ slugs }: { slugs: string[] }) {
  return (
    <div className="podcast-tags">
      {slugs.map((slug) => {
        const d = getDimensionPage(slug);
        if (!d) return null;
        const m = getDimensionMeta(d.key);
        return (
          <Link
            key={slug}
            href={`/dimensions/${slug}`}
            className="podcast-tag"
            style={{ background: m?.tint ?? '#FFF1F4', color: m?.deep ?? '#C42D49' }}
          >
            {d.shortName}
          </Link>
        );
      })}
    </div>
  );
}

function PodcastCard({ p }: { p: Podcast }) {
  return (
    <article className="podcast-card" id={p.slug}>
      <div className="podcast-head">
        <h3 className="podcast-name">{p.name}</h3>
        {p.statut === 'terminee' ? <span className="podcast-badge">Série terminée</span> : null}
      </div>
      <p className="podcast-host">
        <strong>{p.host}</strong>, {p.who}
      </p>
      <p className="podcast-desc">
        <Inline text={p.description} />
      </p>
      <DimensionTags slugs={p.dimensions} />
      {p.embed ? <PodcastPlayer provider={p.embed.provider} id={p.embed.id} title={p.name} /> : null}
      <div className="podcast-links">
        {p.links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label}
          </a>
        ))}
      </div>
    </article>
  );
}

export default function PodcastsPage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">Podcasts</span>
        </nav>

        <span className="kicker-small">Podcasts</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-6 text-balance">Les podcasts qu’on recommande pour comprendre son couple</h1>

        <article className="prose-mll">
          <p>
            On écoute beaucoup de podcasts sur le couple. Voici ceux qui nous semblent <strong>les plus justes et les plus utiles</strong>, classés selon les
            dimensions du test : des thérapeutes et des psychologues qui expliquent, des personnes qui racontent. <strong>Aucun n’est lié à MyLoveLab</strong> : on
            les recommande parce qu’ils sont bons, et on vous envoie écouter chez eux.
          </p>
          <p>
            Le lecteur de chaque émission ne se charge que si vous cliquez dessus. Pour aller plus loin après l’écoute, chaque fiche renvoie vers{' '}
            <Link href="/dimensions">la dimension du couple</Link> qu’elle éclaire.
          </p>
        </article>

        {podcastGroups.map((g) => {
          const items = podcasts.filter((p) => p.group === g.key);
          if (items.length === 0) return null;
          return (
            <section key={g.key} className="podcast-group" aria-labelledby={`groupe-${g.key}`}>
              <h2 id={`groupe-${g.key}`}>{g.title}</h2>
              <p className="podcast-group-intro">{g.intro}</p>
              <div className="podcast-grid">
                {items.map((p) => (
                  <PodcastCard key={p.slug} p={p} />
                ))}
              </div>
            </section>
          );
        })}

        <p className="podcast-note">
          Ces émissions appartiennent à leurs auteurs et à leurs producteurs. MyLoveLab n’héberge aucun fichier audio : les lecteurs sont ceux
          des plateformes officielles, et les liens mènent chez eux. Vous animez un podcast sur le couple et souhaitez figurer ici, ou au
          contraire ne plus y figurer ? <Link href="/contact">Écrivez-nous</Link>.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href="/test" className="contact-btn-primary">
            Mesurer mes 7 dimensions
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href="/blog" className="contact-instagram">Lire le blog</Link>
        </div>
      </main>
      <SiteFooter />
      <JsonLd data={itemList} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
