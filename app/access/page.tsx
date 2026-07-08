import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AccessForm } from './AccessForm';

/**
 * Page de garde /access, affichée si l'utilisateur n'a pas (encore)
 * saisi le bon code d'accès. Bloque tout le reste du site via le
 * middleware racine.
 *
 * - Server component : lit le cookie côté serveur. Si l'utilisateur est
 *   déjà authentifié et atterrit ici quand même (cas rare : lien direct,
 *   bookmark), on le redirige immédiatement vers la destination demandée.
 * - Le formulaire de saisie est un client component (AccessForm) qui
 *   gère l'état de saisie, l'appel à /api/access et l'affichage d'erreur.
 *
 * Design : crème #FBF9F6, accent #E63E5C. On utilise les polices du
 * reste du site (Manrope pour les titres, Roboto pour le corps) pour
 * garder une harmonie visuelle avec la landing, le quiz et le programme.
 * Logo MyLoveLab en haut, tout centré.
 */

export const metadata = {
  title: 'MyLoveLab · Accès testeur',
  description: 'Phase de test fermée. Saisis ton code d\'accès.',
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ next?: string }>;

export default async function AccessPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { next } = await searchParams;
  const safeNext = sanitizeNext(next);

  // Si déjà authentifié, on ne ré-affiche pas la page : redirect direct.
  const cookieStore = await cookies();
  const isAccessed = cookieStore.get('mll-access')?.value === 'ok';
  if (isAccessed) {
    redirect(safeNext);
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#FBF9F6',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        // Roboto comme partout sur le site (chargé par le root layout)
        fontFamily: 'var(--font-body), Roboto, system-ui, sans-serif',
        color: '#2A2422',
      }}
    >
      {/* Halo doux rose en arrière-plan, pour la touche premium */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(60% 50% at 50% 0%, rgba(230,62,92,0.10) 0%, rgba(230,62,92,0) 60%),' +
            'radial-gradient(40% 40% at 50% 100%, rgba(230,62,92,0.05) 0%, rgba(230,62,92,0) 70%)',
          zIndex: 0,
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 440,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
          textAlign: 'center',
        }}
      >
        {/* Logo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-full.png"
          alt="MyLoveLab"
          style={{
            width: 168,
            height: 'auto',
            display: 'block',
            marginBottom: 4,
          }}
        />

        {/* Titre : Manrope comme le reste du site (chargé via root layout) */}
        <h1
          style={{
            fontFamily: 'var(--font-display), Manrope, system-ui, sans-serif',
            fontSize: 'clamp(28px, 6vw, 38px)',
            lineHeight: 1.15,
            fontWeight: 700,
            letterSpacing: '-0.035em',
            margin: 0,
            color: '#2A2422',
          }}
        >
          Ce site est actuellement
          <br />
          <span style={{ color: '#E63E5C', fontWeight: 700 }}>
            réservé à nos testeurs
          </span>
        </h1>

        {/* Pitch court */}
        <p
          style={{
            margin: 0,
            fontSize: 15,
            lineHeight: 1.55,
            color: '#6B6259',
            maxWidth: 360,
          }}
        >
          Si tu fais partie du groupe de test, saisis ton code d&apos;accès
          ci-dessous. Sinon, tu peux nous en demander un juste en dessous.
        </p>

        {/* Formulaire client */}
        <AccessForm nextPath={safeNext} />

        {/* Séparateur "ou" */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            width: '100%',
            maxWidth: 360,
          }}
        >
          <span style={{ flex: 1, height: 1, background: 'rgba(42,36,34,0.10)' }} />
          <span style={{ fontSize: 12, color: '#9A9088' }}>ou</span>
          <span style={{ flex: 1, height: 1, background: 'rgba(42,36,34,0.10)' }} />
        </div>

        {/* Demande d'accès pour les visiteurs sans code */}
        <div
          style={{
            width: '100%',
            maxWidth: 360,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 14.5,
              lineHeight: 1.55,
              color: '#6B6259',
            }}
          >
            <strong style={{ color: '#2A2422', fontWeight: 600 }}>
              Tu n&apos;as pas de code&nbsp;?
            </strong>{' '}
            Le site est en test privé. Laisse-nous ton adresse mail pour
            rejoindre la bêta&nbsp;: on t&apos;envoie ton accès dès qu&apos;une
            place se libère.
          </p>
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSf4o8riFAcXMrFq8-rhCqSqaMVZAZk2hPsWXhh8o8kpkAXRAQ/viewform"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              width: '100%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '13px 18px',
              fontSize: 15,
              fontFamily: 'inherit',
              fontWeight: 600,
              color: '#E63E5C',
              background: '#fff',
              border: '1.5px solid #E63E5C',
              borderRadius: 12,
              textDecoration: 'none',
              boxSizing: 'border-box',
            }}
          >
            Demander un accès
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14m0 0-5-5m5 5-5 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>

          {/* Alternative : contact direct par Instagram */}
          <p
            style={{
              margin: 0,
              fontSize: 13,
              lineHeight: 1.5,
              color: '#9A9088',
            }}
          >
            Tu préfères écrire&nbsp;? Contacte-nous sur{' '}
            <a
              href="https://instagram.com/mylovelab.co"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#E63E5C',
                textDecoration: 'none',
                fontWeight: 500,
                whiteSpace: 'nowrap',
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{ verticalAlign: '-2px', marginRight: 4 }}
              >
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
              </svg>
              @mylovelab.co
            </a>
          </p>
        </div>

        {/* Pied bienveillant */}
        <p
          style={{
            margin: '8px 0 0',
            fontSize: 12,
            color: '#9A9088',
            maxWidth: 320,
            lineHeight: 1.5,
          }}
        >
          Un souci avec ton code ?{' '}
          <a
            href="mailto:contact@mylovelab.fr"
            style={{ color: '#E63E5C', textDecoration: 'none', fontWeight: 500 }}
          >
            contact@mylovelab.fr
          </a>
        </p>
      </div>
    </main>
  );
}

/**
 * Sécurise le paramètre `next` pour éviter les redirections ouvertes
 * (open redirect). On n'accepte que des chemins relatifs internes au site.
 */
function sanitizeNext(next: string | undefined): string {
  if (!next) return '/';
  if (typeof next !== 'string') return '/';
  // Refuser tout ce qui ressemble à une URL externe ou à un protocole
  if (next.startsWith('//') || next.includes('://')) return '/';
  if (!next.startsWith('/')) return '/';
  // Éviter de boucler sur /access elle-même
  if (next.startsWith('/access')) return '/';
  return next;
}
