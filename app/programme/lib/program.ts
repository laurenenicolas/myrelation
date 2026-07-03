import type { DimensionData, DimensionKey, LevelData, SessionData } from './types';
import { communicationLevels } from '../data/communication';
import { intimiteLevels } from '../data/intimite';
import { dimensionsMeta } from '../data/dimensions';
import { getLevelV2, levelDataFromV2 } from './v2-registry';

/**
 * Cartographie complète des dimensions et de leur contenu disponible.
 * Pour l'instant : Communication (N1 au format v2) + Intimité (N1 partiel).
 * Les autres dimensions sont marquées non disponibles (ready=false).
 */
const placeholderLevels: LevelData[] = Array.from({ length: 10 }, (_, i) => ({
  n: i + 1,
  title: '',
  phase: i < 3 ? 'Comprendre' : i < 7 ? 'Pratiquer' : 'Co-créer',
  palier: i < 5 ? 'Fondations' : 'Maîtrise',
  ready: false,
}));

/**
 * Substitue chaque niveau disponible au format v2 (contenu JSON du
 * registre) à sa version legacy : le contenu v2 est la source de vérité,
 * l'ancien contenu du fichier data/ n'est plus référencé pour ce niveau.
 */
function withV2(key: DimensionKey, base: LevelData[]): LevelData[] {
  return base.map((lvl) => {
    const v2 = getLevelV2(key, lvl.n);
    return v2 ? levelDataFromV2(v2) : lvl;
  });
}

export const program: Record<DimensionKey, DimensionData> = (() => {
  const map: Record<DimensionKey, DimensionData> = {} as never;
  for (const meta of dimensionsMeta) {
    let niveaux: LevelData[];
    if (meta.key === 'communication') niveaux = communicationLevels;
    else if (meta.key === 'intimite_desir') niveaux = intimiteLevels;
    else niveaux = placeholderLevels;
    map[meta.key] = {
      key: meta.key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      cssVar: meta.cssVar,
      color: meta.color,
      deep: meta.deep,
      niveaux: withV2(meta.key, niveaux),
    };
  }
  return map;
})();

/**
 * Récupère une session par dimension + id de session.
 * sessionId est de la forme "1.1", "1.6", "i1.1", etc.
 */
export function getSession(
  dim: DimensionKey,
  sessionId: string,
): { session: SessionData; level: LevelData } | null {
  const d = program[dim];
  if (!d) return null;
  for (const lvl of d.niveaux) {
    if (!lvl.sessions) continue;
    const s = lvl.sessions.find((x) => x.id === sessionId);
    if (s) return { session: s, level: lvl };
  }
  return null;
}

/**
 * Trouve le premier niveau ready dans une dimension.
 */
export function firstReadyLevel(dim: DimensionKey): LevelData | undefined {
  return program[dim].niveaux.find((l) => l.ready);
}

/**
 * Pour la session du jour : on cible la dimension la plus fragile
 * (= startingPct le plus bas dans dimensionsMeta).
 */
export function todaysFocusDimension(): DimensionKey {
  const sorted = [...dimensionsMeta].sort((a, b) => a.startingPct - b.startingPct);
  return sorted[0]?.key ?? 'communication';
}

/**
 * Pour un focus donné, propose la prochaine session non terminée,
 * tous niveaux ready confondus, dans l'ordre. On ne saute jamais un
 * niveau incomplet : la première session non finie du premier niveau
 * incomplet est toujours la prochaine étape (progression séquentielle).
 * Si tout le contenu disponible est fait, retombe sur la première
 * session du premier niveau (mode "rejouer").
 */
export function nextSessionFor(
  dim: DimensionKey,
  finishedIds: string[],
): { session: SessionData; level: LevelData } | null {
  const d = program[dim];
  if (!d) return null;
  for (const lvl of d.niveaux) {
    if (!lvl.ready || !lvl.sessions) continue;
    const next = lvl.sessions.find((s) => !finishedIds.includes(s.id));
    if (next) return { session: next, level: lvl };
    // niveau entièrement terminé → on regarde le suivant
  }
  // Tout le contenu disponible est fait : retomber sur la 1ère session
  const first = firstReadyLevel(dim);
  if (!first?.sessions?.length) return null;
  return { session: first.sessions[0], level: first };
}
