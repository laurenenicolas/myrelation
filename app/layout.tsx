import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Manrope, Roboto } from 'next/font/google';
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

export const metadata: Metadata = {
  title: 'MyLoveLab · Le test qui révèle ce qui se passe vraiment dans ton couple',
  description:
    "Un test adaptatif de 15 minutes inspiré des recherches Gottman, Joel (PNAS), Bowlby, Johnson EFT et Chapman. 7 dimensions, 24 portraits relationnels, confidentiel.",
  icons: { icon: '/logo.png' },
  openGraph: {
    type: 'website',
    siteName: 'MyLoveLab',
    title: 'MyLoveLab · Le test qui révèle ce qui se passe vraiment dans ton couple',
    description:
      'Un test adaptatif de 15 minutes inspiré des recherches Gottman, Bowlby et Chapman. 7 dimensions, 24 portraits relationnels.',
    url: 'https://www.mylovelab.fr',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'MyLoveLab' }],
    locale: 'fr_FR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MyLoveLab · Le test qui révèle ce qui se passe vraiment dans ton couple',
    description:
      'Un test adaptatif de 15 minutes pour comprendre ton couple. 7 dimensions, 24 portraits.',
    images: ['/og-image.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#FFF8F0',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${roboto.variable}`}>
      <head>
        {/*
          Consentement cookies + chargement conditionnel de Clarity + GA4.
          Le script /cookie-consent.js (dans public/) gère :
          - le bandeau "Accepter / Refuser" à la 1re visite
          - le stockage du choix dans localStorage
          - le chargement de Microsoft Clarity (wu92rr32yp) et Google Analytics 4 (G-CE0CDHM7KM) UNIQUEMENT si "accepted"
          - window.resetCookieConsent() pour revenir sur son choix (utilisé sur /politique-confidentialite)
          Aucun tracking n'est chargé tant que l'utilisateur n'a pas cliqué "Accepter".
        */}
        <Script src="/cookie-consent.js" strategy="afterInteractive" />
      </head>
      <body>{children}</body>
    </html>
  );
}
