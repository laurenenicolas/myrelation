'use client';
import { useState } from 'react';
import { pick } from '../../../lib/i18n';
import { asBank, localize } from '../../../lib/jeux/content';
import { buildDeck, markSeen } from '../../../lib/jeux/deck';
import { gameTexts } from '../../../lib/jeux/registry';
import { readJson, writeJson } from '../../../lib/jeux/storage';
import { sound } from '../../../lib/jeux/sound';
import { trackJeu } from '../../../lib/jeux/track';
import type { GameItem, GameSettings, TuPreferesPayload } from '../../../lib/jeux/types';
import { GameShell } from '../GameShell';
import { GameSetup } from '../GameSetup';
import { PassPhone } from '../PassPhone';
import { QuestionCard, Turn } from '../QuestionCard';
import { RevealPanel } from '../RevealPanel';
import { ScoreScreen } from '../ScoreScreen';
import { pct } from '../ui';
import { useGame } from '../useGame';
import { knowTitle } from '../../../lib/jeux/comments';
import type { GameProps } from './types';
import mainJson from '../../../content/jeux/tu-preferes.json';
import extraJson from '../../../content/jeux/tu-preferes-pour-toi.json';

const STR = {
  fr: {
    prefix: 'Tu préfères…',
    or: 'ou',
    answerFor: 'réponds pour toi',
    guessFor: (n: string) => `qu’a choisi ${n} ?`,
    secret: 'En secret : l’autre ne regarde pas.',
    right: 'Juste !',
    wrong: 'Raté',
    why: 'Pour en parler',
    whyText: 'Et toi, tu aurais cru quoi ?',
    next: 'Carte suivante',
    result: 'Voir le résultat',
    round2: 'Manche 2 : on inverse',
    roundScore: (b: string, a: string, p: number) => `${b} connaît les goûts de ${a} à ${p} %`,
    kicker: 'Les goûts de l’autre',
    headline: 'Vous connaissez les goûts de l’autre à',
    unknown: (a: string, b: string) => `3 préférences de ${a} que ${b} ignorait`,
    none: (b: string) => `${b} n’a rien raté.`,
    reshuffled: 'Vous avez tout vu, on remélange !',
  },
  en: {
    prefix: 'Would you rather…',
    or: 'or',
    answerFor: 'answer for yourself',
    guessFor: (n: string) => `what did ${n} pick?`,
    secret: 'In secret: no peeking from the other.',
    right: 'Correct!',
    wrong: 'Missed',
    why: 'Talk about it',
    whyText: 'And you, what would you have guessed?',
    next: 'Next card',
    result: 'See the result',
    round2: 'Round 2: swap roles',
    roundScore: (b: string, a: string, p: number) => `${b} knows ${a}’s tastes ${p}%`,
    kicker: 'Each other’s tastes',
    headline: 'You know each other’s tastes',
    unknown: (a: string, b: string) => `3 preferences of ${a} that ${b} didn’t know`,
    none: (b: string) => `${b} missed nothing.`,
    reshuffled: 'You’ve seen them all, reshuffling!',
  },
};

type Phase = 'setup' | 'answer' | 'pass' | 'guess' | 'reveal' | 'between' | 'score';
type Choice = 'a' | 'b';
type Item = GameItem<TuPreferesPayload>;

// Banque de Tu préfères + 100 cartes propres, avec une mémoire des cartes vues distincte (clé = slug du jeu).
const BANK: Item[] = [...asBank<TuPreferesPayload>(mainJson), ...asBank<TuPreferesPayload>(extraJson)];
const SAVED_KEY = 'mll_jeux_tpt_favoris';

export function TuPreferesPourToi({ game, onQuit }: GameProps) {
  const g = useGame(game.slug);
  const { locale, profile, updateProfile, nameA, nameB } = g;
  const s = pick(STR, locale);
  const t = gameTexts(game, locale);
  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [turns, setTurns] = useState<{ answer: Choice; guess: Choice }[]>([]);
  const [pending, setPending] = useState<Choice | null>(null);
  const [flash, setFlash] = useState<Choice | null>(null);
  const total = deck.length;
  const half = Math.floor(total / 2);
  const round = index < half ? 1 : 2;
  const answerer = round === 1 ? nameA : nameB;
  const guesser = round === 1 ? nameB : nameA;

  const start = (settings: GameSettings) => {
    const count = settings.count % 2 === 0 ? settings.count : settings.count + 1;
    const d = buildDeck(game.slug, BANK, { level: settings.level, count });
    if (d.reshuffled) g.showToast(s.reshuffled);
    setDeck(d.items);
    setIndex(0);
    setTurns([]);
    setPending(null);
    markSeen(game.slug, d.items.map((it) => it.id));
    g.trackStart(settings.level, count);
    trackJeu('jeu_card', { slug: game.slug, index: 0 });
    setPhase('answer');
  };

  const choose = (choice: Choice) => {
    if (flash !== null) return;
    sound('tap');
    setFlash(choice);
    setTimeout(() => {
      setFlash(null);
      if (phase === 'answer') {
        setPending(choice);
        setPhase('pass');
      } else {
        setTurns((prev) => [...prev, { answer: pending ?? 'a', guess: choice }]);
        setPhase('reveal');
      }
    }, 300);
  };

  const scoreOf = (list: { answer: Choice; guess: Choice }[]) => pct(list.filter((x) => x.answer === x.guess).length, list.length);

  const next = () => {
    const n = index + 1;
    setPending(null);
    if (n >= total) {
      const r1 = scoreOf(turns.slice(0, half));
      const r2 = scoreOf(turns.slice(half));
      trackJeu('jeu_end', { slug: game.slug, score: Math.round((r1 + r2) / 2) });
      const missed = deck
        .map((it, i) => ({ it, tr: turns[i], i }))
        .filter((x) => x.tr && x.tr.answer !== x.tr.guess)
        .slice(0, 6)
        .map((x) => {
          const c = localize(x.it, locale);
          const who = x.i < half ? nameA : nameB;
          return { id: `${x.it.id}-${who}`, text: `${c.a} / ${c.b}`, sub: `${who} : ${x.tr.answer === 'a' ? c.a : c.b}`, at: Date.now(), kind: 'divergence' };
        });
      const prev = readJson<{ id: string }[]>(SAVED_KEY, []);
      const ids = new Set(prev.map((p) => p.id));
      writeJson(SAVED_KEY, [...missed.filter((m) => !ids.has(m.id)), ...prev].slice(0, 60));
      setPhase('score');
      return;
    }
    setIndex(n);
    trackJeu('jeu_card', { slug: game.slug, index: n });
    setPhase(n === half ? 'between' : 'answer');
  };

  const replay = () => setPhase('setup');
  const quit = () => g.quitWith(onQuit, index, phase === 'score');
  const shell = { title: t.name, onQuit: quit, soundOn: profile.sound, onToggleSound: g.toggleSound, toast: g.toast, tint: game.tint, deep: game.deep };

  if (phase === 'setup') {
    return (
      <GameShell {...shell} quitDirect>
        <GameSetup game={game} profile={profile} updateProfile={updateProfile} counts={[10, 20, 30]} defaultCount={20} onStart={start} />
      </GameShell>
    );
  }

  if (phase === 'score') {
    const r1 = scoreOf(turns.slice(0, half));
    const r2 = scoreOf(turns.slice(half));
    const global = Math.round((r1 + r2) / 2);
    const title = knowTitle(global, locale, 'tpt');
    const missedFor = (who: 'a' | 'b') =>
      deck
        .map((it, i) => ({ it, tr: turns[i], i }))
        .filter((x) => x.tr && x.tr.answer !== x.tr.guess && (who === 'a' ? x.i < half : x.i >= half))
        .slice(0, 3);
    const list = (who: 'a' | 'b') => {
      const rows = missedFor(who);
      const name = who === 'a' ? nameA : nameB;
      const other = who === 'a' ? nameB : nameA;
      return (
        <div className="jx-list">
          <h3>{s.unknown(name, other)}</h3>
          {rows.length ? (
            <ul>
              {rows.map((x) => {
                const c = localize(x.it, locale);
                return (
                  <li key={x.it.id}>
                    {c.a} <span style={{ color: '#9A9088' }}>{s.or}</span> {c.b}
                    <small>
                      {name} : {x.tr.answer === 'a' ? c.a : c.b}
                    </small>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="jx-note">{s.none(other)}</p>
          )}
        </div>
      );
    };
    return (
      <GameShell {...shell} quitDirect>
        <ScoreScreen
          slug={game.slug}
          kicker={s.kicker}
          big={`${global} %`}
          headline={s.headline}
          title={title}
          pair={{ a: { value: `${r1} %`, label: s.roundScore(nameB, nameA, r1) }, b: { value: `${r2} %`, label: s.roundScore(nameA, nameB, r2) } }}
          onReplay={replay}
          share={{ game: t.name, headline: `${global} %`, sub: `${s.roundScore(nameB, nameA, r1)} · ${s.roundScore(nameA, nameB, r2)}`, names: `${nameA} & ${nameB}`, tint: game.tint, deep: game.deep, locale }}
        >
          {list('a')}
          {list('b')}
        </ScoreScreen>
      </GameShell>
    );
  }

  if (phase === 'between') {
    const r1 = scoreOf(turns.slice(0, half));
    return (
      <GameShell
        {...shell}
        index={index + 1}
        total={total}
        center
        footer={
          <button type="button" className="jx-btn jx-btn-primary" onClick={() => setPhase('answer')}>
            {s.round2}
          </button>
        }
      >
        <div className="jx-score-card">
          <span className="jx-score-kicker">{s.roundScore(nameB, nameA, r1)}</span>
          <div className="jx-score-num">{r1} %</div>
          <p className="jx-score-sub">{s.round2}</p>
        </div>
      </GameShell>
    );
  }

  const item = deck[index];
  if (!item) return null;
  const c = localize(item, locale);
  const label = (x: Choice) => (x === 'a' ? c.a : c.b);

  if (phase === 'pass') {
    return (
      <GameShell {...shell} index={index + 1} total={total} center>
        <PassPhone to={guesser} onConfirm={() => setPhase('guess')} />
      </GameShell>
    );
  }

  if (phase === 'reveal') {
    const tr = turns[turns.length - 1];
    const ok = tr.answer === tr.guess;
    const last = index + 1 >= total;
    return (
      <GameShell
        {...shell}
        index={index + 1}
        total={total}
        footer={
          <button type="button" className="jx-btn jx-btn-primary" onClick={next}>
            {last ? s.result : s.next}
          </button>
        }
      >
        <QuestionCard prefix={s.prefix} text={`${c.a} ${s.or} ${c.b}`} size="sm" animKey={`${item.id}-r`} />
        <div style={{ height: 14 }} />
        <RevealPanel
          a={{ name: answerer, answer: label(tr.answer), tone: 'good' }}
          b={{ name: guesser, answer: label(tr.guess), tone: ok ? 'good' : 'bad' }}
          agree={ok}
          labels={{ agree: s.right, disagree: s.wrong }}
          followUp={!ok ? { title: s.why, text: s.whyText } : undefined}
        />
      </GameShell>
    );
  }

  const who = phase === 'answer' ? answerer : guesser;
  const turnLabel = phase === 'answer' ? s.answerFor : s.guessFor(answerer);
  return (
    <GameShell {...shell} index={index + 1} total={total} center>
      <Turn label={`${who},`} name={turnLabel} />
      <span className="jx-qcard-prefix" style={{ marginBottom: 12 }}>
        {s.prefix}
      </span>
      <div className="jx-options" key={`${item.id}-${phase}`} style={{ animation: 'jx-in .28s cubic-bezier(.2,.8,.2,1)' }}>
        <button type="button" className={`jx-option jx-option-lg${flash === 'a' ? ' jx-option-on' : ''}`} disabled={flash !== null} onClick={() => choose('a')}>
          <span className="k">A</span>
          {c.a}
        </button>
        <div className="jx-or" aria-hidden="true">
          {s.or}
        </div>
        <button type="button" className={`jx-option jx-option-lg${flash === 'b' ? ' jx-option-on' : ''}`} disabled={flash !== null} onClick={() => choose('b')}>
          <span className="k">B</span>
          {c.b}
        </button>
      </div>
      <p className="jx-hint">{s.secret}</p>
    </GameShell>
  );
}
