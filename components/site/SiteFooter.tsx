import Link from 'next/link';

/** Pied de page des pages secondaires (contact, pages légales). */
export function SiteFooter() {
  return (
    <footer className="py-12 bg-warm border-t border-black/5 mt-12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row gap-6 sm:gap-3 items-start sm:items-center justify-between text-sm text-ink-soft">
        <p>© 2026 MyLoveLab. Le test ne remplace pas une thérapie de couple.</p>
        <div className="flex flex-wrap gap-5">
          <Link href="/test" className="hover:text-brand">Le test de couple en ligne</Link>
          <Link href="/programme" className="hover:text-brand">Le programme</Link>
          <Link href="/therapie-de-couple-en-ligne" className="hover:text-brand">Thérapie de couple en ligne</Link>
          <Link href="/dimensions" className="hover:text-brand">Les 7 dimensions</Link>
          <Link href="/blog" className="hover:text-brand">Le blog</Link>
          <Link href="/podcasts" className="hover:text-brand">Les podcasts</Link>
          <Link href="/methode" className="hover:text-brand">La méthode</Link>
          <Link href="/recherche" className="hover:text-brand">La recherche</Link>
          <Link href="/a-propos" className="hover:text-brand">À propos</Link>
          <Link href="/relation-toxique" className="hover:text-brand">Relation toxique</Link>
          <Link href="/mentions-legales" className="hover:text-brand">Mentions légales</Link>
          <Link href="/cgu" className="hover:text-brand">CGU</Link>
          <Link href="/politique-confidentialite" className="hover:text-brand">Confidentialité</Link>
          <Link href="/contact" className="hover:text-brand">Contact</Link>
          <a href="https://instagram.com/mylovelab.co" target="_blank" rel="noopener noreferrer" aria-label="Instagram MyLoveLab" className="hover:text-brand inline-flex items-center gap-1.5">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
            </svg>
            Instagram
          </a>
        </div>
      </div>
    </footer>
  );
}
