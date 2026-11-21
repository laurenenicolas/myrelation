'use client';
import { supabaseConfigured } from '../../lib/duo/config';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from '../i18n/LocaleProvider';
import { LangSwitch } from '../i18n/LangSwitch';
import { localePath, pick } from '../../lib/i18n';

const STR = {
  fr: {
    home: "MyLoveLab, retour à l'accueil",
    how: 'Comment ça marche',
    beforeAfter: 'Avant / après',
    science: 'La science',
    jeux: 'Jeux à deux',
    duo: 'Mode Duo',
    program: 'Mon programme',
    programTitle: 'Accède à ton programme',
    cta: 'Faire le test',
    openMenu: 'Ouvrir le menu',
  },
  en: {
    home: 'MyLoveLab, back to home',
    how: 'How it works',
    beforeAfter: 'Before / after',
    science: 'The science',
    jeux: 'Games for two',
    duo: 'Duo mode',
    program: 'My program',
    programTitle: 'Go to your program',
    cta: 'Take the test',
    openMenu: 'Open menu',
  },
};

/**
 * En-tête sticky de la landing : logo, nav desktop, menu mobile.
 * Client component pour l'état du menu et l'ombre au scroll.
 */
export function LandingHeader() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  // Tant que le Mode Duo n'est pas activé (Supabase non configuré), on ne
  // l'annonce pas dans la navigation : la page /duo reste accessible par lien.
  const duoOn = supabaseConfigured();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`sticky-header sticky top-0 z-50${scrolled ? ' scrolled' : ''}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href={p('/')} className="brand-mark" aria-label={s.home}>
          <Image src="/logo.png" alt="MyLoveLab" width={40} height={40} className="brand-logo" priority />
          <span className="brand-word">my<span className="accent">lovelab</span></span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-ink-soft">
          <a href="#how" className="hover:text-ink transition-colors">{s.how}</a>
          <a href="#parcours" className="hover:text-ink transition-colors">{s.beforeAfter}</a>
          <a href="#science" className="hover:text-ink transition-colors">{s.science}</a>
          <Link href={p('/jeux')} className="hover:text-ink transition-colors">{s.jeux}</Link>
          {duoOn && <Link href={p('/duo')} className="hover:text-ink transition-colors">{s.duo}</Link>}
          <Link href={p('/programme')} className="hover:text-ink transition-colors text-xs opacity-70" title={s.programTitle}>{s.program}</Link>
          <Link href={p('/test')} className="inline-flex items-center gap-2 bg-brand text-white px-4 py-2.5 rounded-full font-medium hover:bg-brand-deep transition-colors">
            {s.cta}
          </Link>
          <LangSwitch />
        </nav>
        <div className="md:hidden flex items-center gap-2">
          <LangSwitch />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg"
            aria-label={s.openMenu}
            aria-expanded={open}
            aria-controls="mobileMenu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          </button>
        </div>
      </div>
      <div id="mobileMenu" className={`${open ? '' : 'hidden '}md:hidden border-t border-black/5 bg-warm`}>
        <div className="px-5 py-4 flex flex-col gap-1 text-base">
          <a href="#how" onClick={() => setOpen(false)} className="py-3 px-2 rounded-lg hover:bg-warm-dark">{s.how}</a>
          <a href="#parcours" onClick={() => setOpen(false)} className="py-3 px-2 rounded-lg hover:bg-warm-dark">{s.beforeAfter}</a>
          <a href="#science" onClick={() => setOpen(false)} className="py-3 px-2 rounded-lg hover:bg-warm-dark">{s.science}</a>
          <Link href={p('/jeux')} className="py-3 px-2 rounded-lg hover:bg-warm-dark">{s.jeux}</Link>
          {duoOn && <Link href={p('/duo')} className="py-3 px-2 rounded-lg hover:bg-warm-dark">{s.duo}</Link>}
          <Link href={p('/test')} className="mt-2 btn-primary w-full">{s.cta}</Link>
          <Link href={p('/programme')} className="mt-1 text-center py-2 text-xs text-ink-soft hover:text-ink">{s.program}</Link>
        </div>
      </div>
    </header>
  );
}
