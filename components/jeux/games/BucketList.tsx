'use client';
import { useEffect, useRef, useState } from 'react';
import { pick } from '../../../lib/i18n';
import { asBank, localize } from '../../../lib/jeux/content';
import { buildDeck, markSeen } from '../../../lib/jeux/deck';
import { pickTitle } from '../../../lib/jeux/comments';
import { gameTexts } from '../../../lib/jeux/registry';
import { newLocalId, readJson, writeJson } from '../../../lib/jeux/storage';
import { sound } from '../../../lib/jeux/sound';
import { trackJeu } from '../../../lib/jeux/track';
import type { BucketPayload, GameItem, GameSettings } from '../../../lib/jeux/types';
import { GameShell } from '../GameShell';
import { GameSetup } from '../GameSetup';
import { PassPhone } from '../PassPhone';
import { Turn } from '../QuestionCard';
import { ScoreScreen } from '../ScoreScreen';
import { useGame } from '../useGame';
import type { GameProps } from './types';
import bankJson from '../../../content/jeux/bucket-list.json';

export const BUCKET_KEY = 'mll_jeux_bucket';
export type BucketEntry = { id: string; itemId: string; text: string; horizon: BucketPayload['horizon']; kind: BucketPayload['kind']; coquin: boolean; done: boolean; memory?: string; date?: string; at: number };

const STR = {
  fr: {
    horizonTitle: 'Horizon',
    all: 'Tout',
    mois: 'Ce mois-ci',
    annee: 'Cette année',
    unjour: 'Un jour',
    turn: 'À toi,',
    hint: 'Glisse à droite pour « envie », à gauche pour « pas pour moi », vers le haut pour « envie, et vite ». Rien ne s’affiche.',
    no: 'Pas pour moi',
    yes: 'Envie',
    up: 'Et vite !',
    reshuffled: 'Vous avez tout vu, on remélange !',
    kicker: 'Vos envies communes',
    headline: (x: number, n: number) => `Vous avez ${x} envie${x > 1 ? 's' : ''} en commun sur ${n}`,
    none: 'Pas de match cette fois, on recommence avec d’autres cartes ?',
    matches: 'Vos envies communes',
    soon: 'et vite !',
    draw: 'On en tire une au sort maintenant',
    drawn: 'Celle-là, alors :',
    savedNote: 'Elles sont dans « Notre bucket list », sur la page du jeu, avec des cases à cocher.',
    kinds: { experience: 'Expérience', voyage: 'Voyage', maison: 'Maison', apprendre: 'Apprendre', creer: 'Créer', rituel: 'Rituel', intimite: 'Intimité', fou: 'Un peu fou' } as Record<BucketPayload['kind'], string>,
    titles: ['Vous avez le même plan', 'Deux explorateurs', 'Les complices', 'Les rêveurs pratiques', 'Le duo qui dit oui', 'Les bâtisseurs', 'Vous voyez loin', 'Les curieux', 'Le couple en mouvement', 'Deux envies, une liste', 'Les aventuriers du dimanche', 'Les impatients', 'Les patients', 'Vous avez des projets', 'Le duo qui ose', 'Les collectionneurs de moments', 'Les faiseurs', 'Vous avancez ensemble', 'Le tandem', 'Les envieux, dans le bon sens'],
  },
  en: {
    horizonTitle: 'Horizon',
    all: 'All',
    mois: 'This month',
    annee: 'This year',
    unjour: 'One day',
    turn: 'Your turn,',
    hint: 'Swipe right for “yes”, left for “not for me”, up for “yes, and soon”. Nothing is shown.',
    no: 'Not for me',
    yes: 'Yes',
    up: 'And soon!',
    reshuffled: 'You’ve seen them all, reshuffling!',
    kicker: 'Your shared wishes',
    headline: (x: number, n: number) => `You have ${x} shared wish${x > 1 ? 'es' : ''} out of ${n}`,
    none: 'No match this time, start again with other cards?',
    matches: 'Your shared wishes',
    soon: 'and soon!',
    draw: 'Draw one at random now',
    drawn: 'That one, then:',
    savedNote: 'They are in “Our bucket list”, on the game page, with checkboxes.',
    kinds: { experience: 'Experience', voyage: 'Travel', maison: 'Home', apprendre: 'Learn', creer: 'Create', rituel: 'Ritual', intimite: 'Intimacy', fou: 'A bit crazy' } as Record<BucketPayload['kind'], string>,
    titles: ['You have the same plan', 'Two explorers', 'The accomplices', 'The practical dreamers', 'The duo that says yes', 'The builders', 'You see far ahead', 'The curious ones', 'The couple on the move', 'Two wishes, one list', 'The Sunday adventurers', 'The impatient ones', 'The patient ones', 'You have plans', 'The duo that dares', 'The collectors of moments', 'The doers', 'You move forward together', 'The tandem', 'The wishful, in the good sense'],
  },
};

type Phase = 'setup' | 'a' | 'pass' | 'b' | 'score';
type Vote = 'no' | 'yes' | 'up';
type Horizon = 'all' | BucketPayload['horizon'];
type Item = GameItem<BucketPayload>;

const BANK = asBank<BucketPayload>(bankJson);
const SWIPE_PX = 60;

export function BucketList({ game, onQuit }: GameProps) {
  const g = useGame(game.slug);
  const { locale, profile, updateProfile, nameA, nameB } = g;
  const s = pick(STR, locale);
  const t = gameTexts(game, locale);
  const [horizon, setHorizon] = useState<Horizon>('all');
  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [votesA, setVotesA] = useState<Vote[]>([]);
  const [votesB, setVotesB] = useState<Vote[]>([]);
  const [drag, setDrag] = useState<{ dx: number; dy: number } | null>(null);
  const [leaving, setLeaving] = useState<Vote | null>(null);
  const [drawn, setDrawn] = useState<Item | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const total = deck.length;

  const begin = (settings: GameSettings) => {
    const d = buildDeck(game.slug, BANK, {
      level: settings.level,
      count: settings.count,
      groupOf: (it) => it.payload.kind,
      filter: (it) => horizon === 'all' || it.payload.horizon === horizon,
    });
    if (d.reshuffled) g.showToast(s.reshuffled);
    setDeck(d.items);
    setIndex(0);
    setVotesA([]);
    setVotesB([]);
    setDrawn(null);
    markSeen(game.slug, d.items.map((it) => it.id));
    g.trackStart(settings.level, settings.count);
    setPhase('a');
  };

  const vote = (who: 'a' | 'b', v: Vote) => {
    if (leaving) return;
    sound(v === 'no' ? 'tap' : 'swipe');
    setLeaving(v);
    setDrag(null);
    trackJeu('jeu_card', { slug: game.slug, index });
    setTimeout(() => {
      setLeaving(null);
      if (who === 'a') setVotesA((p) => [...p, v]);
      else setVotesB((p) => [...p, v]);
      const next = index + 1;
      if (next >= total) {
        if (who === 'a') {
          setIndex(0);
          setPhase('pass');
        } else {
          setPhase('score');
        }
      } else {
        setIndex(next);
      }
    }, 220);
  };

  // Matchs : uniquement les cartes où les deux ont dit « envie ». Les refus ne sortent jamais d'ici.
  const matches = () =>
    deck
      .map((it, i) => ({ it, a: votesA[i], b: votesB[i] }))
      .filter((x) => (x.a === 'yes' || x.a === 'up') && (x.b === 'yes' || x.b === 'up'))
      .map((x) => ({ it: x.it, soon: x.a === 'up' || x.b === 'up' }))
      .sort((x, y) => Number(y.soon) - Number(x.soon));

  useEffect(() => {
    if (phase !== 'score') return;
    const m = matches();
    trackJeu('jeu_end', { slug: game.slug, score: m.length });
    trackJeu('jeu_bucket_match', { slug: game.slug, matches: m.length });
    const prev = readJson<BucketEntry[]>(BUCKET_KEY, []);
    const known = new Set(prev.map((e) => e.itemId));
    const added: BucketEntry[] = m
      .filter((x) => !known.has(x.it.id))
      .map((x) => {
        const c = localize(x.it, locale);
        return { id: newLocalId('bk'), itemId: x.it.id, text: c.text, horizon: x.it.payload.horizon, kind: x.it.payload.kind, coquin: x.it.level === 'coquin', done: false, at: Date.now() };
      });
    if (added.length) writeJson(BUCKET_KEY, [...added, ...prev]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const onPointerDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    setDrag({ dx: e.clientX - start.current.x, dy: e.clientY - start.current.y });
  };
  const onPointerUp = (who: 'a' | 'b') => (e: React.PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    const dy = e.clientY - start.current.y;
    start.current = null;
    if (dy < -SWIPE_PX && Math.abs(dy) > Math.abs(dx)) vote(who, 'up');
    else if (dx > SWIPE_PX) vote(who, 'yes');
    else if (dx < -SWIPE_PX) vote(who, 'no');
    else setDrag(null);
  };

  const replay = () => setPhase('setup');
  const quit = () => g.quitWith(onQuit, index, phase === 'score');
  const shell = { title: t.name, onQuit: quit, soundOn: profile.sound, onToggleSound: g.toggleSound, toast: g.toast, tint: game.tint, deep: game.deep };

  if (phase === 'setup') {
    const hz: Horizon[] = ['all', 'mois', 'annee', 'unjour'];
    const extra = (
      <section className="jx-block" aria-labelledby="jx-hz">
        <p className="jx-block-title" id="jx-hz">
          {s.horizonTitle}
        </p>
        <div className="jx-seg" role="radiogroup" aria-label={s.horizonTitle}>
          {hz.map((h) => (
            <button key={h} type="button" role="radio" aria-checked={horizon === h} className={`jx-seg-btn${horizon === h ? ' jx-seg-on' : ''}`} onClick={() => setHorizon(h)}>
              {h === 'all' ? s.all : s[h]}
            </button>
          ))}
        </div>
      </section>
    );
    return (
      <GameShell {...shell} quitDirect>
        <GameSetup game={game} profile={profile} updateProfile={updateProfile} counts={[20, 30, 50]} defaultCount={30} extra={extra} onStart={begin} />
      </GameShell>
    );
  }

  if (phase === 'pass') {
    return (
      <GameShell {...shell} center>
        <PassPhone to={nameB} onConfirm={() => setPhase('b')} />
      </GameShell>
    );
  }

  if (phase === 'score') {
    const m = matches();
    const title = pickTitle(s.titles, 'bucket');
    const shareLines = m
      .filter((x) => x.it.level !== 'coquin')
      .slice(0, 4)
      .map((x) => localize(x.it, locale).text);
    return (
      <GameShell {...shell} quitDirect>
        <ScoreScreen
          slug={game.slug}
          kicker={s.kicker}
          big={`${m.length}`}
          headline={m.length ? s.headline(m.length, total) : s.none}
          title={m.length ? title : undefined}
          onReplay={replay}
          share={m.length ? { game: t.name, headline: s.headline(m.length, total), names: `${nameA} & ${nameB}`, lines: shareLines, tint: game.tint, deep: game.deep, locale } : undefined}
        >
          {m.length ? (
            <>
              <div className="jx-list jx-list-ok">
                <h3>{s.matches}</h3>
                <ul>
                  {m.map((x) => {
                    const c = localize(x.it, locale);
                    return (
                      <li key={x.it.id}>
                        {c.text}
                        <small>
                          {s.kinds[x.it.payload.kind]} · {s[x.it.payload.horizon]}
                          {x.soon ? ` · ${s.soon}` : ''}
                        </small>
                      </li>
                    );
                  })}
                </ul>
                <p className="jx-note" style={{ marginTop: 10 }}>
                  {s.savedNote}
                </p>
              </div>
              {drawn ? (
                <div className="jx-followup">
                  <b>{s.drawn}</b>
                  {localize(drawn, locale).text}
                </div>
              ) : (
                <button
                  type="button"
                  className="jx-btn jx-btn-soft"
                  onClick={() => {
                    sound('win');
                    setDrawn(m[Math.floor(Math.random() * m.length)].it);
                  }}
                >
                  🎲 {s.draw}
                </button>
              )}
            </>
          ) : null}
        </ScoreScreen>
      </GameShell>
    );
  }

  const who = phase;
  const name = who === 'a' ? nameA : nameB;
  const item = deck[index];
  if (!item) return null;
  const c = localize(item, locale);
  const dx = drag?.dx ?? 0;
  const dy = drag?.dy ?? 0;
  const transform = leaving
    ? leaving === 'up'
      ? 'translateY(-120%) rotate(0deg)'
      : `translateX(${leaving === 'yes' ? '130%' : '-130%'}) rotate(${leaving === 'yes' ? 12 : -12}deg)`
    : `translate(${dx}px, ${Math.min(0, dy)}px) rotate(${dx / 18}deg)`;
  const stamp = leaving ?? (dy < -SWIPE_PX && Math.abs(dy) > Math.abs(dx) ? 'up' : dx > SWIPE_PX ? 'yes' : dx < -SWIPE_PX ? 'no' : null);

  return (
    <GameShell {...shell} index={index + 1} total={total}>
      <Turn label={s.turn} name={name} />
      <div className="jx-swipe-stage">
        <div
          className="jx-swipe-card"
          key={`${who}-${index}`}
          style={{ transform, transition: drag ? 'none' : 'transform .22s ease' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp(who)}
          onPointerCancel={() => {
            start.current = null;
            setDrag(null);
          }}
        >
          <span className={`jx-swipe-stamp no${stamp === 'no' ? ' show' : ''}`}>{s.no}</span>
          <span className={`jx-swipe-stamp yes${stamp === 'yes' ? ' show' : ''}`}>{s.yes}</span>
          <span className={`jx-swipe-stamp up${stamp === 'up' ? ' show' : ''}`}>{s.up}</span>
          <span className="kind">
            {s.kinds[item.payload.kind]} · {s[item.payload.horizon]}
          </span>
          <p className="txt">{c.text}</p>
        </div>
        <div className="jx-swipe-actions">
          <button type="button" className="jx-btn jx-btn-no" onClick={() => vote(who, 'no')}>
            <span aria-hidden="true">✕</span>
            {s.no}
          </button>
          <button type="button" className="jx-btn jx-btn-up" onClick={() => vote(who, 'up')}>
            <span aria-hidden="true">⚡</span>
            {s.up}
          </button>
          <button type="button" className="jx-btn jx-btn-yes" onClick={() => vote(who, 'yes')}>
            <span aria-hidden="true">♥</span>
            {s.yes}
          </button>
        </div>
      </div>
      <p className="jx-hint">{s.hint}</p>
    </GameShell>
  );
}
