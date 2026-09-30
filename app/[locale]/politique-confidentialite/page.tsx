import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { CookieStatus } from './CookieStatus';
import '../../../components/site/site.css';

const TITLE = 'Politique de confidentialité';
const DESCRIPTION =
  'Comment MyLoveLab traite tes données : test et programme stockés uniquement dans ton navigateur, mesure d’audience avec ton accord, formulaire de contact, tes droits.';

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
          Retour à l’accueil
        </Link>

        <h1 className="text-3xl sm:text-4xl mb-3">Politique de confidentialité</h1>
        <p className="text-ink-soft text-sm mb-10">Dernière mise à jour : 24 septembre 2026.</p>

        <div className="legal-content">
          <p>
            Cette page explique, sans jargon, quelles données le site mylovelab.fr utilise, pourquoi, combien de temps, et quels sont tes droits.
            Elle s’applique au site, au test et au programme. En résumé : <strong>tes réponses au test et ton programme restent dans ton navigateur</strong> et
            ne nous sont jamais envoyés ; les seuls traitements de notre côté sont la mesure d’audience, avec ton accord, et le formulaire de contact.
          </p>

          <h2>1. Qui est responsable du traitement</h2>
          <p>
            Le responsable du traitement est l’éditeur du site, identifié dans les <Link href="/mentions-legales">mentions légales</Link>.
            Pour toute question ou demande concernant tes données : <a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>.
          </p>

          <h2>2. Le test et le programme : des données qui restent chez toi</h2>
          <p>
            Le site fonctionne <strong>sans compte et sans inscription</strong>. Tout ce que tu saisis dans le test et dans le programme est enregistré
            <strong> uniquement dans la mémoire locale de ton navigateur</strong> (le « stockage local »), sur ton appareil. Ces informations
            <strong> ne sont pas transmises à nos serveurs</strong>, et nous n’y avons pas accès. Elles servent seulement à calculer tes résultats et à
            personnaliser le programme sur ton appareil.
          </p>
          <p>
            Concrètement, ton navigateur peut conserver : ton prénom et celui de ton ou ta partenaire, vos dates de naissance et la date de début de votre couple,
            tes réponses au test et les scores qui en découlent (dont ton style d’attachement et tes portraits), ta progression dans le programme, tes réponses aux
            exercices, tes mémos favoris, la photo de profil que tu peux ajouter dans le programme (réduite et enregistrée dans ton navigateur, jamais envoyée) et
            ton consentement aux cookies. Certaines de ces réponses portent sur ta vie affective, intime et sexuelle : ce sont des
            <strong> données dites sensibles</strong>. Elles sont précisément la raison pour laquelle nous avons choisi de ne rien stocker de notre côté.
          </p>
          <p>
            Ces informations restent sur ton appareil tant que tu ne les effaces pas. Pour les supprimer : le bouton « Supprimer toutes mes données de cet appareil » dans{' '}
            <Link href="/programme/profil">Mon profil</Link> (l’avatar en haut à droite du programme), le bouton « Refaire le test » sur la page de résultats, ou l’effacement
            des données de site dans les réglages de ton navigateur. <strong>Sur un appareil partagé</strong>, pense à les effacer après usage.
          </p>

          <h2>3. Mesure d’audience : seulement avec ton accord</h2>
          <p>
            Pour comprendre comment le site est utilisé et l’améliorer, nous utilisons deux outils de mesure d’audience : <strong>Microsoft Clarity</strong>
            (Microsoft Ireland Operations Ltd) et <strong>Google Analytics 4</strong> (Google Ireland Ltd). Ils ne sont chargés
            <strong> qu’après ton consentement</strong>, donné via le bandeau affiché à ta première visite. Si tu refuses, aucun de ces outils n’est chargé et
            aucun cookie de mesure n’est déposé. Ton choix, accepté ou refusé, est conservé 6 mois, puis nous te le redemandons. Tu peux le modifier à tout
            moment en bas de cette page.
          </p>
          <p>
            Ces outils collectent des données de navigation : pages consultées, clics, déplacements, type d’appareil et de navigateur, pays approximatif,
            adresse IP tronquée. Clarity enregistre aussi des sessions de navigation sous forme de « rejeu » anonymisé ; les zones du test et du programme y sont
            <strong> masquées</strong>, de sorte que tes réponses n’y apparaissent pas. Base légale : ton consentement. Durée des cookies : jusqu’à 13 mois pour
            Google Analytics (cookies <code>_ga</code>), jusqu’à 12 mois pour Clarity (cookies <code>_clck</code>, <code>_clsk</code>, <code>CLID</code>,{' '}
            <code>MUID</code>). Ces sociétés peuvent transférer des données vers les États-Unis ; ces transferts sont encadrés par le cadre de protection des
            données UE-États-Unis (Data Privacy Framework) et, à défaut, par les clauses contractuelles types de la Commission européenne.
          </p>

          <h2>4. Formulaire de contact</h2>
          <p>
            Si tu nous écris via la page <Link href="/contact">contact</Link>, nous traitons ton nom ou prénom, ton adresse e-mail, ton numéro de téléphone si tu
            le renseignes, l’objet, ton message et tes éventuelles pièces jointes, dans le seul but de te répondre. Base légale : notre intérêt légitime à
            répondre aux demandes qui nous sont adressées. Le formulaire est acheminé par le prestataire <strong>FormSubmit</strong> (formsubmit.co), qui
            transmet ton message à notre adresse e-mail ; tu peux aussi nous écrire directement à contact@mylovelab.fr sans passer par ce prestataire.
            Nous conservons les échanges le temps de traiter ta demande, puis au maximum 12 mois.
          </p>

          <h2>5. Hébergement et journaux techniques</h2>
          <p>
            Le site est hébergé par <strong>Vercel Inc.</strong> (États-Unis, certifié au Data Privacy Framework UE-États-Unis). Comme tout hébergeur, Vercel
            génère des journaux techniques (adresse IP, navigateur, page demandée, date) nécessaires au fonctionnement et à la sécurité du service, conservés pour
            une courte durée. Nous n’utilisons pas ces journaux pour t’identifier.
          </p>

          <h2>6. Lecteurs de podcasts et liens externes</h2>
          <p>
            Sur la page <Link href="/podcasts">Podcasts</Link>, les lecteurs Spotify et Apple Podcasts ne se chargent que si tu cliques dessus. À partir de ce
            clic, ces services peuvent déposer leurs propres cookies, selon leurs politiques respectives. Le site contient aussi des liens vers des services
            tiers (Instagram, un formulaire Google pour s’inscrire à la bêta, les sites des podcasts) qui appliquent leurs propres règles.
          </p>

          <h2>7. Âge</h2>
          <p>
            Le test et le programme abordent la vie de couple, y compris l’intimité. Ils s’adressent aux personnes d’au moins 15 ans, âge à partir duquel
            une personne peut consentir seule au traitement de ses données en France ; le test vérifie l’âge à la question « date de naissance » et s’arrête en
            dessous. Nous ne collectons pas sciemment de données concernant des enfants de moins de 15 ans ; si tu es parent d’un enfant qui aurait utilisé le
            site, écris-nous.
          </p>

          <h2>8. Tes droits</h2>
          <p>
            Conformément au règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés, tu disposes d’un droit d’accès,
            de rectification, d’effacement, de limitation, d’opposition et de portabilité sur les données te concernant que nous traitons, ainsi que du droit
            de retirer ton consentement à tout moment et de définir des directives sur le sort de tes données après ton décès. Pour les données stockées dans ton
            navigateur, tu en as directement le contrôle (voir la section 2). Pour le reste, écris-nous à{' '}
            <a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a> : nous répondons dans un délai d’un mois. Si tu estimes que tes droits ne sont pas
            respectés, tu peux adresser une réclamation à la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">www.cnil.fr</a>).
          </p>

          <h2>9. Sécurité</h2>
          <p>
            Le site est servi en HTTPS. Il n’a ni base de données ni espace de connexion : il n’y a pas de mot de passe à protéger ni de fichier client à
            fuiter. La meilleure protection de tes données reste ton propre appareil : verrouille-le, et efface tes données du site si tu le prêtes.
          </p>

          <h2>10. Modifications</h2>
          <p>
            Cette politique peut évoluer, par exemple si nous ajoutons un jour un espace avec compte ou une offre payante. La date en haut de page indique la
            dernière version ; les changements importants seront signalés sur le site.
          </p>

          <div className="reset-cookies-card">
            <h2 style={{ marginTop: 0, fontSize: 18 }}>Cookies de mesure d’audience</h2>
            <CookieStatus />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
