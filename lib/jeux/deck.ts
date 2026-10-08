import type { GameItem, Level } from './types';

/**
 * Tirage des cartes d'une partie (lib/jeux/deck.ts).
 *
 * - filtre par niveau : Léger = `leger` seulement ; Profond = `leger` +
 *   `profond` avec 60 % de `profond` ; Coquin = les trois avec 50 % de `coquin`
 *   (le reste moitié léger, moitié profond) ;
 * - exclut les cartes déjà vues sur cet appareil (localStorage
 *   `mll_jeux_seen_<slug>`) ; si les cartes non vues ne suffisent pas, les
 *   vues du niveau sont oubliées et `reshuffled` passe à true (toast « Vous
 *   avez tout vu, on remélange ! ») ;
 * - tirage au sort pondéré par `weight` ;
 * - équilibre : jamais plus de 3 cartes consécutives du même groupe (le thème
 *   par défaut, ou une clé fournie par le jeu, ex. la catégorie de Comme ci,
 *   comme ça).
 */

export type DeckOptions<P> = {
  level: Level;
  count: number;
  /** Clé d'équilibrage (par défaut : le thème). */
  groupOf?: (item: GameItem<P>) => string;
  /** Filtre supplémentaire propre au jeu (horizon, mode, catégorie…). */
  filter?: (item: GameItem<P>) => boolean;
  /** Pour les tests : générateur déterministe dans [0, 1). */
  random?: () => number;
};

export type Deck<P> = { items: GameItem<P>[]; reshuffled: boolean };

const SEEN_PREFIX = 'mll_jeux_seen_';

function seenKey(slug: string) {
  return `${SEEN_PREFIX}${slug}`;
}

export function getSeen(slug: string): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(seenKey(slug));
    const arr = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function writeSeen(slug: string, seen: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(seenKey(slug), JSON.stringify(Array.from(seen)));
  } catch {
    /* stockage plein ou privé : on ignore */
  }
}

/** Mémorise des cartes vues (à appeler quand elles ont vraiment été affichées). */
export function markSeen(slug: string, ids: string[]) {
  if (ids.length === 0) return;
  const seen = getSeen(slug);
  ids.forEach((id) => seen.add(id));
  writeSeen(slug, seen);
}

/** Oublie les cartes vues d'un jeu (toutes, ou seulement une liste d'ids). */
export function forgetSeen(slug: string, ids?: string[]) {
  if (!ids) {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(seenKey(slug));
      } catch {
        /* ignore */
      }
    }
    return;
  }
  const seen = getSeen(slug);
  ids.forEach((id) => seen.delete(id));
  writeSeen(slug, seen);
}

/** Répartition cible par niveau pour un tirage de `count` cartes. */
export function levelQuotas(level: Level, count: number): Record<Level, number> {
  if (level === 'leger') return { leger: count, profond: 0, coquin: 0 };
  if (level === 'profond') {
    const profond = Math.round(count * 0.6);
    return { leger: count - profond, profond, coquin: 0 };
  }
  const coquin = Math.round(count * 0.5);
  const rest = count - coquin;
  const profond = Math.floor(rest / 2);
  return { leger: rest - profond, profond, coquin };
}

/** Niveaux admis pour un réglage donné. */
export function allowedLevels(level: Level): Level[] {
  if (level === 'leger') return ['leger'];
  if (level === 'profond') return ['leger', 'profond'];
  return ['leger', 'profond', 'coquin'];
}

function weightedPick<P>(pool: GameItem<P>[], random: () => number): number {
  let total = 0;
  for (const it of pool) total += it.weight === 2 ? 2 : 1;
  let r = random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= pool[i].weight === 2 ? 2 : 1;
    if (r < 0) return i;
  }
  return pool.length - 1;
}

/**
 * Tire `quota` cartes dans `pool` (pondéré), en remplissant par niveau quand
 * un niveau manque de cartes : le quota non satisfait est reporté sur les
 * autres niveaux admis.
 */
function drawByLevel<P>(pool: GameItem<P>[], quotas: Record<Level, number>, random: () => number): GameItem<P>[] {
  const byLevel: Record<Level, GameItem<P>[]> = { leger: [], profond: [], coquin: [] };
  pool.forEach((it) => byLevel[it.level].push(it));
  const out: GameItem<P>[] = [];
  let carry = 0;
  const order: Level[] = ['coquin', 'profond', 'leger'];
  for (const lv of order) {
    const want = quotas[lv] + carry;
    const bucket = byLevel[lv];
    let taken = 0;
    while (taken < want && bucket.length > 0) {
      const i = weightedPick(bucket, random);
      out.push(bucket[i]);
      bucket.splice(i, 1);
      taken++;
    }
    carry = want - taken;
  }
  // Si le léger manquait aussi, on repasse sur ce qui reste (tous niveaux admis).
  if (carry > 0) {
    const rest = order.flatMap((lv) => byLevel[lv]);
    while (carry > 0 && rest.length > 0) {
      const i = weightedPick(rest, random);
      out.push(rest[i]);
      rest.splice(i, 1);
      carry--;
    }
  }
  return out;
}

/** Mélange de Fisher-Yates, puis correction : jamais plus de 3 cartes consécutives du même groupe. */
export function balance<P>(items: GameItem<P>[], groupOf: (it: GameItem<P>) => string, random: () => number): GameItem<P>[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  for (let i = 3; i < arr.length; i++) {
    const g = groupOf(arr[i]);
    if (groupOf(arr[i - 1]) === g && groupOf(arr[i - 2]) === g && groupOf(arr[i - 3]) === g) {
      // Cherche plus loin une carte d'un autre groupe et l'échange avec celle-ci.
      let k = i + 1;
      while (k < arr.length && groupOf(arr[k]) === g) k++;
      if (k < arr.length) {
        [arr[i], arr[k]] = [arr[k], arr[i]];
      } else {
        // Rien devant : on cherche derrière une position où l'insertion ne crée pas de série.
        for (let m = 0; m < i - 3; m++) {
          if (groupOf(arr[m]) !== g) {
            const [moved] = arr.splice(i, 1);
            arr.splice(m, 0, moved);
            break;
          }
        }
      }
    }
  }
  return arr;
}

/**
 * Construit le paquet d'une partie. Ne marque rien comme vu : appeler
 * `markSeen` quand les cartes ont été jouées (ou au fil de la partie).
 */
export function buildDeck<P>(slug: string, all: GameItem<P>[], opts: DeckOptions<P>): Deck<P> {
  const random = opts.random ?? Math.random;
  const groupOf = opts.groupOf ?? ((it: GameItem<P>) => it.theme);
  const levels = allowedLevels(opts.level);
  const eligible = all.filter((it) => levels.includes(it.level) && (opts.filter ? opts.filter(it) : true));
  const count = Math.min(opts.count, eligible.length);
  if (count === 0) return { items: [], reshuffled: false };

  let seen = getSeen(slug);
  let unseen = eligible.filter((it) => !seen.has(it.id));
  let reshuffled = false;
  if (unseen.length < count) {
    // Tout a été vu (ou presque) : on oublie les vues des niveaux concernés.
    reshuffled = seen.size > 0;
    forgetSeen(
      slug,
      eligible.map((it) => it.id),
    );
    seen = getSeen(slug);
    unseen = eligible.filter((it) => !seen.has(it.id));
  }

  const quotas = levelQuotas(opts.level, count);
  const drawn = drawByLevel(unseen, quotas, random);
  return { items: balance(drawn, groupOf, random), reshuffled };
}
