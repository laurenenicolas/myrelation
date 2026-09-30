'use client';
import Link from 'next/link';
import { useLocale } from '../../components/i18n/LocaleProvider';
import { localePath, pick } from '../../lib/i18n';

const STR = {
  fr: {
    kicker: 'Erreur 404',
    title: 'Cette page n’existe pas',
    body: 'Le lien est peut-être ancien, ou il y a une faute de frappe dans l’adresse. Ce qui existe, par contre : le test.',
    cta: 'Faire le test de couple',
    home: 'Retour à l’accueil',
  },
  en: {
    kicker: 'Error 404',
    title: 'This page doesn’t exist',
    body: 'The link may be old, or there’s a typo in the address. What does exist: the test.',
    cta: 'Take the couple test',
    home: 'Back to home',
  },
};

/**
 * 404 des deux langues. Composant client pour lire la langue via le contexte
 * (not-found.tsx ne reçoit pas de params). Le <title> « Page introuvable »
 * est posé par la route attrape-tout via les métadonnées par défaut.
 */
export default function NotFound() {
  const locale = useLocale();
  const s = pick(STR, locale);
  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#FFF8F0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        fontFamily: 'var(--font-body), Roboto, system-ui, sans-serif',
        color: '#2A2422',
        textAlign: 'center',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-full.png" alt="MyLoveLab" style={{ width: 150, height: 'auto', marginBottom: 32 }} />
      <p style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.18em', fontWeight: 600, color: '#9A9088', margin: 0 }}>
        {s.kicker}
      </p>
      <h1
        style={{
          fontFamily: 'var(--font-display), Manrope, system-ui, sans-serif',
          fontSize: 'clamp(28px, 6vw, 40px)',
          lineHeight: 1.15,
          fontWeight: 700,
          letterSpacing: '-0.035em',
          margin: '10px 0 12px',
        }}
      >
        {s.title}
      </h1>
      <p style={{ fontSize: 15.5, lineHeight: 1.65, color: '#6B6259', maxWidth: 420, margin: '0 0 28px' }}>{s.body}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        <Link
          href={localePath(locale, '/test')}
          style={{
            display: 'inline-block',
            padding: '14px 24px',
            fontSize: 15,
            fontWeight: 600,
            color: '#fff',
            background: '#E63E5C',
            borderRadius: 12,
            textDecoration: 'none',
            boxShadow: '0 8px 22px -10px rgba(230,62,92,0.55)',
          }}
        >
          {s.cta}
        </Link>
        <Link
          href={localePath(locale, '/')}
          style={{
            display: 'inline-block',
            padding: '14px 24px',
            fontSize: 15,
            fontWeight: 600,
            color: '#E63E5C',
            background: '#fff',
            border: '1.5px solid #E63E5C',
            borderRadius: 12,
            textDecoration: 'none',
          }}
        >
          {s.home}
        </Link>
      </div>
    </main>
  );
}
