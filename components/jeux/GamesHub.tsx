'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useLocale } from '../i18n/LocaleProvider';
import { localePath, pick } from '../../lib/i18n';
import { CATEGORY_LABELS, DURATION_LABELS, GAMES, LEVEL_LABELS, gameTexts } from '../../lib/jeux/registry';
import type { Category, Duration } from '../../lib/jeux/types';

const STR = {
  fr: {
    all: 'Tous',
    category: 'Catégorie',
    duration: 'Durée',
    play: 'Jouer',
    soon: 'Bientôt',
    cards: (n: number) => `${n} cartes`,
    sameBank: (name: string) => `mêmes cartes que ${name}, + 100`,
    none: 'Aucun jeu ne correspond à ces filtres.',
    live: (n: number) => (n === 1 ? '1 jeu disponible' : `${n} jeux disponibles`),
    coming: (n: number) => `${n} autres arrivent au fil des semaines`,
  },
  en: {
    all: 'All',
    category: 'Category',
    duration: 'Length',
    play: 'Play',
    soon: 'Soon',
    cards: (n: number) => `${n} cards`,
    sameBank: (name: string) => `same cards as ${name}, + 100`,
    none: 'No game matches these filters.',
    live: (n: number) => (n === 1 ? '1 game available' : `${n} games available`),
    coming: (n: number) => `${n} more coming over the next weeks`,
  },
};

const CATS: Category[] = ['classiques', 'connaissance', 'action'];
const DURS: Duration[] = ['court', 'moyen', 'long'];

/** Grille des jeux avec filtres catégorie / durée (hub /jeux). */
export function GamesHub() {
  const locale = useLocale();
  const s = pick(STR, locale);
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [dur, setDur] = useState<Duration | 'all'>('all');
  const list = GAMES.filter((g) => (cat === 'all' || g.category === cat) && (dur === 'all' || g.duration === dur));
  const live = list.filter((g) => g.status === 'live');
  const soon = list.filter((g) => g.status === 'soon');
  const liveTotal = GAMES.filter((g) => g.status === 'live').length;
  const soonTotal = GAMES.length - liveTotal;

  const chip = (on: boolean, label: string, onClick: () => void) => (
    <button type="button" className={`jx-chip${on ? ' jx-chip-on' : ''}`} aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  );

  return (
    <div>
      <div className="jx-filters" role="group" aria-label={s.category}>
        <span className="jx-filters-label">{s.category}</span>
        {chip(cat === 'all', s.all, () => setCat('all'))}
        {CATS.map((c) => chip(cat === c, CATEGORY_LABELS[locale][c], () => setCat(c)))}
        <span className="jx-filters-label">{s.duration}</span>
        {chip(dur === 'all', s.all, () => setDur('all'))}
        {DURS.map((d) => chip(dur === d, DURATION_LABELS[locale][d], () => setDur(d)))}
      </div>

      <p className="jx-card-count" style={{ margin: '0 0 12px' }}>
        {s.live(liveTotal)} · {s.coming(soonTotal)}
      </p>

      {list.length === 0 ? <p className="jx-empty">{s.none}</p> : null}

      <div className="jx-grid">
        {[...live, ...soon].map((g) => {
          const t = gameTexts(g, locale);
          const style = { '--jx-tint': g.tint, '--jx-deep': g.deep } as React.CSSProperties;
          const inner = (
            <>
              <div className="jx-card-head">
                <span className="jx-card-emoji" aria-hidden="true">
                  {g.emoji}
                </span>
                <div>
                  <h2 className="jx-card-name">{t.name}</h2>
                  <div className="jx-card-cat">{CATEGORY_LABELS[locale][g.category]}</div>
                </div>
              </div>
              <p className="jx-card-tag">{t.tagline}</p>
              <div className="jx-meta">
                <span className="jx-pill">⏱ {DURATION_LABELS[locale][g.duration]}</span>
                {g.levels.map((l) => (
                  <span key={l} className="jx-pill jx-pill-level">
                    {LEVEL_LABELS[locale][l]}
                  </span>
                ))}
              </div>
              <div className="jx-card-foot">
                <span className="jx-card-count">
                  {g.status === 'soon' ? '' : g.sharesBankWith ? s.sameBank(gameTexts(GAMES.find((x) => x.slug === g.sharesBankWith)!, locale).name) : s.cards(g.bankSize)}
                </span>
                {g.status === 'live' ? <span className="jx-card-play">{s.play} ›</span> : <span className="jx-badge-soon">{s.soon}</span>}
              </div>
            </>
          );
          return g.status === 'live' ? (
            <Link key={g.slug} href={localePath(locale, `/jeux/${g.slug}`)} className="jx-card" style={style} aria-label={`${t.name} : ${s.play}`}>
              {inner}
            </Link>
          ) : (
            <div key={g.slug} className="jx-card jx-card-soon" style={style} aria-disabled="true">
              {inner}
            </div>
          );
        })}
      </div>
    </div>
  );
}
