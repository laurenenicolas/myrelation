import { Inter, Instrument_Serif } from 'next/font/google';

/**
 * Layout dédié à la page de garde /access — charge spécifiquement
 * Instrument Serif (pour le titre) et Inter (pour le corps de texte),
 * pour donner une identité "premium" distincte du reste du site (qui
 * utilise Manrope + Roboto).
 *
 * Si tu veux unifier plus tard avec la typo du reste du site, supprime
 * ce layout et le composant utilisera Manrope/Roboto comme partout.
 */

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-access-body',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-access-display',
  display: 'swap',
});

export default function AccessLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${inter.variable} ${instrumentSerif.variable}`}>
      {children}
    </div>
  );
}
