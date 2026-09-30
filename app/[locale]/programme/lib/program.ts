import type { DimensionData, DimensionKey, LevelData, SessionData } from './types';
import type { Locale } from '../../../../lib/i18n';
import { getDimensionsMeta } from '../data/dimensions';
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

function levelsFor(key: DimensionKey, locale: Locale): LevelData[] {
  return Array.from({ length: 10 }, (_, i) => {
    const v2 = getLevelV2(key, i + 1, locale);
    return v2 ? levelDataFromV2(v2, locale) : placeholderLevel(i + 1);
  });
}

function buildProgram(locale: Locale): Record<DimensionKey, DimensionData> {
  const map: Record<DimensionKey, DimensionData> = {} as never;
  for (const meta of getDimensionsMeta(locale)) {
    map[meta.key] = {
      key: meta.key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      cssVar: meta.cssVar,
      color: meta.color,
      deep: meta.deep,
      niveaux: levelsFor(meta.key, locale),
    };
  }
  return map;
}

/** Programme en français (compatibilité : les anciens appels continuent de marcher). */
export const program: Record<DimensionKey, DimensionData> = buildProgram('fr');

const PROGRAMS: Partial<Record<Locale, Record<DimensionKey, DimensionData>>> = { fr: program };

/** Programme dans la langue demandée, construit une seule fois par langue. */
export function getProgram(locale: Locale): Record<DimensionKey, DimensionData> {
  let p = PROGRAMS[locale];
  if (!p) {
    p = buildProgram(locale);
    PROGRAMS[locale] = p;
  }
  return p;
}

/** Libellé d'affichage d'une phase pédagogique (la valeur stockée reste la clé française). */
export function phaseLabel(phase: LevelData['phase'], locale: Locale): string {
  if (locale !== 'en') return phase;
  return phase === 'Comprendre' ? 'Understand' : phase === 'Pratiquer' ? 'Practice' : 'Co-create';
}

/** Libellé d'affichage d'un palier (Fondations / Maîtrise). */
export function palierLabel(palier: string | undefined, locale: Locale): string {
  if (!palier) return '';
  if (locale !== 'en') return palier;
  return palier === 'Fondations' ? 'Foundations' : palier === 'Maîtrise' ? 'Mastery' : palier;
}

/**
 * Trouve le premier niveau ready dans une dimension.
 */
export function firstReadyLevel(dim: DimensionKey, locale: Locale = 'fr'): LevelData | undefined {
  return getProgram(locale)[dim].niveaux.find((l) => l.ready);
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
  locale: Locale = 'fr',
): { session: SessionData; level: LevelData } | null {
  const d = getProgram(locale)[dim];
  if (!d) return null;
  for (const lvl of d.niveaux) {
    if (!lvl.ready || !lvl.sessions) continue;
    const next = lvl.sessions.find((s) => !finishedIds.includes(s.id));
    if (next) return { session: next, level: lvl };
    // niveau entièrement terminé → on regarde le suivant
  }
  // Tout le contenu disponible est fait : retomber sur la 1ère session
  const first = firstReadyLevel(dim, locale);
  if (!first?.sessions?.length) return null;
  return { session: first.sessions[0], level: first };
}
