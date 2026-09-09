import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Manrope, Roboto } from 'next/font/google';
import JsonLd from '../components/JsonLd';
import './globals.css';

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
const DEFAULT_TITLE = 'MyLoveLab : le test qui révèle où en est ton couple';
const DEFAULT_DESCRIPTION =
  'Test de couple adaptatif en 15 minutes, fondé sur Gottman, Bowlby et Johnson. Score sur 7 dimensions, 24 portraits relationnels, parcours guidé à deux.';

/**
 * Métadonnées par défaut. Chaque page.tsx exporte ses propres title,
 * description et alternates.canonical ; le template ajoute la marque.
 * La home (/) est servie depuis public/landing.html et porte ses propres
 * balises en dur.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: SITE_NAME,
    url: '/',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/og-image.png'],
  },
  robots: { index: true, follow: true },
};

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

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: 'fr-FR',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${roboto.variable}`}>
      <body>
        {children}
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
      </body>
    </html>
  );
}
