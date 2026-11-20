import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { alternatesFor, isLocale, localePath, pick, type Locale } from '../../../lib/i18n';
import { CookieStatus } from './CookieStatus';
import '../../../components/site/site.css';

const PATH = '/politique-confidentialite';

const META = {
  fr: {
    title: 'Politique de confidentialité',
    description:
      'Comment MyLoveLab traite tes données : test et programme stockés dans ton navigateur, compte Duo facultatif hébergé en Europe, mesure d’audience avec ton accord, formulaire de contact, tes droits.',
    twitter: 'Comment MyLoveLab traite tes données.',
  },
  en: {
    title: 'Privacy policy',
    description:
      'How MyLoveLab handles your data: test and program stored in your browser, optional Duo account hosted in Europe, audience measurement with your consent, contact form, your rights.',
    twitter: 'How MyLoveLab handles your data.',
  },
};

const STR = {
  fr: {
    back: 'Retour à l’accueil',
    h1: 'Politique de confidentialité',
    updated: 'Dernière mise à jour : 20 novembre 2026.',
    courtesy: '',
    intro1: 'Cette page explique, sans jargon, quelles données le site mylovelab.fr utilise, pourquoi, combien de temps, et quels sont tes droits. Elle s’applique au site, au test, au programme et au Mode Duo. En résumé : ',
    introStrong: 'tes réponses au test et ton programme restent dans ton navigateur',
    intro2: ' et ne nous sont jamais envoyés ; les traitements de notre côté sont la mesure d’audience, avec ton accord, le formulaire de contact, et, si tu choisis de créer un compte pour le Mode Duo, les quelques données partagées avec ton ou ta partenaire décrites à la section 3.',

    h1s: '1. Qui est responsable du traitement',
    r1a: 'Le responsable du traitement est l’éditeur du site, identifié dans les ',
    r1link: 'mentions légales',
    r1b: '. Pour toute question ou demande concernant tes données : ',
    r1c: '.',

    h2s: '2. Le test et le programme : des données qui restent chez toi',
    a1a: 'Le site fonctionne ',
    a1s1: 'sans compte obligatoire',
    a1b: '. Tout ce que tu saisis dans le test et dans le programme est enregistré',
    a1s2: ' uniquement dans la mémoire locale de ton navigateur',
    a1c: ' (le « stockage local »), sur ton appareil. Ces informations',
    a1s3: ' ne sont pas transmises à nos serveurs',
    a1d: ', et nous n’y avons pas accès. Elles servent seulement à calculer tes résultats et à personnaliser le programme sur ton appareil.',
    a2a: 'Concrètement, ton navigateur peut conserver : ton prénom et celui de ton ou ta partenaire, vos dates de naissance et la date de début de votre couple, tes réponses au test et les scores qui en découlent (dont ton style d’attachement et tes portraits), ta progression dans le programme, tes réponses aux exercices, tes mémos favoris, les dates importantes et les fêtes que tu choisis d’afficher dans le calendrier du programme, les notes de ton carnet (idées cadeaux, sorties, envies), la photo de profil que tu peux ajouter dans le programme (réduite et enregistrée dans ton navigateur, jamais envoyée), les prénoms saisis dans les jeux à deux ainsi que les cartes déjà vues et les listes gardées (sujets à creuser, bucket list), et ton consentement aux cookies. Certaines de ces réponses portent sur ta vie affective, intime et sexuelle : ce sont des',
    a2s: ' données dites sensibles',
    a2b: '. Elles sont précisément la raison pour laquelle nous avons choisi de ne rien stocker de notre côté.',
    a3a: 'Ces informations restent sur ton appareil tant que tu ne les effaces pas. Pour les supprimer : le bouton « Supprimer toutes mes données de cet appareil » dans ',
    a3link: 'Mon profil',
    a3b: ' (l’avatar en haut à droite du programme), le bouton « Refaire le test » sur la page de résultats, ou l’effacement des données de site dans les réglages de ton navigateur. ',
    a3s: 'Sur un appareil partagé',
    a3c: ', pense à les effacer après usage.',

    hDuo: '3. Le Mode Duo : un compte facultatif pour relier deux programmes',
    du1a: 'Le ',
    du1s: 'Mode Duo',
    du1b: ' permet de relier ton compte à celui de ton ou ta partenaire pour partager quelques éléments entre vous deux. Il est facultatif : le test, le programme et les jeux restent utilisables sans compte. Base légale : ton consentement, donné à la création du compte (case à cocher) et retirable à tout moment en supprimant ton compte ; et l’exécution du service que tu demandes (relier deux comptes suppose d’enregistrer ce lien).',
    du2a: 'Quand tu crées un compte, nous enregistrons sur nos serveurs : ton adresse e-mail et ton mot de passe (stocké haché, jamais en clair), le prénom que tu choisis d’afficher, et le lien entre ton compte et celui de ton ou ta partenaire (avec le code d’invitation, valable 7 jours). Une fois reliés, sont aussi enregistrés : ta météo du jour (un choix parmi six), tes réponses à la question du jour, les pensées que vous vous envoyez, un résumé de ta progression (série, niveaux atteints, dernière session) et, seulement si tu laisses l’option activée, tes scores du test par dimension et ton style d’attachement, ainsi que les dates importantes que tu choisis de partager. Enfin, une sauvegarde de ton test et de ton programme (les mêmes données que celles de la section 2) est faite chaque jour sur ton compte pour que tu puisses les retrouver sur un nouvel appareil : cette sauvegarde est strictement personnelle et n’est jamais visible par ton ou ta partenaire.',
    du3a: 'Ces données ne sont lisibles que par les deux membres du duo : des règles de sécurité appliquées par la base de données elle-même (sécurité par ligne) empêchent tout autre compte d’y accéder. Les scores du test et la météo touchent à ta vie affective : ce sont des ',
    du3s: 'données sensibles',
    du3b: ', que tu partages volontairement et que tu peux cesser de partager à tout moment (option « Partager mes scores du test » dans les réglages du Duo, bouton « Me délier »).',
    du4a: 'Hébergement : ces données sont stockées chez ',
    du4s: 'Supabase',
    du4b: ' (Supabase Inc., États-Unis), sur des serveurs situés dans l’Union européenne (Francfort ou Paris), dans le cadre de son accord de traitement des données (DPA) et, pour les accès de support éventuels depuis les États-Unis, du cadre de protection des données UE-États-Unis.',
    du5a: 'Durées : tes données de compte sont conservées tant que ton compte existe. Les codes d’invitation expirent au bout de 7 jours. Le bouton ',
    du5s: '« Supprimer mon compte »',
    du5b: ' dans l’espace Duo efface immédiatement et définitivement ton compte et tout ce qui y est rattaché (lien du duo, météo, réponses, pensées, résumé, dates partagées, sauvegarde). « Me délier » retire tes réponses et pensées du duo sans supprimer ton compte. Les données de ton appareil (section 2) ne sont pas touchées par ces actions.',

    hNotif: '3 bis. Les rappels par notification : seulement si tu les actives',
    n1a: 'Le site peut être installé comme une application sur ton téléphone. Si tu as un compte, tu peux alors activer des ',
    n1s: 'rappels par notification',
    n1b: ' : un petit mot par jour, à l’heure que tu choisis, pour penser à votre session ludique ; un message le soir où ta série est sur le point de s’arrêter ; et un message quand ton ou ta partenaire rejoint votre duo. Jamais plus d’un rappel du jour par jour, jamais de publicité. Base légale : ton consentement, donné en touchant « Activer mes rappels » puis en autorisant les notifications dans ton navigateur ; aucune demande n’est faite à l’arrivée sur le site.',
    n2: 'Ce qui est enregistré sur nos serveurs quand tu actives les rappels : l’adresse technique fournie par ton navigateur pour cet appareil (elle ne contient ni ton numéro ni ton e-mail) et deux clés de chiffrement qui l’accompagnent, l’heure choisie, ton fuseau horaire, ta langue, et la date du dernier envoi (pour ne pas t’écrire deux fois). Le contenu des rappels transite par le service de notification de ton navigateur ou de ton téléphone (Google, Apple ou Mozilla selon l’appareil), chiffré de bout en bout : ces services ne peuvent pas lire les messages. Les rappels sont envoyés depuis notre serveur (Vercel) qui lit, pour cela, ton résumé de progression du Mode Duo (série, dernière session). Ces données ne sont jamais visibles par ton ou ta partenaire.',
    n3: 'Durées et retrait : ces données sont conservées tant que les rappels sont activés. Le bouton « Désactiver » dans « Mes rappels » les efface pour l’appareil en cours et coupe les envois ; tu peux aussi retirer l’autorisation dans les réglages de ton téléphone ou de ton navigateur, et la suppression de ton compte efface tout. Sur iPhone, les notifications ne fonctionnent qu’une fois l’application ajoutée à l’écran d’accueil.',

    h3s: '4. Mesure d’audience : seulement avec ton accord',
    m1a: 'Pour comprendre comment le site est utilisé et l’améliorer, nous utilisons deux outils de mesure d’audience : ',
    m1s1: 'Microsoft Clarity',
    m1b: '(Microsoft Ireland Operations Ltd) et ',
    m1s2: 'Google Analytics 4',
    m1c: ' (Google Ireland Ltd). Ils ne sont chargés',
    m1s3: ' qu’après ton consentement',
    m1d: ', donné via le bandeau affiché à ta première visite. Si tu refuses, aucun de ces outils n’est chargé et aucun cookie de mesure n’est déposé. Ton choix, accepté ou refusé, est conservé 6 mois, puis nous te le redemandons. Tu peux le modifier à tout moment en bas de cette page.',
    m2a: 'Ces outils collectent des données de navigation : pages consultées, clics, déplacements, type d’appareil et de navigateur, pays approximatif, adresse IP tronquée. Clarity enregistre aussi des sessions de navigation sous forme de « rejeu » anonymisé ; les zones du test et du programme y sont',
    m2s: ' masquées',
    m2b: ', de sorte que tes réponses n’y apparaissent pas. Base légale : ton consentement. Durée des cookies : jusqu’à 13 mois pour Google Analytics (cookies ',
    m2c: '), jusqu’à 12 mois pour Clarity (cookies ',
    m2d: '). Ces sociétés peuvent transférer des données vers les États-Unis ; ces transferts sont encadrés par le cadre de protection des données UE-États-Unis (Data Privacy Framework) et, à défaut, par les clauses contractuelles types de la Commission européenne.',

    h4s: '5. Formulaire de contact',
    c1a: 'Si tu nous écris via la page ',
    c1link: 'contact',
    c1b: ', nous traitons ton nom ou prénom, ton adresse e-mail, ton numéro de téléphone si tu le renseignes, l’objet, ton message et tes éventuelles pièces jointes, dans le seul but de te répondre. Base légale : notre intérêt légitime à répondre aux demandes qui nous sont adressées. Le formulaire est acheminé par le prestataire ',
    c1s: 'FormSubmit',
    c1c: ' (formsubmit.co), qui transmet ton message à notre adresse e-mail ; tu peux aussi nous écrire directement à contact@mylovelab.fr sans passer par ce prestataire. Nous conservons les échanges le temps de traiter ta demande, puis au maximum 12 mois.',

    h5s: '6. Hébergement et journaux techniques',
    v1a: 'Le site est hébergé par ',
    v1s: 'Vercel Inc.',
    v1b: ' (États-Unis, certifié au Data Privacy Framework UE-États-Unis). Comme tout hébergeur, Vercel génère des journaux techniques (adresse IP, navigateur, page demandée, date) nécessaires au fonctionnement et à la sécurité du service, conservés pour une courte durée. Nous n’utilisons pas ces journaux pour t’identifier. Les données du Mode Duo sont hébergées séparément chez Supabase (section 3).',

    h6s: '7. Lecteurs de podcasts et liens externes',
    p1a: 'Sur la page ',
    p1link: 'Podcasts',
    p1b: ', les lecteurs Spotify et Apple Podcasts ne se chargent que si tu cliques dessus. À partir de ce clic, ces services peuvent déposer leurs propres cookies, selon leurs politiques respectives. Le site contient aussi des liens vers des services tiers (Instagram, un formulaire Google pour s’inscrire à la bêta, les sites des podcasts) qui appliquent leurs propres règles.',

    h7s: '8. Âge',
    g1: 'Le test, le programme et le Mode Duo abordent la vie de couple, y compris l’intimité. Ils s’adressent aux personnes d’au moins 15 ans, âge à partir duquel une personne peut consentir seule au traitement de ses données en France ; le test vérifie l’âge à la question « date de naissance » et s’arrête en dessous. Nous ne collectons pas sciemment de données concernant des enfants de moins de 15 ans ; si tu es parent d’un enfant qui aurait utilisé le site, écris-nous.',

    h8s: '9. Tes droits',
    d1a: 'Conformément au règlement général sur la protection des données (RGPD) et à la loi Informatique et Libertés, tu disposes d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité sur les données te concernant que nous traitons, ainsi que du droit de retirer ton consentement à tout moment et de définir des directives sur le sort de tes données après ton décès. Pour les données stockées dans ton navigateur, tu en as directement le contrôle (voir la section 2) ; pour ton compte Duo, les réglages de l’espace Duo te permettent de modifier ton prénom, de cesser le partage et de supprimer ton compte (section 3). Pour le reste, écris-nous à ',
    d1b: ' : nous répondons dans un délai d’un mois. Si tu estimes que tes droits ne sont pas respectés, tu peux adresser une réclamation à la CNIL (',
    d1c: ').',

    h9s: '10. Sécurité',
    x1: 'Le site est servi en HTTPS. Hors Mode Duo, il n’a ni base de données ni espace de connexion : il n’y a pas de mot de passe à protéger ni de fichier client à fuiter. Pour le Mode Duo, les mots de passe sont hachés, les échanges chiffrés, et chaque donnée n’est accessible qu’aux deux comptes reliés grâce à des règles appliquées par la base de données. La meilleure protection de tes données reste ton propre appareil : verrouille-le, choisis un mot de passe que tu n’utilises nulle part ailleurs, et efface tes données du site si tu prêtes ton appareil.',

    h10s: '11. Modifications',
    y1: 'Cette politique peut évoluer, par exemple si nous ajoutons un jour une offre payante ou de nouvelles fonctions au Mode Duo. La date en haut de page indique la dernière version ; les changements importants seront signalés sur le site.',

    cookieTitle: 'Cookies de mesure d’audience',
  },
  en: {
    back: 'Back to home',
    h1: 'Privacy policy',
    updated: 'Last updated: 20 November 2026.',
    courtesy: 'This is a courtesy translation. The French version prevails and the service is governed by French law.',
    intro1: 'This page explains, in plain words, what data the mylovelab.fr site uses, why, for how long, and what your rights are. It applies to the site, the test, the program and Duo mode. In short: ',
    introStrong: 'your test answers and your program stay in your browser',
    intro2: ' and are never sent to us. The processing on our side is audience measurement, with your consent, the contact form, and, if you choose to create an account for Duo mode, the few pieces of data shared with your partner described in section 3.',

    h1s: '1. Who is responsible for the processing',
    r1a: 'The data controller is the site publisher, identified in the ',
    r1link: 'legal notice',
    r1b: '. For any question or request about your data: ',
    r1c: '.',

    h2s: '2. The test and the program: data that stays with you',
    a1a: 'The site works ',
    a1s1: 'without a mandatory account',
    a1b: '. Everything you enter in the test and in the program is saved',
    a1s2: ' only in your browser’s local memory',
    a1c: ' (“local storage”), on your device. This information',
    a1s3: ' is not sent to our servers',
    a1d: ', and we have no access to it. It is used only to calculate your results and to personalize the program on your device.',
    a2a: 'Specifically, your browser may keep: your first name and your partner’s, your dates of birth and the date your relationship began, your test answers and the scores that result (including your attachment style and your profiles), your progress in the program, your answers to the exercises, your favorite memos, the important dates and holidays you choose to show in the program’s calendar, your notebook (gift ideas, outings, wishes), the profile photo you can add in the program (resized and saved in your browser, never sent), the names entered in the games for two along with the cards already seen and the lists you keep (topics to dig into, bucket list), and your cookie consent. Some of these answers concern your emotional, intimate and sexual life: this is what is called',
    a2s: ' sensitive data',
    a2b: '. It is precisely the reason why we chose not to store anything on our side.',
    a3a: 'This information stays on your device until you delete it. To remove it: use the “Delete all my data from this device” button in ',
    a3link: 'My profile',
    a3b: ' (the avatar at the top right of the program), the “Retake the test” button on the results page, or clear the site data in your browser settings. ',
    a3s: 'On a shared device',
    a3c: ', remember to delete it after use.',

    hDuo: '3. Duo mode: an optional account to link two programs',
    du1a: '',
    du1s: 'Duo mode',
    du1b: ' lets you link your account to your partner’s to share a few things between the two of you. It is optional: the test, the program and the games still work without an account. Legal basis: your consent, given when you create the account (checkbox) and withdrawable at any time by deleting your account; and the performance of the service you request (linking two accounts requires storing that link).',
    du2a: 'When you create an account, we store on our servers: your email address and your password (stored hashed, never in clear text), the first name you choose to display, and the link between your account and your partner’s (with the invitation code, valid for 7 days). Once linked, we also store: your weather of the day (one choice out of six), your answers to the question of the day, the thoughts you send each other, a summary of your progress (streak, levels reached, last session) and, only if you leave the option on, your test scores per dimension and your attachment style, as well as the important dates you choose to share. Finally, a backup of your test and program (the same data as in section 2) is made every day on your account so you can get them back on a new device: this backup is strictly personal and never visible to your partner.',
    du3a: 'This data can only be read by the two members of the duo: security rules enforced by the database itself (row-level security) prevent any other account from accessing it. Test scores and weather concern your emotional life: this is ',
    du3s: 'sensitive data',
    du3b: ', which you share voluntarily and can stop sharing at any time (“Share my test scores” option in the Duo settings, “Unlink” button).',
    du4a: 'Hosting: this data is stored with ',
    du4s: 'Supabase',
    du4b: ' (Supabase Inc., United States), on servers located in the European Union (Frankfurt or Paris), under its data processing agreement (DPA) and, for any support access from the United States, the EU-US Data Privacy Framework.',
    du5a: 'Retention: your account data is kept as long as your account exists. Invitation codes expire after 7 days. The ',
    du5s: '“Delete my account”',
    du5b: ' button in the Duo space immediately and permanently erases your account and everything attached to it (duo link, weather, answers, thoughts, summary, shared dates, backup). “Unlink” removes your answers and thoughts from the duo without deleting your account. The data on your device (section 2) is not affected by these actions.',


    hNotif: '3a. Reminder notifications: only if you turn them on',
    n1a: 'The site can be installed as an app on your phone. If you have an account, you can then turn on ',
    n1s: 'reminder notifications',
    n1b: ': one little note a day, at the time you choose, to think of your playful session; a message on the evening your streak is about to end; and a message when your partner joins your duo. Never more than one daily reminder per day, never any advertising. Legal basis: your consent, given by tapping “Turn on my reminders” and then allowing notifications in your browser; nothing is asked when you arrive on the site.',
    n2: 'What is stored on our servers when you turn on reminders: the technical address provided by your browser for this device (it contains neither your phone number nor your email) and the two encryption keys that come with it, the chosen time, your time zone, your language, and the date of the last send (so we never write to you twice). The content of the reminders travels through your browser’s or phone’s notification service (Google, Apple or Mozilla depending on the device), end-to-end encrypted: those services cannot read the messages. Reminders are sent from our server (Vercel), which reads your Duo progress summary (streak, last session) for that purpose. This data is never visible to your partner.',
    n3: 'Retention and withdrawal: this data is kept as long as reminders are on. The “Turn off” button in “My reminders” erases it for the current device and stops the sends; you can also revoke the permission in your phone or browser settings, and deleting your account erases everything. On iPhone, notifications only work once the app has been added to the home screen.',
    h3s: '4. Audience measurement: only with your consent',
    m1a: 'To understand how the site is used and to improve it, we use two audience measurement tools: ',
    m1s1: 'Microsoft Clarity',
    m1b: ' (Microsoft Ireland Operations Ltd) and ',
    m1s2: 'Google Analytics 4',
    m1c: ' (Google Ireland Ltd). They are loaded',
    m1s3: ' only after you consent',
    m1d: ', through the banner shown on your first visit. If you decline, neither tool is loaded and no measurement cookie is set. Your choice, accepted or declined, is kept for 6 months, and then we ask you again. You can change it at any time at the bottom of this page.',
    m2a: 'These tools collect browsing data: pages viewed, clicks, movements, type of device and browser, approximate country, truncated IP address. Clarity also records browsing sessions as an anonymized “replay”. The test and program areas are',
    m2s: ' masked',
    m2b: ' there, so your answers do not appear in it. Legal basis: your consent. Cookie lifetime: up to 13 months for Google Analytics (',
    m2c: ' cookies), up to 12 months for Clarity (',
    m2d: ' cookies). These companies may transfer data to the United States. These transfers are covered by the EU-US Data Privacy Framework and, failing that, by the European Commission’s standard contractual clauses.',

    h4s: '5. Contact form',
    c1a: 'If you write to us through the ',
    c1link: 'contact',
    c1b: ' page, we process your name or first name, your email address, your phone number if you provide it, the subject, your message and any attachments, for the sole purpose of replying to you. Legal basis: our legitimate interest in answering the requests sent to us. The form is delivered by the service provider ',
    c1s: 'FormSubmit',
    c1c: ' (formsubmit.co), which forwards your message to our email address. You can also write to us directly at contact@mylovelab.fr without going through this provider. We keep exchanges for as long as needed to handle your request, then for 12 months at most.',

    h5s: '6. Hosting and technical logs',
    v1a: 'The site is hosted by ',
    v1s: 'Vercel Inc.',
    v1b: ' (United States, certified under the EU-US Data Privacy Framework). Like any host, Vercel generates technical logs (IP address, browser, page requested, date) that are necessary for the service to run and stay secure, and are kept for a short time. We do not use these logs to identify you. Duo mode data is hosted separately with Supabase (section 3).',

    h6s: '7. Podcast players and external links',
    p1a: 'On the ',
    p1link: 'Podcasts',
    p1b: ' page, the Spotify and Apple Podcasts players load only if you click on them. From that click, these services may set their own cookies, according to their own policies. The site also contains links to third-party services (Instagram, a Google form to sign up for the beta, the podcasts’ own sites) that apply their own rules.',

    h7s: '8. Age',
    g1: 'The test, the program and Duo mode deal with life as a couple, including intimacy. They are meant for people aged at least 15, the age from which a person can consent on their own to the processing of their data in France. The test checks your age at the “date of birth” question and stops below that age. We do not knowingly collect data about children under 15. If you are the parent of a child who may have used the site, write to us.',

    h8s: '9. Your rights',
    d1a: 'Under the General Data Protection Regulation (GDPR) and the French Data Protection Act (loi Informatique et Libertés), you have the right of access, rectification, erasure, restriction, objection and portability over the data we process about you, as well as the right to withdraw your consent at any time and to set instructions for what happens to your data after your death. For data stored in your browser, you have direct control over it (see section 2); for your Duo account, the Duo space settings let you change your first name, stop sharing and delete your account (section 3). For everything else, write to us at ',
    d1b: '. We reply within one month. If you believe your rights are not being respected, you can file a complaint with the CNIL, the French data protection authority (',
    d1c: ').',

    h9s: '10. Security',
    x1: 'The site is served over HTTPS. Outside Duo mode, it has no database and no login area: there is no password to protect and no customer file that could leak. For Duo mode, passwords are hashed, exchanges are encrypted, and each piece of data is only accessible to the two linked accounts thanks to rules enforced by the database. The best protection for your data remains your own device: lock it, choose a password you use nowhere else, and delete your site data if you lend your device out.',

    h10s: '11. Changes',
    y1: 'This policy may change, for example if we one day add a paid offer or new features to Duo mode. The date at the top of the page shows the latest version. Important changes will be announced on the site.',

    cookieTitle: 'Audience measurement cookies',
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
    twitter: { title: m.title, description: m.twitter },
  };
}

export default async function PolitiqueConfidentialitePage({ params }: { params: Promise<{ locale: string }> }) {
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

          <p>
            {s.intro1}<strong>{s.introStrong}</strong>{s.intro2}
          </p>

          <h2>{s.h1s}</h2>
          <p>
            {s.r1a}<Link href={p('/mentions-legales')}>{s.r1link}</Link>{s.r1b}<a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>{s.r1c}
          </p>

          <h2>{s.h2s}</h2>
          <p>
            {s.a1a}<strong>{s.a1s1}</strong>{s.a1b}<strong>{s.a1s2}</strong>{s.a1c}<strong>{s.a1s3}</strong>{s.a1d}
          </p>
          <p>
            {s.a2a}<strong>{s.a2s}</strong>{s.a2b}
          </p>
          <p>
            {s.a3a}<Link href={p('/programme/profil')}>{s.a3link}</Link>{s.a3b}<strong>{s.a3s}</strong>{s.a3c}
          </p>

          <h2>{s.hDuo}</h2>
          <p>
            {s.du1a}<strong><Link href={p('/duo')}>{s.du1s}</Link></strong>{s.du1b}
          </p>
          <p>{s.du2a}</p>
          <p>
            {s.du3a}<strong>{s.du3s}</strong>{s.du3b}
          </p>
          <p>
            {s.du4a}<strong>{s.du4s}</strong>{s.du4b}
          </p>
          <p>
            {s.du5a}<strong>{s.du5s}</strong>{s.du5b}
          </p>

          <h2>{s.hNotif}</h2>
          <p>
            {s.n1a}<strong>{s.n1s}</strong>{s.n1b}
          </p>
          <p>{s.n2}</p>
          <p>{s.n3}</p>

          <h2>{s.h3s}</h2>
          <p>
            {s.m1a}<strong>{s.m1s1}</strong>{s.m1b}<strong>{s.m1s2}</strong>{s.m1c}<strong>{s.m1s3}</strong>{s.m1d}
          </p>
          <p>
            {s.m2a}<strong>{s.m2s}</strong>{s.m2b}<code>_ga</code>{s.m2c}<code>_clck</code>{', '}<code>_clsk</code>{', '}<code>CLID</code>{', '}<code>MUID</code>{s.m2d}
          </p>

          <h2>{s.h4s}</h2>
          <p>
            {s.c1a}<Link href={p('/contact')}>{s.c1link}</Link>{s.c1b}<strong>{s.c1s}</strong>{s.c1c}
          </p>

          <h2>{s.h5s}</h2>
          <p>
            {s.v1a}<strong>{s.v1s}</strong>{s.v1b}
          </p>

          <h2>{s.h6s}</h2>
          <p>
            {s.p1a}<Link href={p('/podcasts')}>{s.p1link}</Link>{s.p1b}
          </p>

          <h2>{s.h7s}</h2>
          <p>{s.g1}</p>

          <h2>{s.h8s}</h2>
          <p>
            {s.d1a}<a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>{s.d1b}<a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">www.cnil.fr</a>{s.d1c}
          </p>

          <h2>{s.h9s}</h2>
          <p>{s.x1}</p>

          <h2>{s.h10s}</h2>
          <p>{s.y1}</p>

          <div className="reset-cookies-card">
            <h2 style={{ marginTop: 0, fontSize: 18 }}>{s.cookieTitle}</h2>
            <CookieStatus />
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
