'use client';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from '../i18n/LocaleProvider';
import { LangSwitch } from '../i18n/LangSwitch';
import { localePath, pick } from '../../lib/i18n';

const STR = {
  fr: { home: 'MyLoveLab, retour à l’accueil', cta: 'Faire le test' },
  en: { home: 'MyLoveLab, back to home', cta: 'Take the test' },
};

/**
 * En-tête simple des pages secondaires (contact, pages légales) :
 * logo + bouton "Faire le test", ombre au scroll.
 */
export function SiteHeader() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header className={`site-header sticky top-0 z-50${scrolled ? ' scrolled' : ''}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href={localePath(locale, '/')} className="brand-mark" aria-label={s.home}>
          <Image src="/logo.png" alt="MyLoveLab" width={36} height={36} />
          <span className="brand-word">my<span className="accent">lovelab</span></span>
        </Link>
        <div className="flex items-center gap-4">
          <LangSwitch />
          <Link href={localePath(locale, '/test')} className="inline-flex items-center gap-2 bg-brand text-white px-4 py-2.5 rounded-full font-medium hover:bg-brand-deep transition-colors text-sm">
            {s.cta}
          </Link>
        </div>
      </div>
    </header>
  );
}
