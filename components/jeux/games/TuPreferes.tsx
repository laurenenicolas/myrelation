'use client';
import { useMemo, useState } from 'react';
import { pick } from '../../../lib/i18n';
import { asBank, localize } from '../../../lib/jeux/content';
import { buildDeck, markSeen } from '../../../lib/jeux/deck';
import { pickComment } from '../../../lib/jeux/comments';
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
import type { GameProps } from './types';
import bankJson from '../../../content/jeux/tu-preferes.json';

const STR = {
  fr: {
    prefix: 'Tu préfères…',
    or: 'ou',
    modeTitle: 'Comment on joue ?',
    duel: 'Duel',
    duelHint: 'chacun vote en secret',
    discussion: 'Discussion',
    discussionHint: 'on parle, sans voter',
    turn: 'À toi,',
    secret: 'Choisis en secret, l’autre ne regarde pas.',
    same: 'Pareil !',
    different: 'Pas pareil',
    why: 'Pour en parler',
    next: 'Carte suivante',
    result: 'Voir le résultat',
    nextDisc: 'Suivante',
    keep: 'On en reparle',
    kept: 'Gardée pour en reparler',
    reshuffled: 'Vous avez tout vu, on remélange !',
    kicker: 'Vos choix',
    headline: (x: number, n: number) => `Vous avez choisi pareil ${x} fois sur ${n}`,
    dig: 'Trois sujets à creuser ce soir',
    discHeadline: (n: number) => `${n} cartes parcourues`,
    discSub: (k: number) => (k === 0 ? 'Aucune carte gardée cette fois.' : k === 1 ? '1 carte gardée pour en reparler.' : `${k} cartes gardées pour en reparler.`),
    discList: 'À reparler',
    savedNote: 'Vos sujets gardés restent sur ce téléphone, sur la page du jeu.',
  },
  en: {
    prefix: 'Would you rather…',
    or: 'or',
    modeTitle: 'How do you want to play?',
    duel: 'Duel',
    duelHint: 'each votes in secret',
    discussion: 'Discussion',
    discussionHint: 'talk it through, no vote',
    turn: 'Your turn,',
    secret: 'Pick in secret, no peeking from the other.',
    same: 'Same!',
    different: 'Not the same',
    why: 'Talk about it',
    next: 'Next card',
    result: 'See the result',
    nextDisc: 'Next',
    keep: 'Talk later',
    kept: 'Kept to talk about later',
    reshuffled: 'You’ve seen them all, reshuffling!',
    kicker: 'Your picks',
    headline: (x: number, n: number) => `You picked the same ${x} times out of ${n}`,
    dig: 'Three topics to dig into tonight',
    discHeadline: (n: number) => `${n} cards covered`,
    discSub: (k: number) => (k === 0 ? 'No card kept this time.' : k === 1 ? '1 card kept to talk about later.' : `${k} cards kept to talk about later.`),
    discList: 'To talk about',
    savedNote: 'Your kept topics stay on this phone, on the game page.',
  },
};

type Phase = 'setup' | 'a' | 'pass' | 'b' | 'reveal' | 'disc' | 'score';
type Choice = 'a' | 'b';
type Mode = 'duel' | 'discussion';
type Item = GameItem<TuPreferesPayload>;

export type SavedTopic = { id: string; text: string; sub?: string; at: number; kind: 'favori' | 'divergence' };
export const TP_SAVED_KEY = 'mll_jeux_tp_favoris';

const BANK = asBank<TuPreferesPayload>(bankJson);

function saveTopics(topics: SavedTopic[]) {
  const prev = readJson<SavedTopic[]>(TP_SAVED_KEY, []);
  const ids = new Set(prev.map((t) => t.id));
  const merged = [...topics.filter((t) => !ids.has(t.id)), ...prev].slice(0, 60);
  writeJson(TP_SAVED_KEY, merged);
}

export function TuPreferes({ game, onQuit }: GameProps) {
  const g = useGame(game.slug);
  const { locale, profile, updateProfile, nameA, nameB } = g;
  const s = pick(STR, locale);
  const t = gameTexts(game, locale);
  const [mode, setMode] = useState<Mode>('duel');
  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<{ a: Choice; b: Choice }[]>([]);
  const [pendingA, setPendingA] = useState<Choice | null>(null);
  const [flash, setFlash] = useState<Choice | null>(null);
  const [kept, setKept] = useState<Set<string>>(new Set());
  const [lastSettings, setLastSettings] = useState<GameSettings | null>(null);

  const start = (settings: GameSettings) => {
    const d = buildDeck(game.slug, BANK, { level: settings.level, count: settings.count });
    if (d.reshuffled) g.showToast(s.reshuffled);
    setDeck(d.items);
    setIndex(0);
    setAnswers([]);
    setKept(new Set());
    setPendingA(null);
    setLastSettings(settings);
    g.trackStart(settings.level, settings.count);
    if (d.items.length) markSeen(game.slug, [d.items[0].id]);
    trackJeu('jeu_card', { slug: game.slug, index: 0 });
    setPhase(mode === 'duel' ? 'a' : 'disc');
  };

  const item = deck[index];
  const card = item ? localize(item, locale) : null;
  const total = deck.length;

  const goNext = () => {
    const next = index + 1;
    if (next >= total) {
      finish();
      return;
    }
    markSeen(game.slug, [deck[next].id]);
    trackJeu('jeu_card', { slug: game.slug, index: next });
    setIndex(next);
    setPendingA(null);
    setFlash(null);
    setPhase(mode === 'duel' ? 'a' : 'disc');
  };

  const finish = () => {
    if (mode === 'duel') {
      const same = answers.filter((x) => x.a === x.b).length;
      trackJeu('jeu_end', { slug: game.slug, score: pct(same, answers.length) });
      const div = deck
        .map((it, i) => ({ it, ans: answers[i] }))
        .filter((x) => x.ans && x.ans.a !== x.ans.b)
        .map((x) => {
          const c = localize(x.it, locale);
          return { id: x.it.id, text: `${c.a} / ${c.b}`, sub: `${nameA} : ${x.ans.a === 'a' ? c.a : c.b} · ${nameB} : ${x.ans.b === 'a' ? c.a : c.b}`, at: Date.now(), kind: 'divergence' as const };
        });
      saveTopics(div.slice(0, 3));
    } else {
      trackJeu('jeu_end', { slug: game.slug, score: kept.size });
      const fav = deck
        .filter((it) => kept.has(it.id))
        .map((it) => {
          const c = localize(it, locale);
          return { id: it.id, text: `${c.a} / ${c.b}`, at: Date.now(), kind: 'favori' as const };
        });
      saveTopics(fav);
    }
    setPhase('score');
  };

  const choose = (who: 'a' | 'b', choice: Choice) => {
    sound('tap');
    setFlash(choice);
    setTimeout(() => {
      setFlash(null);
      if (who === 'a') {
        setPendingA(choice);
        setPhase('pass');
      } else {
        setAnswers((prev) => [...prev, { a: pendingA ?? 'a', b: choice }]);
        setPhase('reveal');
      }
    }, 300);
  };

  const replay = () => setPhase('setup');
  const quit = () => g.quitWith(onQuit, index, phase === 'score');
  const shell = { title: t.name, onQuit: quit, soundOn: profile.sound, onToggleSound: g.toggleSound, toast: g.toast, tint: game.tint, deep: game.deep };

  /* ---------- Rendus ---------- */
  if (phase === 'setup') {
    const extra = (
      <section className="jx-block" aria-labelledby="jx-mode">
        <p className="jx-block-title" id="jx-mode">
          {s.modeTitle}
        </p>
        <div className="jx-seg" role="radiogroup" aria-label={s.modeTitle}>
          <button type="button" role="radio" aria-checked={mode === 'duel'} className={`jx-seg-btn${mode === 'duel' ? ' jx-seg-on' : ''}`} onClick={() => setMode('duel')}>
            {s.duel}
            <small>{s.duelHint}</small>
          </button>
          <button type="button" role="radio" aria-checked={mode === 'discussion'} className={`jx-seg-btn${mode === 'discussion' ? ' jx-seg-on' : ''}`} onClick={() => setMode('discussion')}>
            {s.discussion}
            <small>{s.discussionHint}</small>
          </button>
        </div>
      </section>
    );
    return (
      <GameShell {...shell} quitDirect>
        <GameSetup game={game} profile={profile} updateProfile={updateProfile} extra={extra} onStart={start} />
      </GameShell>
    );
  }

  if (phase === 'score') {
    if (mode === 'duel') {
      const same = answers.filter((x) => x.a === x.b).length;
      const percent = pct(same, answers.length);
      const diverged = deck
        .map((it, i) => ({ it, ans: answers[i] }))
        .filter((x) => x.ans && x.ans.a !== x.ans.b)
        .slice(0, 3);
      return (
        <GameShell {...shell} quitDirect>
          <ScoreScreen
            slug={game.slug}
            kicker={s.kicker}
            big={`${percent} %`}
            headline={s.headline(same, answers.length)}
            comment={pickComment(percent, locale)}
            onReplay={replay}
            share={{ game: t.name, headline: `${percent} %`, sub: s.headline(same, answers.length), names: `${nameA} & ${nameB}`, tint: game.tint, deep: game.deep, locale }}
          >
            {diverged.length ? (
              <div className="jx-list">
                <h3>{s.dig}</h3>
                <ul>
                  {diverged.map((x) => {
                    const c = localize(x.it, locale);
                    return (
                      <li key={x.it.id}>
                        {c.a} <span style={{ color: '#9A9088' }}>{s.or}</span> {c.b}
                        <small>
                          {nameA} : {x.ans.a === 'a' ? c.a : c.b} · {nameB} : {x.ans.b === 'a' ? c.a : c.b}
                        </small>
                      </li>
                    );
                  })}
                </ul>
                <p className="jx-note" style={{ marginTop: 10 }}>
                  {s.savedNote}
                </p>
              </div>
            ) : null}
          </ScoreScreen>
        </GameShell>
      );
    }
    const keptItems = deck.filter((it) => kept.has(it.id));
    return (
      <GameShell {...shell} quitDirect>
        <ScoreScreen slug={game.slug} kicker={s.kicker} headline={s.discHeadline(total)} sub={s.discSub(keptItems.length)} onReplay={replay}>
          {keptItems.length ? (
            <div className="jx-list">
              <h3>{s.discList}</h3>
              <ul>
                {keptItems.map((it) => {
                  const c = localize(it, locale);
                  return (
                    <li key={it.id}>
                      {c.a} <span style={{ color: '#9A9088' }}>{s.or}</span> {c.b}
                    </li>
                  );
                })}
              </ul>
              <p className="jx-note" style={{ marginTop: 10 }}>
                {s.savedNote}
              </p>
            </div>
          ) : null}
        </ScoreScreen>
      </GameShell>
    );
  }

  if (!card || !item) return null;

  if (phase === 'pass') {
    return (
      <GameShell {...shell} index={index + 1} total={total} center>
        <PassPhone to={nameB} onConfirm={() => setPhase('b')} />
      </GameShell>
    );
  }

  if (phase === 'reveal') {
    const ans = answers[answers.length - 1];
    const agree = ans.a === ans.b;
    const label = (c: Choice) => (c === 'a' ? card.a : card.b);
    const last = index + 1 >= total;
    return (
      <GameShell
        {...shell}
        index={index + 1}
        total={total}
        footer={
          <button type="button" className="jx-btn jx-btn-primary" onClick={goNext}>
            {last ? s.result : s.next}
          </button>
        }
      >
        <QuestionCard prefix={s.prefix} text={`${card.a} ${s.or} ${card.b}`} size="sm" animKey={item.id} />
        <div style={{ height: 14 }} />
        <RevealPanel
          a={{ name: nameA, answer: label(ans.a) }}
          b={{ name: nameB, answer: label(ans.b) }}
          agree={agree}
          labels={{ agree: s.same, disagree: s.different }}
          followUp={!agree && card.follow_up ? { title: s.why, text: card.follow_up } : undefined}
        />
      </GameShell>
    );
  }

  if (phase === 'disc') {
    const isKept = kept.has(item.id);
    const last = index + 1 >= total;
    return (
      <GameShell
        {...shell}
        index={index + 1}
        total={total}
        center
        footer={
          <div className="jx-foot-row">
            <button
              type="button"
              className={`jx-btn ${isKept ? 'jx-btn-soft' : 'jx-btn-ghost'}`}
              onClick={() => {
                sound('tap');
                setKept((prev) => {
                  const n = new Set(prev);
                  if (n.has(item.id)) n.delete(item.id);
                  else n.add(item.id);
                  return n;
                });
              }}
            >
              {isKept ? `✓ ${s.kept}` : s.keep}
            </button>
            <button type="button" className="jx-btn jx-btn-primary" onClick={goNext}>
              {last ? s.result : s.nextDisc}
            </button>
          </div>
        }
      >
        <QuestionCard prefix={s.prefix} text={card.a} animKey={item.id} size="lg">
          <p className="jx-qcard-sub" style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '.1em', fontWeight: 700, color: game.deep }}>
            {s.or}
          </p>
          <p className="jx-qcard-text jx-qcard-text-lg" style={{ marginTop: 6 }}>
            {card.b}
          </p>
          {card.follow_up ? <p className="jx-qcard-sub">{card.follow_up}</p> : null}
        </QuestionCard>
      </GameShell>
    );
  }

  // phase 'a' ou 'b' : vote secret
  const who = phase === 'a' ? nameA : nameB;
  return (
    <GameShell {...shell} index={index + 1} total={total}>
      <Turn label={s.turn} name={who} />
      <QuestionCard prefix={s.prefix} text={card.a} animKey={`${item.id}-${phase}`} size="sm">
        <p className="jx-qcard-sub" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.1em', fontWeight: 700, color: game.deep, marginTop: 8 }}>
          {s.or}
        </p>
        <p className="jx-qcard-text jx-qcard-text-sm" style={{ marginTop: 4 }}>
          {card.b}
        </p>
      </QuestionCard>
      <div style={{ height: 16 }} />
      <div className="jx-options">
        <button type="button" className={`jx-option${flash === 'a' ? ' jx-option-on' : ''}`} disabled={flash !== null} onClick={() => choose(phase, 'a')}>
          <span className="k">A</span>
          {card.a}
        </button>
        <button type="button" className={`jx-option${flash === 'b' ? ' jx-option-on' : ''}`} disabled={flash !== null} onClick={() => choose(phase, 'b')}>
          <span className="k">B</span>
          {card.b}
        </button>
      </div>
      <p className="jx-hint">{s.secret}</p>
    </GameShell>
  );
}
