'use client';
import { useEffect, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import { getGame, gameTexts } from '../../lib/jeux/registry';
import { GAME_COMPONENTS, SAVED_PANELS } from './games';

const STR = {
  fr: { play: 'Jouer maintenant', note: 'À deux, sur ce téléphone. Rien n’est envoyé, rien n’est enregistré ailleurs.', how: 'Comment ça marche', loading: 'Chargement du jeu…' },
  en: { play: 'Play now', note: 'For two, on this phone. Nothing is sent, nothing is stored anywhere else.', how: 'How it works', loading: 'Loading the game…' },
};

/**
 * Bloc « Jouer » de la page d'un jeu : les 3 étapes, le gros bouton, puis
 * l'écran de jeu plein écran (overlay) dans la même page, sans navigation.
 */
export function GameLauncher({ slug }: { slug: string }) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const game = getGame(slug);
  const [open, setOpen] = useState(false);
  // Incrémenté à chaque fermeture : le panneau « gardé » est remonté et relit le stockage.
  const [session, setSession] = useState(0);
  const Comp = GAME_COMPONENTS[slug];
  const Saved = SAVED_PANELS[slug];

  useEffect(() => {
    // ?jouer=1 : ouvre le jeu directement (liens depuis le programme).
    try {
      if (new URLSearchParams(window.location.search).get('jouer') === '1') setOpen(true);
    } catch {
      /* ignore */
    }
  }, []);

  if (!game || !Comp) return null;
  const t = gameTexts(game, locale);
  const style = { '--jx-tint': game.tint, '--jx-deep': game.deep } as React.CSSProperties;

  return (
    <>
      <div className="jx-playbox" style={style}>
        <h2>{s.how}</h2>
        <ol className="jx-steps">
          {t.howTo.map((h, i) => (
            <li key={i}>
              <span className="n">{i + 1}</span>
              <span>{h}</span>
            </li>
          ))}
        </ol>
        <button type="button" className="jx-play-big" onClick={() => setOpen(true)}>
          {s.play}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M8 5v14l11-7z" fill="currentColor" />
          </svg>
        </button>
        <p className="jx-play-note">{s.note}</p>
      </div>
      {Saved ? <Saved key={session} slug={slug} /> : null}
      {open ? (
        <Comp
          game={game}
          onQuit={() => {
            setOpen(false);
            setSession((n) => n + 1);
          }}
        />
      ) : null}
    </>
  );
}
