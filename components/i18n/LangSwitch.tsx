'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { localePath, stripLocale } from '../../lib/i18n';

/**
 * Sélecteur FR / EN : renvoie vers la même page dans l'autre langue.
 * Masqué tant que la version anglaise n'est pas ouverte (SHOW_SWITCH).
 */
export const SHOW_SWITCH = false;

export function LangSwitch({ className = '' }: { className?: string }) {
  const pathname = usePathname() || '/';
  const { locale, path } = stripLocale(pathname);
  if (!SHOW_SWITCH) return null;
  const other = locale === 'fr' ? 'en' : 'fr';
  return (
    <Link
      href={localePath(other, path)}
      hrefLang={other}
      lang={other}
      className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-ink-soft hover:text-brand ${className}`}
      aria-label={other === 'en' ? 'Switch to English' : 'Passer en français'}
    >
      {other === 'en' ? 'EN' : 'FR'}
    </Link>
  );
}
