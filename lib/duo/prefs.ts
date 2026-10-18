'use client';
import { readJson, writeJson } from '../jeux/storage';

/**
 * Préférences locales du Mode Duo (sur l'appareil, pas sur le serveur) :
 *  - shareScores : publier mes scores du test dans le résumé de progression
 *    visible par mon ou ma partenaire (« Vos deux regards ») ;
 *  - lastBackupAt : dernière sauvegarde automatique ;
 *  - lastProgressJson : dernier résumé envoyé (pour n'envoyer que les changements).
 */
export type DuoPrefs = {
  shareScores: boolean;
  lastBackupAt?: string;
  lastProgressJson?: string;
  /** Jours où la question du jour a été lue (pastille de l'onglet) */
  seenQuestionDay?: string;
};

const KEY = 'mll_duo_prefs';
const DEFAULTS: DuoPrefs = { shareScores: true };

export function readPrefs(): DuoPrefs {
  return { ...DEFAULTS, ...readJson<Partial<DuoPrefs>>(KEY, {}) };
}

export function writePrefs(patch: Partial<DuoPrefs>): DuoPrefs {
  const next = { ...readPrefs(), ...patch };
  writeJson(KEY, next);
  return next;
}

export function clearPrefs() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
