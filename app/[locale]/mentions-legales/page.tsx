import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import '../../../components/site/site.css';

const TITLE = 'Mentions légales';
const DESCRIPTION =
  'Mentions légales du site MyLoveLab : éditeur, directeur de la publication, hébergement, propriété intellectuelle, données personnelles.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/mentions-legales' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/mentions-legales' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

export default function MentionsLegalesPage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-8">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Retour à l’accueil
        </Link>

        <h1 className="text-3xl sm:text-4xl mb-3">Mentions légales</h1>
        <p className="text-ink-soft text-sm mb-10">Dernière mise à jour : 24 septembre 2026.</p>

        <div className="legal-content">
          <h2>Éditeur du site</h2>
          <p>
            Le site <strong>mylovelab.fr</strong> est édité par une personne physique, à titre non professionnel : le service est gratuit et n’exerce
            à ce jour aucune activité commerciale. Conformément à l’article 6, III, 2 de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans
            l’économie numérique, l’éditeur a communiqué ses éléments d’identification à l’hébergeur, qui les tient à la disposition des autorités
            compétentes. Ces mentions seront complétées (identité, immatriculation) dès la création d’une structure ou d’une offre payante.
          </p>
          <p>
            Directeur de la publication : l’éditeur du site. Contact : <a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a> ou la page{' '}
            <Link href="/contact">contact</Link>.
          </p>

          <h2>Hébergement</h2>
          <p>
            Le site est hébergé par <strong>Vercel Inc.</strong>, 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis, joignable via{' '}
            <a href="https://vercel.com/help" target="_blank" rel="noopener noreferrer">vercel.com/help</a>.
          </p>
          <p>
            Le nom de domaine est enregistré auprès d’<strong>OVH SAS</strong>, 2 rue Kellermann, 59100 Roubaix, France, téléphone 09 72 10 10 07.
          </p>

          <h2>Données personnelles et cookies</h2>
          <p>
            Les traitements de données réalisés par le site, le consentement aux cookies de mesure d’audience et tes droits sont décrits dans la{' '}
            <Link href="/politique-confidentialite">politique de confidentialité</Link>. Les règles d’utilisation du service figurent dans les{' '}
            <Link href="/cgu">conditions générales d’utilisation</Link>.
          </p>

          <h2>Propriété intellectuelle</h2>
          <p>
            L’ensemble des contenus présents sur le site MyLoveLab (textes, visuels, logo, méthodologie, questionnaire, portraits relationnels, programme,
            code) est protégé par le droit de la propriété intellectuelle et appartient à l’éditeur, sauf mention contraire. Toute reproduction ou
            réutilisation, totale ou partielle, sans autorisation écrite préalable, est interdite. Les ouvrages, travaux de recherche et podcasts cités
            appartiennent à leurs auteurs et éditeurs respectifs.
          </p>

          <h2>Nature du service</h2>
          <p>
            MyLoveLab est un outil d’information et d’auto-réflexion sur la vie de couple. Il ne constitue ni un diagnostic, ni un avis médical ou
            psychologique, ni une thérapie. En cas de danger ou de violence : 17 (ou 112), 3919 (violences, gratuit et anonyme), 3114 (prévention du suicide).
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
