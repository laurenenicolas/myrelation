import type { Locale } from '../i18n';
import type { GameBank, GameItem } from './types';

/**
 * Accès au contenu d'un jeu. Chaque composant de jeu importe sa propre
 * banque (content/jeux/<slug>.json) pour que le code et les cartes d'un jeu
 * ne soient chargés que sur sa page. Ici : la localisation d'une carte.
 */

/** Texte d'une carte dans la langue demandée : l'anglais surcharge le français clé par clé. */
export function localize<P extends object>(item: GameItem<P>, locale: Locale): P {
  if (locale === 'en' && item.en) return { ...item.payload, ...item.en } as P;
  return item.payload;
}

/** Typage d'une banque importée depuis un fichier JSON. */
export function asBank<P>(raw: unknown): GameItem<P>[] {
  const bank = raw as GameBank<P>;
  return Array.isArray(bank?.items) ? bank.items : [];
}
