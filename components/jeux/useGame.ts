'use client';
import { useCallback, useEffect, useState } from 'react';
import { useJeuxProfile, displayName } from '../../lib/jeux/profile';
import { setSoundEnabled } from '../../lib/jeux/sound';
import { trackJeu } from '../../lib/jeux/track';
import { useLocale } from '../i18n/LocaleProvider';
import { useToast } from './ui';

/**
 * Ce que tous les jeux ont en commun : le profil (prénoms, 18+, son), le
 * bouton son, le toast, les prénoms affichés avec repli, et le suivi du
 * départ / abandon.
 */
export function useGame(slug: string) {
  const locale = useLocale();
  const [profile, updateProfile, profileReady] = useJeuxProfile();
  const [toast, showToast] = useToast();
  useEffect(() => {
    setSoundEnabled(profile.sound);
  }, [profile.sound]);
  const toggleSound = useCallback(() => updateProfile({ sound: !profile.sound }), [profile.sound, updateProfile]);
  const nameA = displayName(profile.a, locale === 'en' ? 'Player 1' : 'Joueur 1');
  const nameB = displayName(profile.b, locale === 'en' ? 'Player 2' : 'Joueur 2');
  const [started, setStarted] = useState(false);

  const trackStart = useCallback(
    (level: string, count: number) => {
      setStarted(true);
      trackJeu('jeu_start', { slug, level, count });
    },
    [slug],
  );

  const quitWith = useCallback(
    (onQuit: () => void, index: number, finished: boolean) => {
      if (started && !finished) trackJeu('jeu_quit', { slug, index });
      onQuit();
    },
    [slug, started],
  );

  return { locale, profile, updateProfile, profileReady, toast, showToast, toggleSound, nameA, nameB, trackStart, quitWith };
}
