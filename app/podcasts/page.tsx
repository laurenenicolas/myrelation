import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../components/JsonLd';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SiteFooter } from '../../components/site/SiteFooter';
import { Inline } from '../../components/site/Inline';
import { PodcastPlayer } from '../../components/site/PodcastPlayer';
import { podcasts, dimensionIntros, type Podcast } from '../../content/podcasts';
import { dimensionPages, getDimensionPage } from '../../content/dimensions';
import { getDimensionMeta } from '../programme/data/dimensions';
import '../../components/site/site.css';

const TITLE = 'Podcasts sur le couple : notre sélection';
const DESCRIPTION =
  'Les podcasts qu’on recommande pour comprendre son couple, classés selon les 7 dimensions du test : thérapeutes, psychologues, témoignages, avec les lecteurs officiels.';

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

const STATUT_LABEL: Record<NonNullable<Podcast['statut']>, string> = {
  terminee: 'Série terminée',
  pause: 'En pause',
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
        {p.statut ? <span className="podcast-badge">{STATUT_LABEL[p.statut]}</span> : null}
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
  const withPlayer = podcasts.filter((p) => p.embed);
  const linksOnly = podcasts.filter((p) => !p.embed);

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
            On écoute beaucoup de podcasts sur le couple. Voici ceux qui nous semblent <strong>les plus justes et les plus utiles</strong>, classés selon{' '}
            <Link href="/dimensions">les 7 dimensions du test</Link>, avec <strong>au moins 3 émissions par dimension</strong> : des thérapeutes et des psychologues
            qui expliquent, des personnes qui racontent. <strong>Aucun n’est lié à MyLoveLab</strong> : on les recommande parce qu’ils sont bons, et on vous envoie
            écouter chez eux.
          </p>
          <p>
            Le lecteur de chaque émission ne se charge que si vous cliquez dessus. Les émissions dont les droits ne permettent pas d’intégrer un lecteur sont
            regroupées <a href="#liens">en fin de page</a>, avec un lien direct.
          </p>
        </article>

        <nav aria-label="Sommaire" className="podcast-toc">
          {dimensionPages.map((d) => (
            <a key={d.slug} href={`#dim-${d.slug}`} className="podcast-toc-link">
              {d.shortName}
            </a>
          ))}
        </nav>

        {dimensionPages.map((d) => {
          const full = withPlayer.filter((p) => p.primary === d.slug);
          const refs = podcasts.filter((p) => p.dimensions.includes(d.slug) && !(p.primary === d.slug && p.embed));
          return (
            <section key={d.slug} className="podcast-group" id={`dim-${d.slug}`} aria-labelledby={`titre-${d.slug}`}>
              <h2 id={`titre-${d.slug}`}>{d.name}</h2>
              <p className="podcast-group-intro">{dimensionIntros[d.slug]}</p>
              <div className="podcast-grid">
                {full.map((p) => (
                  <PodcastCard key={p.slug} p={p} />
                ))}
              </div>
              {refs.length > 0 ? (
                <p className="podcast-refs">
                  <span className="podcast-refs-label">Aussi pour cette dimension :</span>{' '}
                  {refs.map((p, i) => (
                    <span key={p.slug}>
                      {i > 0 ? ' · ' : ''}
                      <a href={`#${p.slug}`}>{p.name}</a>
                      {p.embed ? '' : ' (lien)'}
                    </span>
                  ))}
                </p>
              ) : null}
            </section>
          );
        })}

        {linksOnly.length > 0 ? (
          <section className="podcast-group" id="liens" aria-labelledby="titre-liens">
            <h2 id="titre-liens">À écouter sur leurs plateformes</h2>
            <p className="podcast-group-intro">
              Excellentes émissions dont les droits ne permettent pas d’intégrer le lecteur ici : on vous y envoie directement.
            </p>
            <div className="podcast-grid">
              {linksOnly.map((p) => (
                <PodcastCard key={p.slug} p={p} />
              ))}
            </div>
          </section>
        ) : null}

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
