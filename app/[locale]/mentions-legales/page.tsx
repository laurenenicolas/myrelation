import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

const PATH = '/mentions-legales';

const META = {
  fr: {
    title: 'Mentions légales',
    description:
      'Mentions légales du site MyLoveLab : éditeur, directeur de la publication, hébergement, propriété intellectuelle, données personnelles.',
  },
  en: {
    title: 'Legal notice',
    description:
      'Legal notice for the MyLoveLab site: publisher, publication director, hosting, intellectual property, personal data.',
  },
};

const STR = {
  fr: {
    back: 'Retour à l’accueil',
    h1: 'Mentions légales',
    updated: 'Dernière mise à jour : 24 septembre 2026.',
    courtesy: '',
    h2a: 'Éditeur du site',
    e1a: 'Le site ',
    e1strong: 'mylovelab.fr',
    e1b: ' est édité par une personne physique, à titre non professionnel : le service est gratuit et n’exerce à ce jour aucune activité commerciale. Conformément à l’article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique, l’éditeur a communiqué ses éléments d’identification à l’hébergeur, qui les tient à la disposition des autorités compétentes. Ces mentions seront complétées (identité, immatriculation) dès la création d’une structure ou d’une offre payante.',
    e2a: 'Directeur de la publication : l’éditeur du site. Contact : ',
    e2b: ' ou la page ',
    e2link: 'contact',
    e2c: '.',
    h2b: 'Hébergement',
    h1a: 'Le site est hébergé par ',
    h1strong: 'Vercel Inc.',
    h1b: ', 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis, joignable via ',
    h1c: '.',
    h2a2: 'Le nom de domaine est enregistré auprès d’',
    h2strong: 'OVH SAS',
    h2b2: ', 2 rue Kellermann, 59100 Roubaix, France, téléphone 09 72 10 10 07.',
    h2c: 'Données personnelles et cookies',
    d1a: 'Les traitements de données réalisés par le site, le consentement aux cookies de mesure d’audience et tes droits sont décrits dans la ',
    d1link: 'politique de confidentialité',
    d1b: '. Les règles d’utilisation du service figurent dans les ',
    d1link2: 'conditions générales d’utilisation',
    d1c: '.',
    h2d: 'Propriété intellectuelle',
    i1: 'L’ensemble des contenus présents sur le site MyLoveLab (textes, visuels, logo, méthodologie, questionnaire, portraits relationnels, programme, code) est protégé par le droit de la propriété intellectuelle et appartient à l’éditeur, sauf mention contraire. Toute reproduction ou réutilisation, totale ou partielle, sans autorisation écrite préalable, est interdite. Les ouvrages, travaux de recherche et podcasts cités appartiennent à leurs auteurs et éditeurs respectifs.',
    h2e: 'Nature du service',
    n1: 'MyLoveLab est un outil d’information et d’auto-réflexion sur la vie de couple. Il ne constitue ni un diagnostic, ni un avis médical ou psychologique, ni une thérapie. En cas de danger ou de violence : 17 (ou 112), 3919 (violences, gratuit et anonyme), 3114 (prévention du suicide).',
  },
  en: {
    back: 'Back to home',
    h1: 'Legal notice',
    updated: 'Last updated: September 24, 2026.',
    courtesy: 'This is a courtesy translation. The French version prevails and the service is governed by French law.',
    h2a: 'Site publisher',
    e1a: 'The site ',
    e1strong: 'mylovelab.fr',
    e1b: ' is published by an individual, on a non-professional basis: the service is free and currently carries out no commercial activity. In accordance with Article 6, III, 2 of French Law No. 2004-575 of June 21, 2004 on confidence in the digital economy, the publisher has given their identification details to the host, who keeps them available to the competent authorities. This notice will be completed (identity, registration) as soon as a company or a paid offer is created.',
    e2a: 'Publication director: the site publisher. Contact: ',
    e2b: ' or the ',
    e2link: 'contact',
    e2c: ' page.',
    h2b: 'Hosting',
    h1a: 'The site is hosted by ',
    h1strong: 'Vercel Inc.',
    h1b: ', 440 N Barranca Avenue #4133, Covina, CA 91723, United States, reachable via ',
    h1c: '.',
    h2a2: 'The domain name is registered with ',
    h2strong: 'OVH SAS',
    h2b2: ', 2 rue Kellermann, 59100 Roubaix, France, phone +33 9 72 10 10 07.',
    h2c: 'Personal data and cookies',
    d1a: 'The data processing carried out by the site, consent to audience measurement cookies and your rights are described in the ',
    d1link: 'privacy policy',
    d1b: '. The rules for using the service are set out in the ',
    d1link2: 'terms of use',
    d1c: '.',
    h2d: 'Intellectual property',
    i1: 'All the content on the MyLoveLab site (texts, visuals, logo, methodology, questionnaire, relationship profiles, program, code) is protected by intellectual property law and belongs to the publisher, unless stated otherwise. Any reproduction or reuse, in whole or in part, without prior written permission is prohibited. The books, research works and podcasts cited belong to their respective authors and publishers.',
    h2e: 'Nature of the service',
    n1: 'MyLoveLab is a tool for information and self-reflection about life as a couple. It is not a diagnosis, medical or psychological advice, or therapy. In France, in case of danger or violence: call 17 (or 112), 3919 (domestic violence, free and anonymous), 3114 (suicide prevention). Elsewhere, contact your local domestic violence helpline.',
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

export default async function MentionsLegalesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <Link href={p('/')} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-8">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          {s.back}
        </Link>

        <h1 className="text-3xl sm:text-4xl mb-3">{s.h1}</h1>
        <p className="text-ink-soft text-sm mb-10">{s.updated}</p>

        <div className="legal-content">
          {s.courtesy && <p><em>{s.courtesy}</em></p>}

          <h2>{s.h2a}</h2>
          <p>
            {s.e1a}<strong>{s.e1strong}</strong>{s.e1b}
          </p>
          <p>
            {s.e2a}<a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>{s.e2b}<Link href={p('/contact')}>{s.e2link}</Link>{s.e2c}
          </p>

          <h2>{s.h2b}</h2>
          <p>
            {s.h1a}<strong>{s.h1strong}</strong>{s.h1b}<a href="https://vercel.com/help" target="_blank" rel="noopener noreferrer">vercel.com/help</a>{s.h1c}
          </p>
          <p>
            {s.h2a2}<strong>{s.h2strong}</strong>{s.h2b2}
          </p>

          <h2>{s.h2c}</h2>
          <p>
            {s.d1a}<Link href={p('/politique-confidentialite')}>{s.d1link}</Link>{s.d1b}<Link href={p('/cgu')}>{s.d1link2}</Link>{s.d1c}
          </p>

          <h2>{s.h2d}</h2>
          <p>{s.i1}</p>

          <h2>{s.h2e}</h2>
          <p>{s.n1}</p>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
