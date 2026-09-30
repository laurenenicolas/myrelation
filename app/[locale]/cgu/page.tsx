import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

const PATH = '/cgu';

const META = {
  fr: {
    title: 'Conditions générales d’utilisation',
    description:
      'Les règles d’utilisation du site, du test et du programme MyLoveLab : accès, âge, nature du service, responsabilité, propriété intellectuelle.',
  },
  en: {
    title: 'Terms of use',
    description:
      'The rules for using the MyLoveLab site, test and program: access, age, nature of the service, liability, intellectual property.',
  },
};

const STR = {
  fr: {
    back: 'Retour à l’accueil',
    h1: 'Conditions générales d’utilisation',
    updated: 'Dernière mise à jour : 24 septembre 2026.',
    courtesy: '',
    h1s: '1. Objet',
    s1a: 'Les présentes conditions encadrent l’utilisation du site mylovelab.fr, du test de couple et du programme qui l’accompagne (ensemble, « le service »), édités par la personne identifiée dans les ',
    s1link: 'mentions légales',
    s1b: ' (« nous »). En utilisant le service, tu acceptes ces conditions. Si tu ne les acceptes pas, n’utilise pas le service.',
    h2s: '2. Accès et âge',
    s2a: 'Le service est accessible gratuitement, sans inscription, à toute personne âgée d’',
    s2strong: 'au moins 15 ans',
    s2b: ' (âge à partir duquel une personne peut consentir seule au traitement de ses données en France). Le test et le programme abordent la vie de couple, y compris l’intimité : le test vérifie l’âge à la question « date de naissance » et ne peut pas être poursuivi en dessous de 15 ans. Nous pouvons faire évoluer, suspendre ou interrompre tout ou partie du service, notamment pour maintenance, sans préavis ni indemnité.',
    h3s: '3. Ce que le service est, et ce qu’il n’est pas',
    s3a: 'MyLoveLab propose un test qui décrit ta relation sur sept dimensions et un programme d’exercices pour la faire progresser, construits à partir de la recherche en psychologie du couple (voir ',
    s3link: 'la méthode',
    s3b: '). Il s’agit d’',
    s3strong: 'un outil d’information et d’auto-réflexion',
    s3c: '. Ce n’est ni un diagnostic, ni un avis médical ou psychologique, ni une thérapie de couple, et il ne remplace aucun suivi par un professionnel de santé. Les résultats reposent sur tes propres réponses ; ils décrivent ton regard sur ta relation à un moment donné et ne prédisent pas son avenir. Le score n’a pas fait l’objet d’une validation scientifique indépendante.',
    s3dstrong: 'En cas de danger ou de violence',
    s3d: ', le service n’est pas l’outil adapté : appelle le 17 (ou le 112), le 3919 (violences, gratuit et anonyme) ou le 3114 (prévention du suicide, 24 h sur 24). Voir aussi notre page ',
    s3dlink: 'Relation toxique',
    s3e: '.',
    h4s: '4. Tes données',
    s4a: 'Tes réponses et ta progression sont enregistrées uniquement dans ton navigateur et ne nous sont pas transmises. Les autres traitements (mesure d’audience avec ton accord, formulaire de contact) sont décrits dans la ',
    s4link: 'politique de confidentialité',
    s4b: ', qui fait partie des présentes conditions.',
    h5s: '5. Utilisation acceptable',
    s5: 'Tu t’engages à utiliser le service pour toi-même et de bonne foi. Il est interdit d’en perturber le fonctionnement, d’en extraire les contenus de façon automatisée, de le reproduire ou de le revendre, ou de l’utiliser pour évaluer une autre personne à son insu. Le test et le programme s’appuient sur tes propres réponses : tu restes seul juge des décisions que tu prends dans ta vie personnelle.',
    h6s: '6. Propriété intellectuelle',
    s6: 'Le site, sa marque, ses textes, ses visuels, son questionnaire, ses portraits, son programme et son code sont protégés par le droit de la propriété intellectuelle et nous appartiennent ou font l’objet d’une licence. Toute reproduction, représentation ou réutilisation, totale ou partielle, sans notre autorisation écrite est interdite, à l’exception des courtes citations avec mention de la source. Les podcasts, ouvrages et travaux de recherche cités appartiennent à leurs auteurs et éditeurs respectifs.',
    h7s: '7. Responsabilité',
    s7: 'Nous mettons tout en œuvre pour proposer un service fiable et des contenus exacts, sans pouvoir garantir l’absence d’erreur ou d’interruption. Dans les limites autorisées par la loi, notre responsabilité ne saurait être engagée pour les décisions que tu prends à partir des contenus du service, ni pour les dommages indirects liés à son utilisation. Les contenus tiers accessibles par lien ou par lecteur intégré (podcasts, réseaux sociaux) relèvent de la responsabilité de leurs éditeurs.',
    h8s: '8. Évolutions du service et des conditions',
    s8: 'Le service est aujourd’hui gratuit. Si une offre payante est proposée un jour, elle fera l’objet de conditions générales de vente distinctes, présentées avant tout paiement. Nous pouvons modifier les présentes conditions ; la version en vigueur est celle publiée sur cette page, avec sa date de mise à jour.',
    h9s: '9. Droit applicable',
    s9: 'Les présentes conditions sont soumises au droit français. En cas de litige, et à défaut de solution amiable après nous avoir écrit, les tribunaux français sont compétents, sous réserve des règles protectrices applicables aux consommateurs.',
    h10s: '10. Contact',
    s10a: 'Pour toute question sur ces conditions : ',
    s10b: ' ou la page ',
    s10link: 'contact',
    s10c: '.',
  },
  en: {
    back: 'Back to home',
    h1: 'Terms of use',
    updated: 'Last updated: September 24, 2026.',
    courtesy: 'This is a courtesy translation. The French version prevails and the service is governed by French law.',
    h1s: '1. Purpose',
    s1a: 'These terms govern the use of the mylovelab.fr site, the couple test and the program that goes with it (together, “the service”), published by the person identified in the ',
    s1link: 'legal notice',
    s1b: ' (“we”). By using the service, you accept these terms. If you don’t accept them, please don’t use the service.',
    h2s: '2. Access and age',
    s2a: 'The service is free to use, with no sign-up, for anyone aged ',
    s2strong: 'at least 15',
    s2b: ' (the age from which a person can consent on their own to the processing of their data in France). The test and the program deal with life as a couple, including intimacy: the test checks your age at the “date of birth” question and cannot be continued under 15. We may change, suspend or stop all or part of the service, in particular for maintenance, without notice or compensation.',
    h3s: '3. What the service is, and what it is not',
    s3a: 'MyLoveLab offers a test that describes your relationship across seven dimensions and a program of exercises to help it grow, built on research in couple psychology (see ',
    s3link: 'the method',
    s3b: '). It is ',
    s3strong: 'a tool for information and self-reflection',
    s3c: '. It is not a diagnosis, medical or psychological advice, or couples therapy, and it does not replace care from a health professional. The results rely on your own answers. They describe how you see your relationship at a given moment and do not predict its future. The score has not been independently validated by scientific studies.',
    s3dstrong: 'In case of danger or violence',
    s3d: ', the service is not the right tool. In France, call 17 (or 112), 3919 (domestic violence, free and anonymous) or 3114 (suicide prevention, 24/7). Elsewhere, contact your local emergency number or domestic violence helpline. See also our ',
    s3dlink: 'Toxic relationship',
    s3e: ' page.',
    h4s: '4. Your data',
    s4a: 'Your answers and your progress are saved only in your browser and are not sent to us. The other processing (audience measurement with your consent, contact form) is described in the ',
    s4link: 'privacy policy',
    s4b: ', which is part of these terms.',
    h5s: '5. Acceptable use',
    s5: 'You agree to use the service for yourself and in good faith. You may not disrupt how it works, extract its content by automated means, copy or resell it, or use it to assess another person without their knowledge. The test and the program rely on your own answers: you remain the only judge of the decisions you make in your personal life.',
    h6s: '6. Intellectual property',
    s6: 'The site, its brand, texts, visuals, questionnaire, profiles, program and code are protected by intellectual property law and belong to us or are used under license. Any reproduction, performance or reuse, in whole or in part, without our written permission is prohibited, except for short quotations that credit the source. The podcasts, books and research works cited belong to their respective authors and publishers.',
    h7s: '7. Liability',
    s7: 'We do everything we can to offer a reliable service and accurate content, but we cannot guarantee that it will be free of errors or interruptions. To the extent permitted by law, we cannot be held liable for the decisions you make based on the content of the service, or for indirect damages linked to its use. Third-party content reached through a link or an embedded player (podcasts, social networks) is the responsibility of its publishers.',
    h8s: '8. Changes to the service and to the terms',
    s8: 'The service is currently free. If a paid offer is ever introduced, it will have its own separate terms of sale, shown before any payment. We may change these terms. The version in force is the one published on this page, with its update date.',
    h9s: '9. Governing law',
    s9: 'These terms are governed by French law. In the event of a dispute, and failing an amicable solution after you have written to us, the French courts have jurisdiction, subject to the protective rules that apply to consumers.',
    h10s: '10. Contact',
    s10a: 'For any question about these terms: ',
    s10b: ' or the ',
    s10link: 'contact',
    s10c: ' page.',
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

export default async function CguPage({ params }: { params: Promise<{ locale: string }> }) {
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

          <h2>{s.h1s}</h2>
          <p>
            {s.s1a}<Link href={p('/mentions-legales')}>{s.s1link}</Link>{s.s1b}
          </p>

          <h2>{s.h2s}</h2>
          <p>
            {s.s2a}<strong>{s.s2strong}</strong>{s.s2b}
          </p>

          <h2>{s.h3s}</h2>
          <p>
            {s.s3a}<Link href={p('/methode')}>{s.s3link}</Link>{s.s3b}<strong>{s.s3strong}</strong>{s.s3c}
          </p>
          <p>
            <strong>{s.s3dstrong}</strong>{s.s3d}<Link href={p('/relation-toxique')}>{s.s3dlink}</Link>{s.s3e}
          </p>

          <h2>{s.h4s}</h2>
          <p>
            {s.s4a}<Link href={p('/politique-confidentialite')}>{s.s4link}</Link>{s.s4b}
          </p>

          <h2>{s.h5s}</h2>
          <p>{s.s5}</p>

          <h2>{s.h6s}</h2>
          <p>{s.s6}</p>

          <h2>{s.h7s}</h2>
          <p>{s.s7}</p>

          <h2>{s.h8s}</h2>
          <p>{s.s8}</p>

          <h2>{s.h9s}</h2>
          <p>{s.s9}</p>

          <h2>{s.h10s}</h2>
          <p>
            {s.s10a}<a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>{s.s10b}<Link href={p('/contact')}>{s.s10link}</Link>{s.s10c}
          </p>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
