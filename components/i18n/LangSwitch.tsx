'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { EN_PUBLIC, localePath, stripLocale, type Locale } from '../../lib/i18n';

/**
 * Sélecteur de langue : un bouton avec le drapeau et le nom de la langue
 * courante, qui ouvre la liste des langues ; chaque entrée renvoie vers la
 * même page dans l'autre langue. Masqué tant que EN_PUBLIC est faux.
 */
const LANGS: { code: Locale; label: string; choose: string }[] = [
  { code: 'fr', label: 'Français', choose: 'Choisir la langue' },
  { code: 'en', label: 'English', choose: 'Choose language' },
];

function Flag({ code, className = '' }: { code: Locale; className?: string }) {
  if (code === 'fr') {
    return (
      <svg viewBox="0 0 3 2" width="20" height="14" aria-hidden="true" className={`rounded-[2px] shadow-sm ${className}`}>
        <rect width="1" height="2" x="0" fill="#0055A4" />
        <rect width="1" height="2" x="1" fill="#FFFFFF" />
        <rect width="1" height="2" x="2" fill="#EF4135" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 60 30" width="20" height="14" aria-hidden="true" className={`rounded-[2px] shadow-sm ${className}`}>
      <clipPath id="lang-uk-clip">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#lang-uk-clip)" stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

export function LangSwitch({ className = '', direction = 'down' }: { className?: string; direction?: 'down' | 'up' }) {
  const pathname = usePathname() || '/';
  const { locale, path } = stripLocale(pathname);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!EN_PUBLIC) return null;
  const current = LANGS.find((l) => l.code === locale) ?? LANGS[0];

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={current.choose}
        title={current.choose}
        className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-1.5 text-sm font-medium text-ink hover:border-brand/40 hover:text-brand transition-colors"
      >
        <Flag code={current.code} />
        <span>{current.label}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={current.choose}
          className={`absolute right-0 z-50 min-w-[11rem] overflow-hidden rounded-xl border border-ink/10 bg-white py-1 shadow-lg ${direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
        >
          {LANGS.map((l) => (
            <li key={l.code} role="option" aria-selected={l.code === locale}>
              <Link
                href={localePath(l.code, path)}
                hrefLang={l.code}
                lang={l.code}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-warm ${l.code === locale ? 'font-semibold text-brand' : 'text-ink'}`}
              >
                <Flag code={l.code} />
                <span>{l.label}</span>
                {l.code === locale && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="ml-auto">
                    <path d="M5 12l5 5L20 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
