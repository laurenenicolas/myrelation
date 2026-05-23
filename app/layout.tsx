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
  title: 'MyRelation · Le test qui révèle ce qui se passe vraiment dans ton couple',
  description:
    "Un test adaptatif de 15 minutes inspiré des recherches Gottman, Joel (PNAS), Bowlby, Johnson EFT et Chapman. 7 dimensions, 24 portraits relationnels, gratuit et confidentiel.",
  icons: { icon: '/logo.png' },
};

export const viewport: Viewport = {
  themeColor: '#FFF8F0',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${manrope.variable} ${roboto.variable}`}>
      <head>
        {/* Microsoft Clarity */}
        <Script id="ms-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "wu92rr32yp");`}
        </Script>
        {/* Google Analytics 4 */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-CE0CDHM7KM"
          strategy="afterInteractive"
        />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-CE0CDHM7KM');`}
        </Script>
      </head>
      <body>{children}</body>
    </html>
  );
}
