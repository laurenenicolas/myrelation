'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useProgrammeStore } from '../lib/store';
import { useQuizStore } from '../../test/lib/store';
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

  // « Mes résultats » renvoie vers /test, qui n'affiche les résultats que si le
  // store du test est en phase 'results' : on ne montre le lien que dans ce cas
  // (lecture après hydratation, pour rester aligné avec le rendu serveur).
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const quizPhase = useQuizStore((s) => s.phase);
  const hasResults = hydrated && quizPhase === 'results';

  function active(p: string): string {
    if (p === '/programme' && pathname === '/programme') return styles.on;
    if (p !== '/programme' && pathname.startsWith(p)) return styles.on;
    return '';
  }

  return (
    <div className={styles.programmeRoot} data-clarity-mask="true">
      <header className={styles.appHeader}>
        <div className={styles.appHeaderInner}>
          <a
            href="/"
            className={styles.brandLink}
            aria-label="Retour à l'accueil MyLoveLab"
            style={{ display: 'inline-flex', alignItems: 'center' }}
          >
            {/*
              On utilise le logo cœur seul (carré, compact) plutôt que le
              logo-full (cœur + mot mylovelab) qui prenait trop de largeur
              sur mobile et coupait les onglets de nav.
              eslint-disable-next-line @next/next/no-img-element
            */}
            <img
              src="/logo.png"
              alt="MyLoveLab"
              width={38}
              height={38}
              style={{
                display: 'block',
                objectFit: 'contain',
                height: 38,
                width: 38,
              }}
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
            {hasResults && (
              <Link href="/test" className={styles.testLink}>
                Mes résultats
              </Link>
            )}
          </nav>
          <Link
            href="/programme/profil"
            className={styles.av}
            aria-label="Mon profil"
            title="Mon profil"
          >
            {profile.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.photo} alt="" className={styles.avImg} />
            ) : (
              initial
            )}
          </Link>
        </div>
      </header>
      <div className={styles.app}>{children}</div>
    </div>
  );
}
