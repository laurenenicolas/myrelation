import Link from 'next/link';
import { supabaseConfigured } from '../../lib/duo/config';
import { LangSwitch } from '../i18n/LangSwitch';
import { InstallLink } from '../pwa/InstallLink';
import { localePath, pick, type Locale } from '../../lib/i18n';

const STR = {
  fr: {
    test: 'Le test de couple en ligne',
    programme: 'Le programme',
    therapie: 'Thérapie de couple en ligne',
    dimensions: 'Les 7 dimensions',
    blog: 'Le blog',
    podcasts: 'Les podcasts',
    jeux: 'Jeux à deux',
    duo: 'Mode Duo',
    methode: 'La méthode',
    recherche: 'La recherche',
    apropos: 'À propos',
    toxique: 'Relation toxique',
    mentions: 'Mentions légales',
    cgu: 'CGU',
    confidentialite: 'Confidentialité',
    contact: 'Contact',
    instagram: 'Instagram MyLoveLab',
    copyright: '© 2026 MyLoveLab. Le test ne remplace pas une thérapie de couple.',
  },
  en: {
    test: 'The online couple test',
    programme: 'The program',
    therapie: 'Online couples therapy',
    dimensions: 'The 7 dimensions',
    blog: 'Blog',
    podcasts: 'Podcasts',
    jeux: 'Games for two',
    duo: 'Duo mode',
    recherche: 'The research',
    methode: 'The method',
    apropos: 'About',
    toxique: 'Toxic relationship',
    mentions: 'Legal notice',
    cgu: 'Terms of use',
    confidentialite: 'Privacy',
    contact: 'Contact',
    instagram: 'MyLoveLab on Instagram',
    copyright: '© 2026 MyLoveLab. The test is not a substitute for couples therapy.',
  },
};

/** Pied de page des pages secondaires (contact, pages légales, contenus). */
export function SiteFooter({ locale = 'fr' }: { locale?: Locale }) {
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  return (
    <footer className="py-12 bg-warm border-t border-black/5 mt-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row gap-6 sm:gap-3 items-start sm:items-center justify-between text-sm text-ink-soft">
        <p>{s.copyright}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-0">
          <Link href={p('/test')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.test}</Link>
          <Link href={p('/programme')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.programme}</Link>
          <Link href={p('/therapie-de-couple-en-ligne')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.therapie}</Link>
          <Link href={p('/dimensions')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.dimensions}</Link>
          <Link href={p('/blog')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.blog}</Link>
          <Link href={p('/podcasts')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.podcasts}</Link>
          <Link href={p('/jeux')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.jeux}</Link>
          {supabaseConfigured() && <Link href={p('/duo')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.duo}</Link>}
          <Link href={p('/methode')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.methode}</Link>
          <Link href={p('/recherche')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.recherche}</Link>
          <Link href={p('/a-propos')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.apropos}</Link>
          <Link href={p('/relation-toxique')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.toxique}</Link>
          <Link href={p('/mentions-legales')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.mentions}</Link>
          <Link href={p('/cgu')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.cgu}</Link>
          <Link href={p('/politique-confidentialite')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.confidentialite}</Link>
          <Link href={p('/contact')} className="hover:text-brand inline-flex items-center min-h-[44px]">{s.contact}</Link>
          <InstallLink className="hover:text-brand inline-flex items-center min-h-[44px]" />
          <a href="https://instagram.com/mylovelab.co" target="_blank" rel="noopener noreferrer" aria-label={s.instagram} className="hover:text-brand inline-flex items-center gap-1.5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
            </svg>
            Instagram
          </a>
          <LangSwitch direction="up" />
        </div>
      </div>
    </footer>
  );
}
