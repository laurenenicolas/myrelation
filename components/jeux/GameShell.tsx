'use client';
import { useEffect, useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import { Icon, Toast, useBodyLock } from './ui';

const STR = {
  fr: {
    quit: 'Quitter le jeu',
    sound: 'Son',
    confirmTitle: 'Quitter la partie ?',
    confirmText: 'La partie en cours sera perdue.',
    stay: 'Rester',
    leave: 'Quitter',
    card: (i: number, n: number) => `carte ${i} / ${n}`,
  },
  en: {
    quit: 'Quit the game',
    sound: 'Sound',
    confirmTitle: 'Quit this game?',
    confirmText: 'The current game will be lost.',
    stay: 'Stay',
    leave: 'Quit',
    card: (i: number, n: number) => `card ${i} / ${n}`,
  },
};

type Props = {
  title: string;
  /** Compteur « carte 4 / 20 » (index 1-based). Omis = pas de compteur. */
  index?: number;
  total?: number;
  /** Texte libre à la place du compteur. */
  counter?: string;
  onQuit: () => void;
  /** true = quitter sans confirmation (écran de démarrage, écran de score). */
  quitDirect?: boolean;
  soundOn: boolean;
  onToggleSound: () => void;
  toast?: string | null;
  tint?: string;
  deep?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Centre verticalement le contenu (écrans courts). */
  center?: boolean;
};

/**
 * Coque plein écran d'un jeu : en-tête (nom, compteur, son, quitter),
 * barre de progression, zone défilante, pied avec les boutons d'action.
 */
export function GameShell({ title, index, total, counter, onQuit, quitDirect, soundOn, onToggleSound, toast, tint, deep, children, footer, center }: Props) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [confirming, setConfirming] = useState(false);
  useBodyLock(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirming) setConfirming(false);
        else if (quitDirect) onQuit();
        else setConfirming(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirming, quitDirect, onQuit]);

  const progress = index !== undefined && total ? Math.min(100, Math.round(((index - 1) / total) * 100)) : null;
  const style = { '--jx-tint': tint ?? '#FBECF1', '--jx-deep': deep ?? '#B36180' } as React.CSSProperties;

  return (
    <div className="jx-overlay" role="dialog" aria-modal="true" aria-label={title} style={style}>
      <div className="jx-frame">
        <header className="jx-top">
          <span className="jx-top-title">{title}</span>
          {counter ? <span className="jx-top-count">{counter}</span> : null}
          {!counter && index !== undefined && total ? <span className="jx-top-count">{s.card(index, total)}</span> : null}
          <button type="button" className="jx-icon-btn" onClick={onToggleSound} aria-label={s.sound} aria-pressed={soundOn}>
            {soundOn ? Icon.soundOn : Icon.soundOff}
          </button>
          <button type="button" className="jx-icon-btn" onClick={() => (quitDirect ? onQuit() : setConfirming(true))} aria-label={s.quit}>
            {Icon.close}
          </button>
        </header>
        {progress !== null ? (
          <div className="jx-progress" aria-hidden="true">
            <i style={{ width: `${progress}%` }} />
          </div>
        ) : null}
        <div className={`jx-body${center ? ' jx-body-center' : ''}`}>{children}</div>
        {footer ? <div className="jx-foot">{footer}</div> : null}
        <Toast msg={toast ?? null} />
        {confirming ? (
          <div className="jx-confirm" onClick={() => setConfirming(false)}>
            <div className="jx-confirm-card" onClick={(e) => e.stopPropagation()}>
              <h3>{s.confirmTitle}</h3>
              <p>{s.confirmText}</p>
              <div className="jx-foot-row">
                <button type="button" className="jx-btn jx-btn-ghost" onClick={() => setConfirming(false)}>
                  {s.stay}
                </button>
                <button type="button" className="jx-btn jx-btn-dark" onClick={onQuit}>
                  {s.leave}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
