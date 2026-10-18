import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { Inline } from '../../../components/site/Inline';
import { SeoFaq } from '../../../components/seo/SeoSection';
import { DuoCta } from '../../../components/duo/DuoCta';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { DUO_PAGE } from '../../../content/duo/pages';
import { alternatesFor, isLocale, langTag, localePath, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';
import '../../../components/duo/duo.css';

const PATH = '/duo';
const base = 'https://www.mylovelab.fr';

const STR = {
  fr: { home: 'Accueil', here: 'Mode Duo', breadcrumbAria: "Fil d'Ariane", games: 'Voir les jeux à deux', test: 'Faire le test' },
  en: { home: 'Home', here: 'Duo mode', breadcrumbAria: 'Breadcrumb', games: 'See the games for two', test: 'Take the test' },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const t = DUO_PAGE[locale];
  return {
    title: t.title,
    description: t.description,
    alternates: alternatesFor(locale, PATH),
    openGraph: { title: t.title, description: t.description, url: localePath(locale, PATH) },
    twitter: { title: t.title, description: t.description },
  };
}

export default async function DuoPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = STR[locale];
  const t = DUO_PAGE[locale];
  const p = (path: string) => localePath(locale, path);
  const breadcrumb = breadcrumbJsonLd([{ name: s.here, path: PATH }], locale);
  const app = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `MyLoveLab · ${s.here}`,
    url: `${base}${p(PATH)}`,
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any',
    inLanguage: langTag(locale),
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    description: t.description,
  };
  const li = (text: string) => {
    const [emoji, ...rest] = text.split(' ');
    return (
      <li key={text}>
        <span aria-hidden="true">{emoji}</span>
        <span>
          <Inline text={rest.join(' ')} locale={locale} />
        </span>
      </li>
    );
  };

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label={s.breadcrumbAria} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">
            {s.home}
          </Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{s.here}</span>
        </nav>

        <span className="kicker-small">{t.kicker}</span>
        <h1 className="text-3xl sm:text-5xl mt-3 mb-4 text-balance">{t.h1}</h1>
        <p className="du-lead" style={{ fontSize: 18 }}>
          <Inline text={t.lead} locale={locale} />
        </p>
        <DuoCta />

        <section className="mt-14" aria-labelledby="duo-steps">
          <h2 id="duo-steps" className="text-2xl mb-4">
            {t.stepsTitle}
          </h2>
          <ol className="du-steps">
            {t.steps.map((st, i) => (
              <li key={st.title}>
                <span className="n" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 du-grid2" aria-label={t.sharedTitle}>
          <div className="du-card" style={{ boxShadow: 'none' }}>
            <h2 style={{ fontSize: 20 }}>{t.sharedTitle}</h2>
            <ul className="du-list" style={{ marginTop: 10 }}>
              {t.shared.map(li)}
            </ul>
          </div>
          <div className="du-card" style={{ boxShadow: 'none' }}>
            <h2 style={{ fontSize: 20 }}>{t.privateTitle}</h2>
            <ul className="du-list" style={{ marginTop: 10 }}>
              {t.privateList.map(li)}
            </ul>
          </div>
        </section>

        <section className="du-why" aria-labelledby="duo-why">
          <h2 id="duo-why">{t.whyTitle}</h2>
          {t.why.map((para) => (
            <p key={para.slice(0, 30)}>
              <Inline text={para} locale={locale} />
            </p>
          ))}
        </section>

        <section className="mt-10" aria-labelledby="duo-data">
          <h2 id="duo-data" className="text-2xl mb-3">
            {t.dataTitle}
          </h2>
          <ul className="du-list" style={{ gap: 10 }}>
            {t.data.map((para) => (
              <li key={para.slice(0, 30)}>
                <span aria-hidden="true">•</span>
                <span>
                  <Inline text={para} locale={locale} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12" aria-labelledby="duo-faq">
          <h2 id="duo-faq" className="text-2xl mb-2">
            {t.faqTitle}
          </h2>
          <SeoFaq items={t.faq} />
        </section>

        <section className="mt-14 du-card" style={{ textAlign: 'center' }} aria-labelledby="duo-cta">
          <h2 id="duo-cta" style={{ fontSize: 24 }}>
            {t.ctaTitle}
          </h2>
          <p className="du-sub">{t.ctaText}</p>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <DuoCta />
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
            <Link href={p('/jeux')} className="hover:text-brand underline underline-offset-4">
              {s.games}
            </Link>
            <Link href={p('/test')} className="hover:text-brand underline underline-offset-4">
              {s.test}
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={breadcrumb} />
      <JsonLd data={app} />
    </div>
  );
}
