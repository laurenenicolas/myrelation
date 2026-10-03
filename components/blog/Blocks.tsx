import Link from 'next/link';
import type { Block } from '../../content/blog/types';
import { Inline } from '../site/Inline';
import { localePath, pick, type Locale } from '../../lib/i18n';

export { Inline };

const STR = {
  fr: {
    exercise: 'Exercice à faire ce soir',
    cta: 'Passer le test de couple en ligne',
  },
  en: {
    exercise: 'Exercise to try tonight',
    cta: 'Take the online couple test',
  },
};

export function Blocks({ blocks, accent, locale = 'fr' }: { blocks: Block[]; accent: string; locale?: Locale }) {
  const s = pick(STR, locale);
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return (
              <p key={i}>
                <Inline text={b.text} locale={locale} />
              </p>
            );
          case 'h2':
            return <h2 key={i}>{b.text}</h2>;
          case 'h3':
            return <h3 key={i}>{b.text}</h3>;
          case 'ul':
            return (
              <ul key={i} className="blog-list">
                {b.items.map((it) => (
                  <li key={it}>
                    <Inline text={it} locale={locale} />
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i} className="blog-list">
                {b.items.map((it) => (
                  <li key={it}>
                    <Inline text={it} locale={locale} />
                  </li>
                ))}
              </ol>
            );
          case 'quote':
            return (
              <blockquote key={i} className="blog-quote" style={{ borderColor: accent }}>
                <p>
                  <Inline text={b.text} locale={locale} />
                </p>
                {b.source ? <cite>{b.source}</cite> : null}
              </blockquote>
            );
          case 'exercise':
            return (
              <aside key={i} className="dim-exercise" style={{ borderColor: accent }}>
                <span className="kicker-small" style={{ color: accent }}>{s.exercise}</span>
                <h3>{b.title}</h3>
                <p>
                  <Inline text={b.text} locale={locale} />
                </p>
                <ol>
                  {b.steps.map((step) => (
                    <li key={step}>
                      <Inline text={step} locale={locale} />
                    </li>
                  ))}
                </ol>
                {b.note ? <p className="dim-exercise-note"><Inline text={b.note} locale={locale} /></p> : null}
              </aside>
            );
          case 'cta':
            return (
              <div key={i} className="blog-cta">
                <p>
                  <Inline text={b.text} locale={locale} />
                </p>
                <Link href={localePath(locale, b.href ?? '/test')} className="contact-btn-primary">
                  {b.label ?? s.cta}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </Link>
              </div>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
