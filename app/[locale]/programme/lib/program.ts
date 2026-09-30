import type { DimensionData, DimensionKey, LevelData, SessionData } from './types';
import { dimensionsMeta } from '../data/dimensions';
import { getLevelV2, levelDataFromV2 } from './v2-registry';

/**
 * Cartographie complète des dimensions et de leur contenu.
 * Chaque niveau vient du registre v2 (contenu JSON, content/<dimension>/) ;
 * un niveau absent du registre reste un placeholder non jouable (ready=false).
 */
function placeholderLevel(n: number): LevelData {
  return {
    n,
    title: '',
    phase: n <= 3 ? 'Comprendre' : n <= 7 ? 'Pratiquer' : 'Co-créer',
    palier: n <= 5 ? 'Fondations' : 'Maîtrise',
    ready: false,
  };
}

function levelsFor(key: DimensionKey): LevelData[] {
  return Array.from({ length: 10 }, (_, i) => {
    const v2 = getLevelV2(key, i + 1);
    return v2 ? levelDataFromV2(v2) : placeholderLevel(i + 1);
  });
}

export const program: Record<DimensionKey, DimensionData> = (() => {
  const map: Record<DimensionKey, DimensionData> = {} as never;
  for (const meta of dimensionsMeta) {
    map[meta.key] = {
      key: meta.key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      cssVar: meta.cssVar,
      color: meta.color,
      deep: meta.deep,
      niveaux: levelsFor(meta.key),
    };
  }
  return map;
})();

/**
 * Trouve le premier niveau ready dans une dimension.
 */
export function firstReadyLevel(dim: DimensionKey): LevelData | undefined {
  return program[dim].niveaux.find((l) => l.ready);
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
