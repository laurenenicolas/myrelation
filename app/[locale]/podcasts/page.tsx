import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { Inline } from '../../../components/site/Inline';
import { PodcastPlayer } from '../../../components/site/PodcastPlayer';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { getPodcasts, getDimensionIntros, type Podcast } from '../../../content/podcasts';
import { dimensionPages, getDimensionPage } from '../../../content/dimensions';
import { getDimensionMeta } from '../programme/data/dimensions';
import { alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

const PATH = '/podcasts';
const base = 'https://www.mylovelab.fr';

const STR = {
  fr: {
    title: 'Podcasts sur le couple : notre sélection',
    description:
      'Podcasts sur le couple recommandés par MyLoveLab, classés selon les 7 dimensions du test : thérapeutes, psychologues, témoignages, lecteurs officiels.',
    breadcrumbAria: 'Fil d\'Ariane',
    home: 'Accueil',
    kicker: 'Podcasts',
    h1: 'Les podcasts qu’on recommande pour comprendre son couple',
    frNoteA: '',
    frNoteB: '',
    p1a: 'On écoute beaucoup de podcasts sur le couple. Voici ceux qui nous semblent ',
    p1b: 'les plus justes et les plus utiles',
    p1c: ', classés selon ',
    p1link: 'les 7 dimensions du test',
    p1d: ', avec ',
    p1e: 'au moins 3 émissions par dimension',
    p1f: ' : des thérapeutes et des psychologues qui expliquent, des personnes qui racontent. ',
    p1g: 'Aucun n’est lié à MyLoveLab',
    p1h: ' : on les recommande parce qu’ils sont bons, et on t’envoie écouter chez eux.',
    p2: 'Le lecteur de chaque émission ne se charge que si tu cliques dessus. Quand une émission n’a pas de lecteur intégrable (France Culture, ARTE Radio, Canal-U), sa fiche renvoie vers la plateforme où l’écouter.',
    tocAria: 'Sommaire',
    also: 'Aussi pour cette dimension :',
    note1:
      'Ces émissions appartiennent à leurs auteurs et à leurs producteurs. MyLoveLab n’héberge aucun fichier audio : les lecteurs sont ceux des plateformes officielles, et les liens mènent chez eux. Tu animes un podcast sur le couple et tu souhaites figurer ici, ou au contraire ne plus y figurer ? ',
    noteLink: 'Écris-nous',
    note2: '.',
    cta: 'Mesurer mes 7 dimensions',
    blog: 'Lire le blog',
    statut: { terminee: 'Série terminée', pause: 'En pause' } as Record<NonNullable<Podcast['statut']>, string>,
  },
  en: {
    title: 'Podcasts about couples: our selection',
    description:
      'French-language couples podcasts recommended by MyLoveLab, sorted by the 7 dimensions of the test: therapists, psychologists, true stories.',
    breadcrumbAria: 'Breadcrumb',
    home: 'Home',
    kicker: 'Podcasts',
    h1: 'The podcasts we recommend to understand your relationship',
    frNoteA: 'These shows are in French.',
    frNoteB: ' If you’re learning the language, they’re also a good way to practice.',
    p1a: 'We listen to a lot of podcasts about couples. These are the ones we find ',
    p1b: 'the most accurate and the most useful',
    p1c: ', sorted by ',
    p1link: 'the 7 dimensions of the test',
    p1d: ', with ',
    p1e: 'at least 3 shows per dimension',
    p1f: ': therapists and psychologists who explain, people who tell their stories. ',
    p1g: 'None of them is affiliated with MyLoveLab',
    p1h: ': we recommend them because they’re good, and we send you over to listen on their platforms.',
    p2: 'Each show’s player only loads if you click it. When a show has no embeddable player (France Culture, ARTE Radio, Canal-U), its card links to the platform where you can listen.',
    tocAria: 'Contents',
    also: 'Also for this dimension:',
    note1:
      'These shows belong to their authors and producers. MyLoveLab hosts no audio files: the players come from the official platforms, and the links take you to them. If you host a podcast about couples and want to be listed here, or no longer listed, ',
    noteLink: 'write to us',
    note2: '.',
    cta: 'Measure my 7 dimensions',
    blog: 'Read the blog',
    statut: { terminee: 'Series finished', pause: 'On pause' } as Record<NonNullable<Podcast['statut']>, string>,
  },
};

type Strings = (typeof STR)['fr'];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  return {
    title: s.title,
    description: s.description,
    alternates: alternatesFor(locale, PATH),
    openGraph: { title: s.title, description: s.description, url: localePath(locale, PATH) },
    twitter: { title: s.title, description: s.description },
  };
}

function DimensionTags({ slugs, locale }: { slugs: string[]; locale: Locale }) {
  return (
    <div className="podcast-tags">
      {slugs.map((slug) => {
        const d = getDimensionPage(slug);
        if (!d) return null;
        const m = getDimensionMeta(d.key, locale);
        return (
          <Link
            key={slug}
            href={localePath(locale, `/dimensions/${slug}`)}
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

function PodcastCard({ p, s, locale }: { p: Podcast; s: Strings; locale: Locale }) {
  return (
    <article className="podcast-card" id={p.slug}>
      <div className="podcast-head">
        <h3 className="podcast-name">{p.name}</h3>
        {p.statut ? <span className="podcast-badge">{s.statut[p.statut]}</span> : null}
      </div>
      <p className="podcast-host">
        <strong>{p.host}</strong>, {p.who}
      </p>
      <p className="podcast-desc">
        <Inline text={p.description} />
      </p>
      <DimensionTags slugs={p.dimensions} locale={locale} />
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

export default async function PodcastsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const podcasts = getPodcasts(locale);
  const dimensionIntros = getDimensionIntros(locale);

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: s.title,
    url: `${base}${p(PATH)}`,
    inLanguage: langTag(locale),
    itemListElement: podcasts.map((pod, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'PodcastSeries',
        name: pod.name,
        url: pod.links[0]?.href,
        author: { '@type': 'Person', name: pod.host },
      },
    })),
  };
  const breadcrumb = breadcrumbJsonLd([{ name: 'Podcasts', path: PATH }], locale);

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label={s.breadcrumbAria} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">{s.home}</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">Podcasts</span>
        </nav>

        <span className="kicker-small">{s.kicker}</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-6 text-balance">{s.h1}</h1>

        <article className="prose-mll">
          {s.frNoteA ? (
            <p>
              <strong>{s.frNoteA}</strong>{s.frNoteB}
            </p>
          ) : null}
          <p>
            {s.p1a}<strong>{s.p1b}</strong>{s.p1c}<Link href={p('/dimensions')}>{s.p1link}</Link>{s.p1d}<strong>{s.p1e}</strong>{s.p1f}<strong>{s.p1g}</strong>{s.p1h}
          </p>
          <p>{s.p2}</p>
        </article>

        <nav aria-label={s.tocAria} className="podcast-toc">
          {dimensionPages.map((d) => {
            const m = getDimensionMeta(d.key, locale);
            return (
              <a
                key={d.slug}
                href={`#dim-${d.slug}`}
                className="podcast-toc-link"
                style={{ background: m?.tint ?? '#fff', color: m?.deep ?? '#2A2A2A', borderColor: m?.color ?? 'rgba(42,42,42,0.12)' }}
              >
                <span className="podcast-dim-dot" style={{ background: m?.deep ?? '#E63E5C' }} aria-hidden="true" />
                {d.shortName}
              </a>
            );
          })}
        </nav>

        {dimensionPages.map((d) => {
          const m = getDimensionMeta(d.key, locale);
          const full = podcasts.filter((x) => x.primary === d.slug);
          const refs = podcasts.filter((x) => x.dimensions.includes(d.slug) && x.primary !== d.slug);
          return (
            <section key={d.slug} className="podcast-group" id={`dim-${d.slug}`} aria-labelledby={`titre-${d.slug}`}>
              <h2 id={`titre-${d.slug}`} className="podcast-group-title">
                <span className="podcast-dim-dot" style={{ background: m?.deep ?? '#E63E5C' }} aria-hidden="true" />
                {d.name}
              </h2>
              <p className="podcast-group-intro">{dimensionIntros[d.slug]}</p>
              <div className="podcast-grid">
                {full.map((x) => (
                  <PodcastCard key={x.slug} p={x} s={s} locale={locale} />
                ))}
              </div>
              {refs.length > 0 ? (
                <p className="podcast-refs">
                  <span className="podcast-refs-label">{s.also}</span>{' '}
                  {refs.map((x, i) => (
                    <span key={x.slug}>
                      {i > 0 ? ' · ' : ''}
                      <a href={`#${x.slug}`}>{x.name}</a>
                    </span>
                  ))}
                </p>
              ) : null}
            </section>
          );
        })}

        <p className="podcast-note">
          {s.note1}<Link href={p('/contact')}>{s.noteLink}</Link>{s.note2}
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.cta}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href={p('/blog')} className="contact-instagram">{s.blog}</Link>
        </div>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={itemList} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
