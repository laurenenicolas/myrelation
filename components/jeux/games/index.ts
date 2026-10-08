'use client';
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { GameProps } from './types';

/**
 * Composant de chaque jeu jouable, chargé à la demande (le code et la banque
 * d'un jeu ne sont téléchargés que quand on appuie sur Jouer).
 */
export const GAME_COMPONENTS: Record<string, ComponentType<GameProps>> = {
  'tu-preferes': dynamic(() => import('./TuPreferes').then((m) => m.TuPreferes), { ssr: false }),
};

/** Panneau « ce que vous avez gardé » affiché sur la page du jeu (facultatif). */
export const SAVED_PANELS: Record<string, ComponentType<{ slug: string }>> = {
  'tu-preferes': dynamic(() => import('../SavedTopics').then((m) => m.SavedTopics), { ssr: false }),
};
