import Link from 'next/link';
import type { Block } from '../../content/blog/types';

/** Rend **gras** et [liens](/chemin) inline sans dépendance. */
export function Inline({ text }: { text: string }) {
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
            <Link key={i} href={href}>{label}</Link>
          ) : (
            <a key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export function Blocks({ blocks, accent }: { blocks: Block[]; accent: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return (
              <p key={i}>
                <Inline text={b.text} />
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
                    <Inline text={it} />
                  </li>
                ))}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i} className="blog-list">
                {b.items.map((it) => (
                  <li key={it}>
                    <Inline text={it} />
                  </li>
                ))}
              </ol>
            );
          case 'quote':
            return (
              <blockquote key={i} className="blog-quote" style={{ borderColor: accent }}>
                <p>
                  <Inline text={b.text} />
                </p>
                {b.source ? <cite>{b.source}</cite> : null}
              </blockquote>
            );
          case 'exercise':
            return (
              <aside key={i} className="dim-exercise" style={{ borderColor: accent }}>
                <span className="kicker-small" style={{ color: accent }}>Exercice à faire ce soir</span>
                <h3>{b.title}</h3>
                <p>
                  <Inline text={b.text} />
                </p>
                <ol>
                  {b.steps.map((s) => (
                    <li key={s}>
                      <Inline text={s} />
                    </li>
                  ))}
                </ol>
                {b.note ? <p className="dim-exercise-note"><Inline text={b.note} /></p> : null}
              </aside>
            );
          case 'cta':
            return (
              <div key={i} className="blog-cta">
                <p>
                  <Inline text={b.text} />
                </p>
                <Link href={b.href ?? '/test'} className="contact-btn-primary">
                  {b.label ?? 'Passer le test'}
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
