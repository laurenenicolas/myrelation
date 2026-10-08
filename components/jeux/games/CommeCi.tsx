'use client';
import { useEffect, useRef, useState } from 'react';
import { pick } from '../../../lib/i18n';
import { asBank, localize } from '../../../lib/jeux/content';
import { buildDeck, markSeen } from '../../../lib/jeux/deck';
import { pickComment } from '../../../lib/jeux/comments';
import { gameTexts } from '../../../lib/jeux/registry';
import { sound } from '../../../lib/jeux/sound';
import { trackJeu } from '../../../lib/jeux/track';
import type { CommeCiPayload, GameItem, GameSettings } from '../../../lib/jeux/types';
import { GameShell } from '../GameShell';
import { GameSetup } from '../GameSetup';
import { PassPhone } from '../PassPhone';
import { Turn } from '../QuestionCard';
import { ScoreScreen } from '../ScoreScreen';
import { Timer } from '../Timer';
import { pct } from '../ui';
import { useGame } from '../useGame';
import type { GameProps } from './types';
import bankJson from '../../../content/jeux/comme-ci-comme-ca.json';

const STR = {
  fr: {
    chrono: 'Chrono',
    chronoOn: 'Oui',
    chronoOnHint: '3 secondes par carte',
    chronoOff: 'Non',
    chronoOffHint: 'on prend son temps',
    turn: 'À toi,',
    hint: 'Touche ou glisse vers ton choix. Les réponses restent cachées.',
    none: 'sans réponse',
    reshuffled: 'Vous avez tout vu, on remélange !',
    kicker: 'Ressemblance',
    headline: (x: number, n: number) => `Vous avez répondu pareil ${x} fois sur ${n}`,
    surprising: 'Vos désaccords les plus surprenants',
    all: 'Toutes les cartes',
    onlyDiff: 'Voir seulement les désaccords',
    showAll: 'Voir toutes les cartes',
    noDiff: 'Aucun désaccord. Vraiment ?',
    shareSub: (x: number) => `Vous vous ressemblez à ${x} %`,
  },
  en: {
    chrono: 'Timer',
    chronoOn: 'Yes',
    chronoOnHint: '3 seconds per card',
    chronoOff: 'No',
    chronoOffHint: 'take your time',
    turn: 'Your turn,',
    hint: 'Tap or swipe towards your pick. Answers stay hidden.',
    none: 'no answer',
    reshuffled: 'You’ve seen them all, reshuffling!',
    kicker: 'Similarity',
    headline: (x: number, n: number) => `You answered the same ${x} times out of ${n}`,
    surprising: 'Your most surprising disagreements',
    all: 'All cards',
    onlyDiff: 'Show only disagreements',
    showAll: 'Show all cards',
    noDiff: 'No disagreement. Really?',
    shareSub: (x: number) => `You are ${x}% alike`,
  },
};

type Phase = 'setup' | 'a' | 'pass' | 'b' | 'score';
type Choice = 'left' | 'right' | 'none';
type Item = GameItem<CommeCiPayload>;

const BANK = asBank<CommeCiPayload>(bankJson);
const SWIPE_PX = 40;

export function CommeCi({ game, onQuit }: GameProps) {
  const g = useGame(game.slug);
  const { locale, profile, updateProfile, nameA, nameB } = g;
  const s = pick(STR, locale);
  const t = gameTexts(game, locale);
  const [chrono, setChrono] = useState(true);
  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [ansA, setAnsA] = useState<Choice[]>([]);
  const [ansB, setAnsB] = useState<Choice[]>([]);
  const [flash, setFlash] = useState<Choice | null>(null);
  const [onlyDiff, setOnlyDiff] = useState(false);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const total = deck.length;

  const start = (settings: GameSettings) => {
    const d = buildDeck(game.slug, BANK, { level: settings.level, count: settings.count, groupOf: (it) => it.payload.category });
    if (d.reshuffled) g.showToast(s.reshuffled);
    setDeck(d.items);
    setIndex(0);
    setAnsA([]);
    setAnsB([]);
    setFlash(null);
    setOnlyDiff(false);
    markSeen(game.slug, d.items.map((it) => it.id));
    g.trackStart(settings.level, settings.count);
    setPhase('a');
  };

  const record = (who: 'a' | 'b', choice: Choice) => {
    if (flash !== null) return;
    if (choice !== 'none') sound('swipe');
    setFlash(choice);
    trackJeu('jeu_card', { slug: game.slug, index });
    setTimeout(() => {
      setFlash(null);
      const next = index + 1;
      if (who === 'a') setAnsA((p) => [...p, choice]);
      else setAnsB((p) => [...p, choice]);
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
    }, 160);
  };

  // Score : envoyé une fois à l'arrivée sur l'écran de fin.
  useEffect(() => {
    if (phase !== 'score') return;
    const same = ansA.filter((a, i) => a !== 'none' && a === ansB[i]).length;
    trackJeu('jeu_end', { slug: game.slug, score: pct(same, total) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const onPointerDown = (e: React.PointerEvent) => {
    startX.current = e.clientX;
  };
  const onPointerUp = (who: 'a' | 'b') => (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) >= SWIPE_PX) {
      swiped.current = true;
      setTimeout(() => (swiped.current = false), 350);
      record(who, dx > 0 ? 'right' : 'left');
    }
  };
  const onTap = (who: 'a' | 'b', c: Choice) => () => {
    if (swiped.current) return;
    record(who, c);
  };

  const replay = () => setPhase('setup');
  const quit = () => g.quitWith(onQuit, index, phase === 'score');
  const shell = { title: t.name, onQuit: quit, soundOn: profile.sound, onToggleSound: g.toggleSound, toast: g.toast, tint: game.tint, deep: game.deep };

  if (phase === 'setup') {
    const extra = (
      <section className="jx-block" aria-labelledby="jx-chrono">
        <p className="jx-block-title" id="jx-chrono">
          {s.chrono}
        </p>
        <div className="jx-seg" role="radiogroup" aria-label={s.chrono}>
          <button type="button" role="radio" aria-checked={chrono} className={`jx-seg-btn${chrono ? ' jx-seg-on' : ''}`} onClick={() => setChrono(true)}>
            {s.chronoOn}
            <small>{s.chronoOnHint}</small>
          </button>
          <button type="button" role="radio" aria-checked={!chrono} className={`jx-seg-btn${!chrono ? ' jx-seg-on' : ''}`} onClick={() => setChrono(false)}>
            {s.chronoOff}
            <small>{s.chronoOffHint}</small>
          </button>
        </div>
      </section>
    );
    return (
      <GameShell {...shell} quitDirect>
        <GameSetup game={game} profile={profile} updateProfile={updateProfile} counts={[20, 40, 60]} defaultCount={40} extra={extra} onStart={start} />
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
    const rows = deck.map((it, i) => {
      const c = localize(it, locale);
      const a = ansA[i] ?? 'none';
      const b = ansB[i] ?? 'none';
      return { it, c, a, b, same: a !== 'none' && a === b };
    });
    const same = rows.filter((r) => r.same).length;
    const percent = pct(same, total);
    const label = (r: (typeof rows)[number], c: Choice) => (c === 'left' ? r.c.left : c === 'right' ? r.c.right : s.none);
    const diffs = rows.filter((r) => !r.same);
    const surprising = [...diffs.filter((r) => r.it.level === 'profond'), ...diffs.filter((r) => r.it.level !== 'profond')].slice(0, 5);
    const funnyAgreements = rows
      .filter((r) => r.same && r.it.level === 'leger')
      .slice(0, 3)
      .map((r) => label(r, r.a));
    const shown = onlyDiff ? diffs : rows;
    return (
      <GameShell {...shell} quitDirect>
        <ScoreScreen
          slug={game.slug}
          kicker={s.kicker}
          big={`${percent} %`}
          headline={s.headline(same, total)}
          comment={pickComment(percent, locale)}
          onReplay={replay}
          share={{ game: t.name, headline: `${percent} %`, sub: s.shareSub(percent), names: `${nameA} & ${nameB}`, lines: funnyAgreements, tint: game.tint, deep: game.deep, locale }}
        >
          {surprising.length ? (
            <div className="jx-list">
              <h3>{s.surprising}</h3>
              <ul>
                {surprising.map((r) => (
                  <li key={r.it.id}>
                    {r.c.left} / {r.c.right}
                    <small>
                      {nameA} : {label(r, r.a)} · {nameB} : {label(r, r.b)}
                    </small>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="jx-list">
            <h3 style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              {s.all}
              <button type="button" className="jx-btn-link" style={{ padding: 0 }} onClick={() => setOnlyDiff((v) => !v)}>
                {onlyDiff ? s.showAll : s.onlyDiff}
              </button>
            </h3>
            {shown.length === 0 ? <p className="jx-note">{s.noDiff}</p> : null}
            <div className="jx-rows">
              {shown.map((r) => (
                <div key={r.it.id} className={`jx-row ${r.same ? 'jx-row-good' : 'jx-row-bad'}`}>
                  <div className="pair">
                    <b>{r.c.left}</b>
                    <i>/</i>
                    <b>{r.c.right}</b>
                  </div>
                  <div className="who">
                    <span>
                      <b>{nameA}</b> · {label(r, r.a)}
                    </span>
                    <span>
                      <b>{nameB}</b> · {label(r, r.b)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScoreScreen>
      </GameShell>
    );
  }

  // phase 'a' ou 'b' : rafale
  const who = phase;
  const name = who === 'a' ? nameA : nameB;
  const item = deck[index];
  if (!item) return null;
  const c = localize(item, locale);
  const style = { '--jx-tint': game.tint, '--jx-deep': game.deep } as React.CSSProperties;
  return (
    <GameShell {...shell} index={index + 1} total={total}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <Turn label={s.turn} name={name} />
        {chrono ? <Timer seconds={3} running={flash === null} resetKey={`${who}-${index}`} size="sm" onDone={() => record(who, 'none')} /> : null}
      </div>
      <div className="jx-swipe-stage" style={style} onPointerDown={onPointerDown} onPointerUp={onPointerUp(who)} onPointerCancel={() => (startX.current = null)}>
        <div className="jx-halves" key={`${who}-${index}`}>
          <button type="button" className={`jx-half jx-half-left${flash === 'left' ? ' jx-half-on' : ''}`} onClick={onTap(who, 'left')}>
            {c.left}
          </button>
          <button type="button" className={`jx-half jx-half-right${flash === 'right' ? ' jx-half-on' : ''}`} onClick={onTap(who, 'right')}>
            {c.right}
          </button>
        </div>
      </div>
      <p className="jx-hint">{s.hint}</p>
    </GameShell>
  );
}
