import type { GameMeta } from '../../../lib/jeux/types';

/** Props communes à tous les composants de jeu (rendus dans l'overlay). */
export type GameProps = {
  game: GameMeta;
  onQuit: () => void;
};
