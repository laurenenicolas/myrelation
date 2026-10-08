'use client';
import { useEffect, useState } from 'react';
import { pick } from '../../../lib/i18n';
import { asBank, localize } from '../../../lib/jeux/content';
import { buildDeck, markSeen } from '../../../lib/jeux/deck';
import { knowTitle } from '../../../lib/jeux/comments';
import { gameTexts } from '../../../lib/jeux/registry';
import { readJson, writeJson } from '../../../lib/jeux/storage';
import { sound } from '../../../lib/jeux/sound';
import { trackJeu } from '../../../lib/jeux/track';
import type { DevinePayload, GameItem, GameSettings } from '../../../lib/jeux/types';
import { GameShell } from '../GameShell';
import { GameSetup } from '../GameSetup';
import { PassPhone } from '../PassPhone';
import { QuestionCard, Turn } from '../QuestionCard';
import { ScoreScreen } from '../ScoreScreen';
import { pct } from '../ui';
import { useGame } from '../useGame';
import type { GameProps } from './types';
import bankJson from '../../../content/jeux/devine-ma-reponse.json';

const STR = {
  fr: {
    answerFor: 'réponds pour toi',
    guessFor: (n: string) => `devine ce que ${n} a répondu`,
    secret: 'En secret : l’autre ne regarde pas.',
    bonus: 'Bonus : vaut double',
    right: 'Juste !',
    wrong: 'Raté',
    truth: (n: string) => `Réponse de ${n}`,
    guess: (n: string) => `Supposition de ${n}`,
    why: 'Pourquoi ?',
    next: 'Question suivante',
    round2: 'Manche 2 : on inverse',
    result: 'Voir le résultat',
    roundScore: (b: string, a: string, p: number) => `${b} connaît ${a} à ${p} %`,
    kicker: 'Connaissance mutuelle',
    headline: 'Vous vous connaissez à',
    remember: (n: string) => `Trois choses à retenir sur ${n}`,
    reshuffled: 'Vous avez tout vu, on remélange !',
    ctaTitle: 'Vous voulez savoir pourquoi vous vous connaissez si bien (ou pas) ?',
    ctaText: 'Le test de couple MyLoveLab mesure vos 7 dimensions en 15 minutes.',
    questions: 'questions',
    none: 'Aucune erreur. Impressionnant.',
    knows: (n: string) => `${n} a tout compris.`,
  },
  en: {
    answerFor: 'answer for yourself',
    guessFor: (n: string) => `guess what ${n} answered`,
    secret: 'In secret: no peeking from the other.',
    bonus: 'Bonus: double points',
    right: 'Correct!',
    wrong: 'Missed',
    truth: (n: string) => `${n}’s answer`,
    guess: (n: string) => `${n}’s guess`,
    why: 'Why?',
    next: 'Next question',
    round2: 'Round 2: swap roles',
    result: 'See the result',
    roundScore: (b: string, a: string, p: number) => `${b} knows ${a} ${p}%`,
    kicker: 'Mutual knowledge',
    headline: 'You know each other',
    remember: (n: string) => `Three things to remember about ${n}`,
    reshuffled: 'You’ve seen them all, reshuffling!',
    ctaTitle: 'Want to know why you know each other so well (or not)?',
    ctaText: 'The MyLoveLab couple test measures your 7 dimensions in 15 minutes.',
    questions: 'questions',
    none: 'No mistakes. Impressive.',
    knows: (n: string) => `${n} got everything.`,
  },
};

type Phase = 'setup' | 'answer' | 'pass' | 'guess' | 'reveal' | 'between' | 'score';
type Item = GameItem<DevinePayload>;
type TurnRec = { answer: number; guess: number; bonus: boolean };

const BANK = asBank<DevinePayload>(bankJson);
const SAVED_KEY = 'mll_jeux_dmr_favoris';

export function DevineMaReponse({ game, onQuit }: GameProps) {
  const g = useGame(game.slug);
  const { locale, profile, updateProfile, nameA, nameB } = g;
  const s = pick(STR, locale);
  const t = gameTexts(game, locale);
  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [turns, setTurns] = useState<TurnRec[]>([]);
  const [pending, setPending] = useState<number | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const total = deck.length;
  const half = Math.floor(total / 2);
  // Manche 1 : A répond, B devine. Manche 2 : inversé.
  const round = index < half ? 1 : 2;
  const answerer = round === 1 ? nameA : nameB;
  const guesser = round === 1 ? nameB : nameA;

  const start = (settings: GameSettings) => {
    const count = settings.count % 2 === 0 ? settings.count : settings.count + 1;
    const d = buildDeck(game.slug, BANK, { level: settings.level, count });
    if (d.reshuffled) g.showToast(s.reshuffled);
    // Bonus : une question sur cinq (les cartes weight 2 en priorité), réparti sur les deux manches.
    setDeck(d.items);
    setIndex(0);
    setTurns([]);
    setPending(null);
    setFlash(null);
    setShowWhy(false);
    markSeen(game.slug, d.items.map((it) => it.id));
    g.trackStart(settings.level, count);
    trackJeu('jeu_card', { slug: game.slug, index: 0 });
    setPhase('answer');
  };

  const isBonus = (i: number) => i % 5 === 4;

  const choose = (choice: number) => {
    if (flash !== null) return;
    sound('tap');
    setFlash(choice);
    setTimeout(() => {
      setFlash(null);
      if (phase === 'answer') {
        setPending(choice);
        setPhase('pass');
      } else {
        setTurns((prev) => [...prev, { answer: pending ?? 0, guess: choice, bonus: isBonus(index) }]);
        setShowWhy(false);
        setPhase('reveal');
      }
    }, 300);
  };

  const scoreOf = (list: TurnRec[]) => {
    const max = list.reduce((acc, x) => acc + (x.bonus ? 2 : 1), 0);
    const got = list.reduce((acc, x) => acc + (x.answer === x.guess ? (x.bonus ? 2 : 1) : 0), 0);
    return pct(got, max);
  };

  const next = () => {
    const n = index + 1;
    setPending(null);
    if (n >= total) {
      const r1 = scoreOf(turns.slice(0, half));
      const r2 = scoreOf(turns.slice(half));
      trackJeu('jeu_end', { slug: game.slug, score: Math.round((r1 + r2) / 2) });
      // Les erreurs vont dans « sujets à creuser » sur la page du jeu.
      const wrong = deck
        .map((it, i) => ({ it, tr: turns[i], i }))
        .filter((x) => x.tr && x.tr.answer !== x.tr.guess)
        .slice(0, 6)
        .map((x) => {
          const c = localize(x.it, locale);
          const who = x.i < half ? nameA : nameB;
          return { id: `${x.it.id}-${who}`, text: c.question, sub: `${who} : ${c.options[x.tr.answer]}`, at: Date.now(), kind: 'divergence' };
        });
      const prev = readJson<{ id: string }[]>(SAVED_KEY, []);
      const ids = new Set(prev.map((p) => p.id));
      writeJson(SAVED_KEY, [...wrong.filter((w) => !ids.has(w.id)), ...prev].slice(0, 60));
      setPhase('score');
      return;
    }
    setIndex(n);
    trackJeu('jeu_card', { slug: game.slug, index: n });
    if (n === half) setPhase('between');
    else setPhase('answer');
  };

  const replay = () => setPhase('setup');
  const quit = () => g.quitWith(onQuit, index, phase === 'score');
  const shell = { title: t.name, onQuit: quit, soundOn: profile.sound, onToggleSound: g.toggleSound, toast: g.toast, tint: game.tint, deep: game.deep };

  if (phase === 'setup') {
    return (
      <GameShell {...shell} quitDirect>
        <GameSetup game={game} profile={profile} updateProfile={updateProfile} counts={[10, 20, 30]} defaultCount={20} countLabel={s.questions} onStart={start} />
      </GameShell>
    );
  }

  if (phase === 'score') {
    const r1 = scoreOf(turns.slice(0, half)); // B connaît A
    const r2 = scoreOf(turns.slice(half)); // A connaît B
    const global = Math.round((r1 + r2) / 2);
    const title = knowTitle(global, locale, 'dmr');
    const wrongFor = (who: 'a' | 'b') =>
      deck
        .map((it, i) => ({ it, tr: turns[i], i }))
        .filter((x) => x.tr && x.tr.answer !== x.tr.guess && (who === 'a' ? x.i < half : x.i >= half))
        .slice(0, 3);
    const wrongA = wrongFor('a');
    const wrongB = wrongFor('b');
    const list = (who: 'a' | 'b', rows: typeof wrongA) => {
      const name = who === 'a' ? nameA : nameB;
      const other = who === 'a' ? nameB : nameA;
      return (
        <div className="jx-list">
          <h3>{s.remember(name)}</h3>
          {rows.length ? (
            <ul>
              {rows.map((x) => {
                const c = localize(x.it, locale);
                return (
                  <li key={x.it.id}>
                    {c.question}
                    <small>
                      {name} : {c.options[x.tr.answer]}
                    </small>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="jx-note">{s.knows(other)}</p>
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
          cta={{ title: s.ctaTitle, text: s.ctaText, href: locale === 'en' ? '/en/test' : '/test' }}
          share={{ game: t.name, headline: `${global} %`, sub: `${s.roundScore(nameB, nameA, r1)} · ${s.roundScore(nameA, nameB, r2)}`, names: `${nameA} & ${nameB}`, tint: game.tint, deep: game.deep, locale }}
        >
          {list('a', wrongA)}
          {list('b', wrongB)}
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
  const bonus = isBonus(index);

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
        <QuestionCard prefix={bonus ? s.bonus : undefined} text={c.question} size="sm" animKey={`${item.id}-r`} />
        <div style={{ height: 14 }} />
        <div className="jx-reveal">
          <div className="jx-options">
            {c.options.map((o, i) => {
              const cls = i === tr.answer ? ' jx-option-good' : i === tr.guess ? ' jx-option-bad' : ' jx-option-muted';
              return (
                <button key={i} type="button" className={`jx-option${cls}`} disabled>
                  <span className="k">{String.fromCharCode(65 + i)}</span>
                  <span>
                    {o}
                    {i === tr.answer ? <small style={{ display: 'block', fontSize: 12, color: '#2E7D4F', fontWeight: 700 }}>{s.truth(answerer)}</small> : null}
                    {i === tr.guess && !ok ? <small style={{ display: 'block', fontSize: 12, color: '#A85C2B', fontWeight: 700 }}>{s.guess(guesser)}</small> : null}
                  </span>
                </button>
              );
            })}
          </div>
          <span className={`jx-verdict ${ok ? 'jx-verdict-good' : 'jx-verdict-bad'}`}>{ok ? `✓ ${s.right}` : s.wrong}</span>
          {c.follow_up ? (
            showWhy ? (
              <div className="jx-followup">
                <b>{s.why}</b>
                {c.follow_up}
              </div>
            ) : (
              <button type="button" className="jx-btn jx-btn-ghost jx-btn-sm" style={{ justifySelf: 'center' }} onClick={() => setShowWhy(true)}>
                {s.why}
              </button>
            )
          ) : null}
        </div>
        <RevealSound ok={ok} />
      </GameShell>
    );
  }

  // phase 'answer' ou 'guess'
  const who = phase === 'answer' ? answerer : guesser;
  const label = phase === 'answer' ? s.answerFor : s.guessFor(answerer);
  return (
    <GameShell {...shell} index={index + 1} total={total}>
      <Turn label={`${who},`} name={label} />
      <QuestionCard prefix={bonus ? s.bonus : undefined} text={c.question} animKey={`${item.id}-${phase}`} />
      <div style={{ height: 14 }} />
      <div className="jx-options">
        {c.options.map((o, i) => (
          <button key={i} type="button" className={`jx-option${flash === i ? ' jx-option-on' : ''}`} disabled={flash !== null} onClick={() => choose(i)}>
            <span className="k">{String.fromCharCode(65 + i)}</span>
            {o}
          </button>
        ))}
      </div>
      <p className="jx-hint">{s.secret}</p>
    </GameShell>
  );
}

/** Son distinct selon le cas, joué une fois par révélation (le composant est remonté à chaque question). */
function RevealSound({ ok }: { ok: boolean }) {
  useEffect(() => {
    sound(ok ? 'agree' : 'disagree');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
