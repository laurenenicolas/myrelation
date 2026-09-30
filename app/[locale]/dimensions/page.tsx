import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { getDimensionPages } from '../../../content/dimensions';
import { getDimensionMeta } from '../programme/data/dimensions';
import { alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

const PATH = '/dimensions';
const base = 'https://www.mylovelab.fr';

const META = {
  fr: {
    title: 'Les 7 dimensions du couple',
    description:
      'Communication, conflits, attachement, langages d’amour, intimité, confiance, projet commun : ce que le test mesure et ce que le programme travaille.',
  },
  en: {
    title: 'The 7 dimensions of a couple',
    description:
      'Communication, conflict, attachment, love languages, intimacy, trust, shared project: what the test measures and what the program works on.',
  },
};

const STR = {
  fr: {
    home: 'Accueil',
    breadcrumbLabel: "Fil d'Ariane",
    crumb: 'Les 7 dimensions',
    kicker: 'Les 7 dimensions',
    h1: 'Ce qui fait tenir un couple se mesure sur sept dimensions',
    p1a: 'Un couple ',
    p1b: 'ne va pas « bien » ou « mal » en bloc',
    p1c: '. Il va bien sur certains terrains et coince sur d’autres, souvent sans que les deux personnes mettent les mêmes mots dessus. C’est pour ça que le test MyLoveLab ne donne pas une note globale seule : il mesure ',
    p1d: 'sept dimensions séparément',
    p1e: ', chacune avec ',
    p1f: 'un score sur 100',
    p1g: ', et le programme les travaille une par une, dix niveaux chacune.',
    p2a: 'Ces sept dimensions ',
    p2b: 'viennent de la recherche en psychologie du couple',
    p2c: ', celle de Gottman sur la communication et les conflits, de Bowlby et Sue Johnson sur l’attachement, de Chapman sur les langages d’amour, de Perel et Basson sur le désir, de Bodenmann sur le soutien. Chaque page ci-dessous explique ce que la dimension recouvre, ',
    p2d: 'les signes que ça coince',
    p2e: ', ce que dit la recherche, comment on la mesure et comment on la travaille.',
    cta: 'Mesurer mes 7 dimensions',
    method: 'Lire la méthode',
  },
  en: {
    home: 'Home',
    breadcrumbLabel: 'Breadcrumb',
    crumb: 'The 7 dimensions',
    kicker: 'The 7 dimensions',
    h1: 'What holds a couple together is measured on seven dimensions',
    p1a: 'A couple ',
    p1b: 'isn’t “good” or “bad” all at once',
    p1c: '. It does well in some areas and struggles in others, often without the two people putting the same words on it. That’s why the MyLoveLab test doesn’t give a single overall grade: it measures ',
    p1d: 'seven dimensions separately',
    p1e: ', each with ',
    p1f: 'a score out of 100',
    p1g: ', and the program works on them one by one, ten levels each.',
    p2a: 'These seven dimensions ',
    p2b: 'come from research in couple psychology',
    p2c: ': Gottman on communication and conflict, Bowlby and Sue Johnson on attachment, Chapman on love languages, Perel and Basson on desire, Bodenmann on support. Each page below explains what the dimension covers, ',
    p2d: 'the signs that something is stuck',
    p2e: ', what the research says, how we measure it, and how we work on it.',
    cta: 'Measure my 7 dimensions',
    method: 'Read the method',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const m = pick(META, locale);
  return {
    title: m.title,
    description: m.description,
    alternates: alternatesFor(locale, PATH),
    openGraph: { title: m.title, description: m.description, url: localePath(locale, PATH) },
    twitter: { title: m.title, description: m.description },
  };
}

export default async function DimensionsHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const m = pick(META, locale);
  const p = (path: string) => localePath(locale, path);
  const dimensionPages = getDimensionPages(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: m.title,
    url: `${base}${p(PATH)}`,
    inLanguage: langTag(locale),
    hasPart: dimensionPages.map((d) => ({ '@type': 'Article', headline: d.h1, url: `${base}${p(`/dimensions/${d.slug}`)}` })),
  };
  const breadcrumb = breadcrumbJsonLd([{ name: s.crumb, path: PATH }], locale);

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label={s.breadcrumbLabel} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">{s.home}</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{s.crumb}</span>
        </nav>

        <span className="kicker-small">{s.kicker}</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-6 text-balance">{s.h1}</h1>

        <article className="prose-mll">
          <p>
            {s.p1a}<strong>{s.p1b}</strong>{s.p1c}<strong>{s.p1d}</strong>{s.p1e}<strong>{s.p1f}</strong>{s.p1g}
          </p>
          <p>
            {s.p2a}<strong>{s.p2b}</strong>{s.p2c}<strong>{s.p2d}</strong>{s.p2e}
          </p>
        </article>

        <ul className="mt-8 grid sm:grid-cols-2 gap-3">
          {dimensionPages.map((d) => {
            const dm = getDimensionMeta(d.key, locale);
            return (
              <li key={d.slug}>
                <Link href={p(`/dimensions/${d.slug}`)} className="dim-card" style={{ background: dm?.tint ?? '#fff' }}>
                  <span className="dim-card-name" style={{ color: dm?.deep ?? '#2A2A2A' }}>{d.name}</span>
                  <span className="dim-card-lead">{d.lead}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-12 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.cta}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href={p('/methode')} className="contact-instagram">{s.method}</Link>
        </div>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
