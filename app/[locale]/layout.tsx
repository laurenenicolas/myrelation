import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { notFound } from 'next/navigation';
import { Manrope, Roboto } from 'next/font/google';
import JsonLd from '../../components/JsonLd';
import { LocaleProvider } from '../../components/i18n/LocaleProvider';
import { PwaRegister } from '../../components/pwa/PwaRegister';
import { InstallBanner } from '../../components/pwa/InstallBanner';
import { EN_PUBLIC, LOCALES, isLocale, langTag, ogLocale, type Locale } from '../../lib/i18n';
import '../globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-body',
  display: 'swap',
});

const SITE_URL = 'https://www.mylovelab.fr';
const SITE_NAME = 'MyLoveLab';

const DEFAULTS: Record<Locale, { title: string; description: string }> = {
  fr: {
    title: 'MyLoveLab : le test qui révèle où en est ton couple',
    description:
      'Test de couple adaptatif en 15 minutes, fondé sur Gottman, Bowlby et Johnson. Score sur 7 dimensions, 24 portraits relationnels, programme guidé au quotidien.',
  },
  en: {
    title: 'MyLoveLab: the test that shows where your relationship really stands',
    description:
      'A 15-minute adaptive couple test built on Gottman, attachment theory and Sue Johnson. Scores on 7 dimensions, 24 relationship profiles, a guided daily program.',
  },
};

/**
 * Le français vit à la racine (/test), l'anglais sous /en (/en/test) : voir
 * docs/i18n-plan.md. Ce layout est le layout racine des deux langues.
 * Les pages anglaises restent en noindex tant que leur traduction n'est pas
 * ouverte (EN_PUBLIC dans lib/i18n.ts).
 */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const d = DEFAULTS[locale];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.title, template: `%s · ${SITE_NAME}` },
    description: d.description,
    applicationName: SITE_NAME,
    // Application installable (PWA) : manifeste généré par app/manifest.ts,
    // balises iPhone (plein écran une fois ajoutée à l'écran d'accueil).
    // L'icône Apple vient de app/apple-icon.png (fond crème, 180 px).
    manifest: '/manifest.webmanifest',
    appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'default' },
    // Next n'émet plus que « mobile-web-app-capable » ; les iPhone plus anciens lisent encore la balise Apple.
    other: { 'apple-mobile-web-app-capable': 'yes' },
    openGraph: {
      type: 'website',
      locale: ogLocale(locale),
      siteName: SITE_NAME,
      url: locale === 'en' ? '/en' : '/',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: { card: 'summary_large_image', images: ['/og-image.png'] },
    robots: locale === 'en' && !EN_PUBLIC ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: '#FFF8F0',
};

// Données structurées globales, présentes sur toutes les pages Next.
const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  email: 'contact@mylovelab.fr',
  sameAs: ['https://instagram.com/mylovelab.co'],
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: locale === 'en' ? `${SITE_URL}/en` : SITE_URL,
    inLanguage: langTag(locale),
  };

  return (
    <html lang={locale === 'en' ? 'en' : 'fr'} className={`${manrope.variable} ${roboto.variable}`}>
      <body>
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
        <JsonLd data={organization} />
        <JsonLd data={website} />
        {/*
          Consentement cookies + chargement conditionnel de Clarity + GA4.
          Le script /cookie-consent.js (dans public/) gère :
          - le bandeau "Accepter / Refuser" à la 1re visite
          - le stockage du choix dans localStorage
          - le chargement de Microsoft Clarity (wu92rr32yp) et Google Analytics 4 (G-CE0CDHM7KM) UNIQUEMENT si "accepted"
          - window.resetCookieConsent() pour revenir sur son choix (utilisé sur /politique-confidentialite)
          Aucun tracking n'est chargé tant que l'utilisateur n'a pas cliqué "Accepter".
          lazyOnload : le bandeau n'a pas besoin d'être prioritaire sur le rendu.
        */}
        <Script src="/cookie-consent.js" strategy="lazyOnload" />
        {/* Service worker + invitation d'installation (voir components/pwa/). Ne rend rien. */}
        <PwaRegister />
        {/* Bandeau « Installer l'application », dès l'arrivée (après le choix cookies), jamais si déjà installée. */}
        <InstallBanner />
      </body>
    </html>
  );
}
