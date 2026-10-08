'use client';
import { useState } from 'react';
import { useLocale } from '../i18n/LocaleProvider';
import { pick } from '../../lib/i18n';
import { LEVEL_LABELS, gameTexts } from '../../lib/jeux/registry';
import type { GameMeta, GameSettings, JeuxProfile, Level } from '../../lib/jeux/types';
import { unlockAudio } from '../../lib/jeux/sound';

const STR = {
  fr: {
    who: 'Qui joue ?',
    first: 'Premier prénom',
    second: 'Deuxième prénom',
    placeholderA: 'Prénom',
    placeholderB: 'Prénom',
    level: 'Niveau',
    legerHint: 'drôle, quotidien',
    profondHint: 'valeurs, émotions',
    coquinHint: 'complice, jamais explicite',
    adult: 'Nous avons tous les deux 18 ans ou plus.',
    adultNote: 'Le niveau Coquin reste suggestif et se refuse sans gêne. Il se débloque une fois, sur cet appareil.',
    count: 'Combien de cartes ?',
    cards: 'cartes',
    how: 'Comment ça marche',
    start: 'C’est parti',
    missing: 'Entrez les deux prénoms pour commencer.',
    privacy: 'Les prénoms restent sur ce téléphone.',
  },
  en: {
    who: 'Who’s playing?',
    first: 'First name',
    second: 'Second name',
    placeholderA: 'Name',
    placeholderB: 'Name',
    level: 'Level',
    legerHint: 'funny, everyday',
    profondHint: 'values, feelings',
    coquinHint: 'playful, never explicit',
    adult: 'We are both 18 or older.',
    adultNote: 'The Spicy level stays suggestive and can be declined without awkwardness. It unlocks once, on this device.',
    count: 'How many cards?',
    cards: 'cards',
    how: 'How it works',
    start: 'Let’s go',
    missing: 'Enter both names to start.',
    privacy: 'Names stay on this phone.',
  },
};

type Props = {
  game: GameMeta;
  profile: JeuxProfile;
  updateProfile: (patch: Partial<JeuxProfile>) => void;
  /** Niveaux proposés (par défaut ceux du registre). */
  levels?: Level[];
  /** Nombres de cartes proposés et valeur par défaut. */
  counts?: number[];
  defaultCount?: number;
  /** Libellé de l'unité (cartes, questions, tours…). */
  countLabel?: string;
  /** Réglages propres au jeu, insérés avant le bouton. */
  extra?: React.ReactNode;
  /** Masque le choix du nombre de cartes. */
  hideCount?: boolean;
  onStart: (settings: GameSettings) => void;
};

/**
 * Écran de démarrage commun : prénoms (une fois), niveau (Coquin derrière la
 * confirmation 18+), nombre de cartes, rappel des règles en 3 points.
 */
export function GameSetup({ game, profile, updateProfile, levels, counts = [10, 20, 40], defaultCount = 20, countLabel, extra, hideCount, onStart }: Props) {
  const locale = useLocale();
  const s = pick(STR, locale);
  const t = gameTexts(game, locale);
  const lv = levels ?? game.levels;
  const [level, setLevel] = useState<Level>('leger');
  const [count, setCount] = useState(defaultCount);
  const [error, setError] = useState<string | null>(null);
  const hints: Record<Level, string> = { leger: s.legerHint, profond: s.profondHint, coquin: s.coquinHint };

  const start = () => {
    if (!profile.a.trim() || !profile.b.trim()) {
      setError(s.missing);
      return;
    }
    unlockAudio();
    onStart({ level, count });
  };

  return (
    <div className="jx-setup">
      <div className="jx-setup-intro">
        <span className="jx-card-emoji" aria-hidden="true">
          {game.emoji}
        </span>
        <div>
          <h2>{t.name}</h2>
          <p>{t.tagline}</p>
        </div>
      </div>

      <section className="jx-block" aria-labelledby="jx-who">
        <p className="jx-block-title" id="jx-who">
          {s.who}
        </p>
        <div className="jx-names">
          <div className="jx-field">
            <label htmlFor="jx-name-a">{s.first}</label>
            <input
              id="jx-name-a"
              value={profile.a}
              maxLength={24}
              autoComplete="given-name"
              placeholder={s.placeholderA}
              onChange={(e) => {
                setError(null);
                updateProfile({ a: e.target.value });
              }}
            />
          </div>
          <div className="jx-field">
            <label htmlFor="jx-name-b">{s.second}</label>
            <input
              id="jx-name-b"
              value={profile.b}
              maxLength={24}
              placeholder={s.placeholderB}
              onChange={(e) => {
                setError(null);
                updateProfile({ b: e.target.value });
              }}
            />
          </div>
        </div>
        <p className="jx-note">{s.privacy}</p>
      </section>

      <section className="jx-block" aria-labelledby="jx-level">
        <p className="jx-block-title" id="jx-level">
          {s.level}
        </p>
        <div className="jx-seg" role="radiogroup" aria-label={s.level}>
          {lv.map((l) => {
            const disabled = l === 'coquin' && !profile.adult;
            return (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={level === l}
                disabled={disabled}
                className={`jx-seg-btn${level === l ? ' jx-seg-on' : ''}${l === 'coquin' ? ' jx-seg-coquin' : ''}`}
                onClick={() => setLevel(l)}
              >
                {LEVEL_LABELS[locale][l]}
                <small>{hints[l]}</small>
              </button>
            );
          })}
        </div>
        {lv.includes('coquin') ? (
          <>
            <label className="jx-check">
              <input
                type="checkbox"
                checked={profile.adult}
                onChange={(e) => {
                  updateProfile({ adult: e.target.checked });
                  if (!e.target.checked && level === 'coquin') setLevel('profond');
                }}
              />
              <span>{s.adult}</span>
            </label>
            <p className="jx-note">{s.adultNote}</p>
          </>
        ) : null}
      </section>

      {!hideCount ? (
        <section className="jx-block" aria-labelledby="jx-count">
          <p className="jx-block-title" id="jx-count">
            {s.count}
          </p>
          <div className="jx-seg" role="radiogroup" aria-label={s.count}>
            {counts.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={count === c} className={`jx-seg-btn${count === c ? ' jx-seg-on' : ''}`} onClick={() => setCount(c)}>
                {c}
                <small>{countLabel ?? s.cards}</small>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {extra}

      <section className="jx-block" aria-labelledby="jx-how">
        <p className="jx-block-title" id="jx-how">
          {s.how}
        </p>
        <ol className="jx-howto">
          {t.howTo.map((h, i) => (
            <li key={i}>
              <span className="n">{i + 1}</span>
              <span>{h}</span>
            </li>
          ))}
        </ol>
      </section>

      {error ? (
        <p className="jx-note" role="alert" style={{ color: '#C42D49', fontWeight: 600 }}>
          {error}
        </p>
      ) : null}
      <button type="button" className="jx-btn jx-btn-primary" onClick={start}>
        {s.start}
      </button>
    </div>
  );
}
