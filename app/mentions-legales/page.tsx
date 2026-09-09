import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SiteFooter } from '../../components/site/SiteFooter';
import '../../components/site/site.css';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description: 'Mentions légales du site MyLoveLab : éditeur, hébergement, propriété intellectuelle.',
  alternates: { canonical: '/mentions-legales' },
  openGraph: { title: 'Mentions légales', url: '/mentions-legales' },
};

export default function MentionsLegalesPage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-8">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Retour à l&apos;accueil
        </Link>

        <h1 className="text-3xl sm:text-4xl mb-3">Mentions légales</h1>
        <p className="text-ink-soft text-sm mb-10">Dernière mise à jour : mai 2026.</p>

        <div className="legal-content">
          <h2>Éditeur</h2>
          <p>
            Le site <strong>mylovelab.fr</strong> est édité à titre non professionnel. Conformément à la loi, l&apos;identité de l&apos;éditeur a été communiquée à l&apos;hébergeur, qui peut la transmettre sur demande des autorités compétentes.
          </p>
          <p>
            Contact : <a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>
          </p>

          <h2>Hébergement</h2>
          <p>
            Site hébergé par <strong>Vercel Inc.</strong>, 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis.
          </p>
          <p>
            Nom de domaine géré par <strong>OVH SAS</strong>, 2 rue Kellermann, 59100 Roubaix, France.
          </p>

          <h2>Propriété intellectuelle</h2>
          <p>
            L&apos;ensemble des contenus présents sur le site My Love Lab (textes, visuels, logo, méthodologie, questionnaires, portraits relationnels) est la propriété exclusive de l&apos;éditeur et est protégé par le droit de la propriété intellectuelle. Toute reproduction ou réutilisation, totale ou partielle, sans autorisation écrite préalable, est interdite.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
