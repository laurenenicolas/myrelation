import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import '../../../components/site/site.css';

const TITLE = 'Conditions générales d’utilisation';
const DESCRIPTION =
  'Les règles d’utilisation du site, du test et du programme MyLoveLab : accès, âge, nature du service, responsabilité, propriété intellectuelle.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/cgu' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/cgu' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

export default function CguPage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-8">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Retour à l’accueil
        </Link>

        <h1 className="text-3xl sm:text-4xl mb-3">Conditions générales d’utilisation</h1>
        <p className="text-ink-soft text-sm mb-10">Dernière mise à jour : 24 septembre 2026.</p>

        <div className="legal-content">
          <h2>1. Objet</h2>
          <p>
            Les présentes conditions encadrent l’utilisation du site mylovelab.fr, du test de couple et du programme qui l’accompagne (ensemble, « le
            service »), édités par la personne identifiée dans les <Link href="/mentions-legales">mentions légales</Link> (« nous »). En utilisant le service,
            tu acceptes ces conditions. Si tu ne les acceptes pas, n’utilise pas le service.
          </p>

          <h2>2. Accès et âge</h2>
          <p>
            Le service est accessible gratuitement, sans inscription, à toute personne âgée d’<strong>au moins 15 ans</strong> (âge à partir duquel une personne
            peut consentir seule au traitement de ses données en France). Le test et le programme abordent la vie de couple, y compris l’intimité : le test
            vérifie l’âge à la question « date de naissance » et ne peut pas être poursuivi en dessous de 15 ans. Nous pouvons faire évoluer, suspendre ou
            interrompre tout ou partie du service, notamment pour maintenance, sans préavis ni indemnité.
          </p>

          <h2>3. Ce que le service est, et ce qu’il n’est pas</h2>
          <p>
            MyLoveLab propose un test qui décrit ta relation sur sept dimensions et un programme d’exercices pour la faire progresser, construits à partir de la
            recherche en psychologie du couple (voir <Link href="/methode">la méthode</Link>). Il s’agit d’<strong>un outil d’information et d’auto-réflexion</strong>.
            Ce n’est ni un diagnostic, ni un avis médical ou psychologique, ni une thérapie de couple, et il ne remplace aucun suivi par un professionnel de santé.
            Les résultats reposent sur tes propres réponses ; ils décrivent ton regard sur ta relation à un moment donné et ne prédisent pas son avenir. Le score
            n’a pas fait l’objet d’une validation scientifique indépendante.
          </p>
          <p>
            <strong>En cas de danger ou de violence</strong>, le service n’est pas l’outil adapté : appelle le 17 (ou le 112), le 3919 (violences, gratuit et
            anonyme) ou le 3114 (prévention du suicide, 24 h sur 24). Voir aussi notre page <Link href="/relation-toxique">Relation toxique</Link>.
          </p>

          <h2>4. Tes données</h2>
          <p>
            Tes réponses et ta progression sont enregistrées uniquement dans ton navigateur et ne nous sont pas transmises. Les autres traitements (mesure
            d’audience avec ton accord, formulaire de contact) sont décrits dans la{' '}
            <Link href="/politique-confidentialite">politique de confidentialité</Link>, qui fait partie des présentes conditions.
          </p>

          <h2>5. Utilisation acceptable</h2>
          <p>
            Tu t’engages à utiliser le service pour toi-même et de bonne foi. Il est interdit d’en perturber le fonctionnement, d’en extraire les contenus de
            façon automatisée, de le reproduire ou de le revendre, ou de l’utiliser pour évaluer une autre personne à son insu. Le test et le programme
            s’appuient sur tes propres réponses : tu restes seul juge des décisions que tu prends dans ta vie personnelle.
          </p>

          <h2>6. Propriété intellectuelle</h2>
          <p>
            Le site, sa marque, ses textes, ses visuels, son questionnaire, ses portraits, son programme et son code sont protégés par le droit de la propriété
            intellectuelle et nous appartiennent ou font l’objet d’une licence. Toute reproduction, représentation ou réutilisation, totale ou partielle, sans
            notre autorisation écrite est interdite, à l’exception des courtes citations avec mention de la source. Les podcasts, ouvrages et travaux de
            recherche cités appartiennent à leurs auteurs et éditeurs respectifs.
          </p>

          <h2>7. Responsabilité</h2>
          <p>
            Nous mettons tout en œuvre pour proposer un service fiable et des contenus exacts, sans pouvoir garantir l’absence d’erreur ou d’interruption.
            Dans les limites autorisées par la loi, notre responsabilité ne saurait être engagée pour les décisions que tu prends à partir des contenus du
            service, ni pour les dommages indirects liés à son utilisation. Les contenus tiers accessibles par lien ou par lecteur intégré (podcasts, réseaux
            sociaux) relèvent de la responsabilité de leurs éditeurs.
          </p>

          <h2>8. Évolutions du service et des conditions</h2>
          <p>
            Le service est aujourd’hui gratuit. Si une offre payante est proposée un jour, elle fera l’objet de conditions générales de vente distinctes,
            présentées avant tout paiement. Nous pouvons modifier les présentes conditions ; la version en vigueur est celle publiée sur cette page, avec sa
            date de mise à jour.
          </p>

          <h2>9. Droit applicable</h2>
          <p>
            Les présentes conditions sont soumises au droit français. En cas de litige, et à défaut de solution amiable après nous avoir écrit, les tribunaux
            français sont compétents, sous réserve des règles protectrices applicables aux consommateurs.
          </p>

          <h2>10. Contact</h2>
          <p>
            Pour toute question sur ces conditions : <a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a> ou la page{' '}
            <Link href="/contact">contact</Link>.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
