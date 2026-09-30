import type { DimensionKey } from '../lib/types';

/**
 * Icône par dimension, dessinée en trait (24×24, stroke 2), même style
 * que les autres pictos du site. Chaque dimension a son symbole :
 * - communication : deux bulles de dialogue (parler ET écouter)
 * - gestion_conflits : balance (retrouver l'équilibre après le désaccord)
 * - intimite_desir : flamme (le désir)
 * - attachement_securite : ancre (le port d'attache, métaphore des niveaux)
 * - projet_commun : boussole (le cap commun)
 * - langages_amour : bulle avec un cœur (dire l'amour dans sa langue)
 * - confiance : bouclier avec une coche (soutien et sécurité)
 * Repli si dimension inconnue : le cœur générique MyLoveLab.
 *
 * `color` force la couleur du trait (inline, donc prioritaire sur la
 * règle CSS `.seal svg { color: var(--rose) }`).
 * `size` fixe largeur/hauteur en px ; sans elle, c'est le conteneur
 * (ex. `.seal svg`) qui dimensionne.
 */
export function DimensionIcon({
  dim,
  color,
  size,
}: {
  dim?: DimensionKey;
  color?: string;
  size?: number;
}) {
  const common = {
    viewBox: '0 0 24 24',
    width: size,
    height: size,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    style: color ? { color } : undefined,
    'aria-hidden': true,
  };

  switch (dim) {
    case 'communication':
      return (
        <svg {...common}>
          <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z" />
          <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
        </svg>
      );
    case 'gestion_conflits':
      return (
        <svg {...common}>
          <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
          <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
          <path d="M7 21h10" />
          <path d="M12 3v18" />
          <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
        </svg>
      );
    case 'intimite_desir':
      return (
        <svg {...common}>
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
      );
    case 'attachement_securite':
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="3" />
          <path d="M12 22V8" />
          <path d="M5 12H2a10 10 0 0 0 20 0h-3" />
        </svg>
      );
    case 'projet_commun':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      );
    case 'langages_amour':
      return (
        <svg {...common}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
          <path
            d="M12 14.4s-3-1.9-3-4.2c0-1 .8-1.9 1.8-1.9.7 0 1.2.5 1.2.5s.5-.5 1.2-.5c1 0 1.8.9 1.8 1.9 0 2.3-3 4.2-3 4.2z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );
    case 'confiance':
      return (
        <svg {...common}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M12 21s-7-4.6-7-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7 3.5C19 16.4 12 21 12 21Z" />
        </svg>
      );
  }
}
