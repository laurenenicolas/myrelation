import Link from 'next/link';
import { localePath, type Locale } from '../../lib/i18n';

/**
 * Texte enrichi minimal, sans dépendance : **gras** et [liens](/chemin).
 * Partagé par le blog, les pages dimension et les FAQ.
 * Les liens internes reçoivent le préfixe de langue (`locale`, français par défaut).
 */
export function Inline({ text, locale = 'fr' }: { text: string; locale?: Locale }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (link) {
          const [, label, href] = link;
          return href.startsWith('/') ? (
            <Link key={i} href={localePath(locale, href)}>{label}</Link>
          ) : (
            <a key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

/** Même texte sans balisage, pour les données structurées (JSON-LD). */
export function plainText(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
}
