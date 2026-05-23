'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useProgrammeStore } from '../lib/store';
import styles from '../programme.module.css';

/**
 * En-tête du programme. Plus de "fenêtre de navigateur" : on est dans le même
 * environnement que la landing et le quiz, on partage le fond #FFF8F0 et la
 * typo Roboto. Le brand renvoie à la landing pour pouvoir revenir en arrière.
 */
export function WindowChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const profile = useProgrammeStore((s) => s.profile);
  const initial = (profile.firstName || 'L').charAt(0).toUpperCase();

  function active(p: string): string {
    if (p === '/programme' && pathname === '/programme') return styles.on;
    if (p !== '/programme' && pathname.startsWith(p)) return styles.on;
    return '';
  }

  return (
    <div className={styles.programmeRoot}>
      <header className={styles.appHeader}>
        <div className={styles.appHeaderInner}>
          <a
            href="/landing.html"
            className={styles.brandLink}
            aria-label="Retour à l'accueil MyRelation"
            style={{ display: 'inline-flex', alignItems: 'center' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-full.png"
              alt="MyRelation"
              width={Math.round(38 * (1727 / 424))}
              height={38}
              style={{ display: 'block', objectFit: 'contain', height: 38, width: 'auto' }}
            />
          </a>
          <nav className={styles.appNav}>
            <Link href="/programme" className={active('/programme')}>
              Accueil
            </Link>
            <Link href="/programme/parcours" className={active('/programme/parcours')}>
              Programme
            </Link>
            <Link
              href="/programme/apprentissages"
              className={active('/programme/apprentissages')}
            >
              Mes apprentissages
            </Link>
            <Link href="/test" className={styles.testLink}>
              Mes résultats
            </Link>
          </nav>
          <Link
            href="/programme/profil"
            className={styles.av}
            aria-label="Mon profil"
            title="Mon profil"
          >
            {initial}
          </Link>
        </div>
      </header>
      <div className={styles.app}>{children}</div>
    </div>
  );
}
