import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SiteFooter } from '../../components/site/SiteFooter';
import { CookieStatus } from './CookieStatus';
import '../../components/site/site.css';

const TITLE = 'Politique de confidentialité';
const DESCRIPTION =
  'Comment MyLoveLab traite tes données. Anonyme, sans inscription, et cookies uniquement avec ton consentement.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/politique-confidentialite' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/politique-confidentialite' },
  twitter: { title: TITLE, description: 'Comment MyLoveLab traite tes données.' },
};

export default function PolitiqueConfidentialitePage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-8">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Retour à l&apos;accueil
        </Link>

        <h1 className="text-3xl sm:text-4xl mb-3">Politique de confidentialité</h1>
        <p className="text-ink-soft text-sm mb-10">Dernière mise à jour : mai 2026.</p>

        <div className="legal-content">
          <h2>Réponses au test</h2>
          <p>
            Tes réponses restent dans <strong>ton navigateur</strong> le temps de la session, servent uniquement à calculer ton résultat, et ne sont <strong>ni enregistrées ni transmises</strong>. Le test est anonyme et sans inscription.
          </p>

          <h2>Cookies et mesure d&apos;audience</h2>
          <p>
            Le site utilise <strong>Microsoft Clarity</strong> et <strong>Google Analytics 4</strong>, qui déposent des cookies pour mesurer l&apos;audience et améliorer le service. Dans la phase actuelle du site (test avec un cercle restreint), ces outils sont activés pour tous les visiteurs. Une gestion fine du consentement (bandeau « Accepter / Refuser ») sera proposée prochainement, dès l&apos;ouverture publique du site.
          </p>

          <h2>Tes droits</h2>
          <p>
            Conformément au RGPD, tu disposes d&apos;un droit d&apos;accès, d&apos;opposition et de suppression sur les données de navigation collectées par ces outils. Pour toute demande : <a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>.
          </p>

          <div className="reset-cookies-card">
            <h2 style={{ marginTop: 0, fontSize: 18 }}>Cookies de mesure d&apos;audience</h2>
            <CookieStatus />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
