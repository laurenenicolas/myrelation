'use client';
import { useCallback, useEffect, useState } from 'react';
import type { JeuxProfile } from './types';

/**
 * Profil local du couple pour les jeux : les deux prénoms, la confirmation
 * 18+ et le réglage du son. Stocké dans localStorage sous `mll_jeux_profil`,
 * jamais envoyé. Les prénoms sont pré-remplis depuis le programme (test de
 * couple) s'ils y sont déjà, sans dépendre de son store.
 */
export const PROFILE_KEY = 'mll_jeux_profil';
const PROGRAMME_KEY = 'myrelation_programme_state_v1';

const EMPTY: JeuxProfile = { a: '', b: '', adult: false, sound: true };

function readProgrammeNames(): { a: string; b: string } {
  try {
    const raw = window.localStorage.getItem(PROGRAMME_KEY);
    if (!raw) return { a: '', b: '' };
    const parsed = JSON.parse(raw) as { state?: { profile?: { firstName?: string; partnerName?: string } } };
    const p = parsed?.state?.profile;
    const clean = (v: unknown, placeholder: string[]) =>
      typeof v === 'string' && v.trim() && !placeholder.includes(v.trim().toLowerCase()) ? v.trim() : '';
    return {
      a: clean(p?.firstName, ['toi', 'you']),
      b: clean(p?.partnerName, ['ton partenaire', 'your partner']),
    };
  } catch {
    return { a: '', b: '' };
  }
}

export function readProfile(): JeuxProfile {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<JeuxProfile>;
      return {
        a: typeof p.a === 'string' ? p.a : '',
        b: typeof p.b === 'string' ? p.b : '',
        adult: p.adult === true,
        sound: p.sound !== false,
      };
    }
  } catch {
    /* ignore */
  }
  const names = readProgrammeNames();
  return { ...EMPTY, ...names };
}

export function writeProfile(p: JeuxProfile) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

/** Hook : profil lu après montage (rendu serveur = profil vide), mise à jour persistée. */
export function useJeuxProfile(): [JeuxProfile, (patch: Partial<JeuxProfile>) => void, boolean] {
  const [profile, setProfile] = useState<JeuxProfile>(EMPTY);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setProfile(readProfile());
    setReady(true);
  }, []);
  const update = useCallback((patch: Partial<JeuxProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      writeProfile(next);
      return next;
    });
  }, []);
  return [profile, update, ready];
}

/** Prénom affiché : le prénom saisi, sinon un repli selon la langue. */
export function displayName(name: string, fallback: string): string {
  const n = name.trim();
  return n ? n : fallback;
}
