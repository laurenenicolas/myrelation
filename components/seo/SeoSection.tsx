import Link from 'next/link';
import JsonLd from '../JsonLd';
import { Inline, plainText } from '../site/Inline';

/**
 * Briques partagées par les blocs de contenu SSR de /test et /programme :
 * mise en page, FAQ (details/summary) avec son JSON-LD FAQPage, CTA.
 * Même DA que la landing : fond crème, cartes blanches, accent brand.
 */

export type FaqItem = { q: string; a: string };

export function SeoSection({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <section
      id={id}
      className="border-t border-black/5"
      style={{ background: '#FFF8F0', fontFamily: 'var(--font-body), Roboto, system-ui, sans-serif', color: '#2A2A2A' }}
    >
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-12">{children}</div>
    </section>
  );
}

export function SeoH1({ children }: { children: React.ReactNode }) {
  return (
    <h1
      className="text-[28px] sm:text-[40px] leading-[1.12] font-bold text-balance"
      style={{ fontFamily: 'var(--font-body), Roboto, system-ui, sans-serif', letterSpacing: '-0.025em' }}
    >
      {children}
    </h1>
  );
}

export function SeoH2({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="text-[22px] sm:text-[28px] leading-tight font-bold"
      style={{ fontFamily: 'var(--font-body), Roboto, system-ui, sans-serif', letterSpacing: '-0.02em' }}
    >
      {children}
    </h2>
  );
}

export function SeoP({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[16px] leading-relaxed text-[#5A5A5A] [&_strong]:font-bold [&_strong]:text-[#2A2A2A]">
      {children}
    </p>
  );
}

/**
 * Texte avec **gras** rendu en <strong>, sans enveloppe supplémentaire (le DOM
 * reste identique à un JSX écrit à la main). Sert aux dictionnaires fr / en.
 */
export function SeoRich({ text }: { text: string }) {
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return <>{parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part))}</>;
}

export function SeoList({ items }: { items: { title: string; text: string; href?: string }[] }) {
  return (
    <ul className="grid sm:grid-cols-2 gap-3">
      {items.map((it) => (
        <li key={it.title} className="bg-white rounded-2xl p-5 border border-black/5">
          <p className="font-semibold text-[15px]">
            {it.href ? (
              <Link href={it.href} className="hover:text-[#E63E5C] underline underline-offset-4 decoration-black/15">
                {it.title}
              </Link>
            ) : (
              it.title
            )}
          </p>
          <p className="mt-1 text-[14px] leading-relaxed text-[#5A5A5A]">{it.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function SeoFaq({ items }: { items: FaqItem[] }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: plainText(it.a) },
    })),
  };
  return (
    <div>
      {items.map((it) => (
        <details key={it.q} className="group border-b border-black/10 py-5">
          <summary className="cursor-pointer list-none flex items-center justify-between gap-6 font-medium text-[17px]">
            {it.q}
            <span className="shrink-0 w-8 h-8 rounded-full bg-[#FFEEF1] text-[#E63E5C] inline-flex items-center justify-center transition-transform group-open:rotate-45 group-open:bg-[#E63E5C] group-open:text-white">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>
            </span>
          </summary>
          <p className="mt-3 text-[15px] leading-relaxed text-[#5A5A5A] max-w-2xl [&_strong]:font-bold [&_strong]:text-[#2A2A2A]">
            <Inline text={it.a} />
          </p>
        </details>
      ))}
      <JsonLd data={jsonLd} />
    </div>
  );
}

export function SeoCta({
  href,
  label,
  secondaryHref,
  secondaryLabel,
}: {
  href: string;
  label: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  const primary =
    'inline-flex items-center justify-center gap-2 bg-[#E63E5C] text-white px-7 py-4 rounded-full font-semibold text-[15px] hover:bg-[#D43151] transition-colors';
  const secondary =
    'inline-flex items-center justify-center px-6 py-4 rounded-full font-medium text-[15px] border border-black/15 bg-white hover:border-[#E63E5C] hover:text-[#E63E5C] transition-colors';
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      {href.startsWith('#') ? (
        <a href={href} className={primary}>{label}</a>
      ) : (
        <Link href={href} className={primary}>{label}</Link>
      )}
      {secondaryHref && secondaryLabel ? (
        <Link href={secondaryHref} className={secondary}>{secondaryLabel}</Link>
      ) : null}
    </div>
  );
}
