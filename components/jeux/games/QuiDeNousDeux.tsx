'use client';
import { useState } from 'react';
import { pick } from '../../../lib/i18n';
import { asBank, localize } from '../../../lib/jeux/content';
import { buildDeck, markSeen } from '../../../lib/jeux/deck';
import { pickTitle } from '../../../lib/jeux/comments';
import { gameTexts } from '../../../lib/jeux/registry';
import { sound, vibrate } from '../../../lib/jeux/sound';
import { trackJeu } from '../../../lib/jeux/track';
import type { GameItem, GameSettings, QuiDeNousDeuxPayload } from '../../../lib/jeux/types';
import { GameShell } from '../GameShell';
import { GameSetup } from '../GameSetup';
import { QuestionCard } from '../QuestionCard';
import { ScoreScreen } from '../ScoreScreen';
import { Timer } from '../Timer';
import { pct } from '../ui';
import { useGame } from '../useGame';
import type { GameProps } from './types';
import bankJson from '../../../content/jeux/qui-de-nous-deux.json';

const STR = {
  fr: {
    prefix: 'Qui de nous deux…',
    look: 'Regardez-vous. À zéro, pointez du doigt.',
    point: 'Pointez !',
    verdict: 'Alors, qui a été désigné ?',
    both: 'On s’est pointés tous les deux',
    eachOther: 'On s’est désignés l’un l’autre',
    ourselves: 'On s’est désignés nous-mêmes',
    pauseTitle: 'Petite pause',
    pauseSub: 'Une question tirée d’un désaccord récent.',
    pauseNext: 'On continue',
    reshuffled: 'Vous avez tout vu, on remélange !',
    kicker: 'Verdict',
    headline: (a: string, na: number, b: string, nb: number, d: number) => `${a} ${na} · ${b} ${nb} · désaccords ${d}`,
    agree: (p: number) => `D’accord à ${p} %`,
    portrait: (n: string) => `Portrait express de ${n}`,
    none: 'Rien de désigné cette fois.',
    titles: [
      'Le couple qui s’assume',
      'Vous vous connaissez par cœur',
      'Vous ne vivez pas dans la même réalité',
      'Deux têtes, un seul avis',
      'Les complices',
      'Chacun sa version',
      'Le duo lucide',
      'Les honnêtes',
      'Jamais d’accord, toujours ensemble',
      'Le miroir',
      'Les grands modestes',
      'Les deux coupables',
      'Un partout, balle au centre',
      'L’équipe qui se charrie',
      'Le couple détective',
      'Vous vous êtes bien trouvés',
      'Une seule réalité, enfin presque',
      'Les francs du collier',
      'Le tandem',
      'Les mauvais perdants',
      'Les observateurs',
      'Le couple sans filtre',
      'Les deux inséparables',
      'Le duo qui se vanne',
      'L’accord parfait',
      'Les presque jumeaux',
      'Les diplomates',
      'Le ping-pong',
      'Les lucides',
      'Le couple en pleine forme',
    ],
  },
  en: {
    prefix: 'Which of us…',
    look: 'Look at each other. At zero, point.',
    point: 'Point!',
    verdict: 'So, who got pointed at?',
    both: 'We both pointed',
    eachOther: 'We pointed at each other',
    ourselves: 'We pointed at ourselves',
    pauseTitle: 'Quick break',
    pauseSub: 'A question drawn from a recent disagreement.',
    pauseNext: 'Carry on',
    reshuffled: 'You’ve seen them all, reshuffling!',
    kicker: 'Verdict',
    headline: (a: string, na: number, b: string, nb: number, d: number) => `${a} ${na} · ${b} ${nb} · disagreements ${d}`,
    agree: (p: number) => `Agreed ${p}% of the time`,
    portrait: (n: string) => `${n}’s express portrait`,
    none: 'Nobody got pointed at this time.',
    titles: [
      'The couple that owns it',
      'You know each other by heart',
      'You don’t live in the same reality',
      'Two heads, one opinion',
      'The accomplices',
      'Each their own version',
      'The clear-eyed duo',
      'The honest ones',
      'Never agreeing, always together',
      'The mirror',
      'The great modest ones',
      'Both guilty',
      'One all, ball in the middle',
      'The team that teases',
      'The detective couple',
      'You found each other all right',
      'One reality, well, almost',
      'The straight talkers',
      'The tandem',
      'The sore losers',
      'The observers',
      'The couple with no filter',
      'The inseparables',
      'The duo that roasts',
      'Perfect agreement',
      'The almost twins',
      'The diplomats',
      'The ping-pong',
      'The lucid ones',
      'A couple in great shape',
    ],
  },
};

type Phase = 'setup' | 'count' | 'point' | 'pause' | 'score';
type Verdict = 'a' | 'b' | 'each' | 'self';
type Item = GameItem<QuiDeNousDeuxPayload>;

const BANK = asBank<QuiDeNousDeuxPayload>(bankJson);

export function QuiDeNousDeux({ game, onQuit }: GameProps) {
  const g = useGame(game.slug);
  const { locale, profile, updateProfile, nameA, nameB } = g;
  const s = pick(STR, locale);
  const t = gameTexts(game, locale);
  const [phase, setPhase] = useState<Phase>('setup');
  const [deck, setDeck] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [verdicts, setVerdicts] = useState<Verdict[]>([]);
  const [bothOpen, setBothOpen] = useState(false);
  const [pauseText, setPauseText] = useState<string | null>(null);
  const total = deck.length;

  const start = (settings: GameSettings) => {
    const d = buildDeck(game.slug, BANK, { level: settings.level, count: settings.count });
    if (d.reshuffled) g.showToast(s.reshuffled);
    setDeck(d.items);
    setIndex(0);
    setVerdicts([]);
    setBothOpen(false);
    markSeen(game.slug, d.items.map((it) => it.id));
    g.trackStart(settings.level, settings.count);
    trackJeu('jeu_card', { slug: game.slug, index: 0 });
    setPhase('count');
  };

  const record = (v: Verdict) => {
    sound('tap');
    const nextVerdicts = [...verdicts, v];
    setVerdicts(nextVerdicts);
    setBothOpen(false);
    const next = index + 1;
    if (next >= total) {
      const d = nextVerdicts.filter((x) => x === 'each' || x === 'self').length;
      trackJeu('jeu_end', { slug: game.slug, score: pct(total - d, total) });
      setPhase('score');
      return;
    }
    // Toutes les 5 cartes : une pause avec la relance d'un désaccord passé.
    if (next % 5 === 0) {
      const disagreed = deck.slice(0, next).filter((it, i) => (nextVerdicts[i] === 'each' || nextVerdicts[i] === 'self') && localize(it, locale).follow_up);
      if (disagreed.length) {
        const pickIt = disagreed[Math.floor(Math.random() * disagreed.length)];
        setPauseText(localize(pickIt, locale).follow_up ?? null);
        setIndex(next);
        setPhase('pause');
        return;
      }
    }
    setIndex(next);
    trackJeu('jeu_card', { slug: game.slug, index: next });
    setPhase('count');
  };

  const replay = () => setPhase('setup');
  const quit = () => g.quitWith(onQuit, index, phase === 'score');
  const shell = { title: t.name, onQuit: quit, soundOn: profile.sound, onToggleSound: g.toggleSound, toast: g.toast, tint: game.tint, deep: game.deep };

  if (phase === 'setup') {
    return (
      <GameShell {...shell} quitDirect>
        <GameSetup game={game} profile={profile} updateProfile={updateProfile} onStart={start} />
      </GameShell>
    );
  }

  if (phase === 'score') {
    const na = verdicts.filter((v) => v === 'a').length;
    const nb = verdicts.filter((v) => v === 'b').length;
    const nd = verdicts.filter((v) => v === 'each' || v === 'self').length;
    const percent = pct(total - nd, total);
    const title = pickTitle(s.titles, 'qdn');
    const top = (who: 'a' | 'b') =>
      deck
        .map((it, i) => ({ it, v: verdicts[i] }))
        .filter((x) => x.v === who)
        .slice(0, 3)
        .map((x) => localize(x.it, locale).text);
    const topA = top('a');
    const topB = top('b');
    return (
      <GameShell {...shell} quitDirect>
        <ScoreScreen
          slug={game.slug}
          kicker={s.kicker}
          big={`${percent} %`}
          headline={s.headline(nameA, na, nameB, nb, nd)}
          sub={s.agree(percent)}
          title={title}
          onReplay={replay}
          share={{ game: t.name, headline: title, sub: s.headline(nameA, na, nameB, nb, nd), names: `${nameA} & ${nameB}`, lines: [...topA.slice(0, 2).map((x) => `${nameA} : ${x}`), ...topB.slice(0, 2).map((x) => `${nameB} : ${x}`)], tint: game.tint, deep: game.deep, locale }}
        >
          <div className="jx-list">
            <h3>{s.portrait(nameA)}</h3>
            {topA.length ? (
              <ul>
                {topA.map((x) => (
                  <li key={x}>… {x}</li>
                ))}
              </ul>
            ) : (
              <p className="jx-note">{s.none}</p>
            )}
          </div>
          <div className="jx-list">
            <h3>{s.portrait(nameB)}</h3>
            {topB.length ? (
              <ul>
                {topB.map((x) => (
                  <li key={x}>… {x}</li>
                ))}
              </ul>
            ) : (
              <p className="jx-note">{s.none}</p>
            )}
          </div>
        </ScoreScreen>
      </GameShell>
    );
  }

  if (phase === 'pause') {
    return (
      <GameShell
        {...shell}
        index={index + 1}
        total={total}
        center
        footer={
          <button
            type="button"
            className="jx-btn jx-btn-primary"
            onClick={() => {
              trackJeu('jeu_card', { slug: game.slug, index });
              setPhase('count');
            }}
          >
            {s.pauseNext}
          </button>
        }
      >
        <QuestionCard prefix={s.pauseTitle} text={pauseText ?? ''} sub={s.pauseSub} animKey={`pause-${index}`} />
      </GameShell>
    );
  }

  const item = deck[index];
  if (!item) return null;
  const c = localize(item, locale);
  const na = verdicts.filter((v) => v === 'a').length;
  const nb = verdicts.filter((v) => v === 'b').length;

  if (phase === 'count') {
    return (
      <GameShell {...shell} index={index + 1} total={total} center>
        <QuestionCard prefix={s.prefix} text={`… ${c.text}`} size="lg" animKey={item.id} />
        <div style={{ height: 22 }} />
        <Timer
          seconds={3}
          running
          resetKey={item.id}
          onDone={() => {
            sound('reveal');
            vibrate(30);
            setPhase('point');
          }}
        />
        <p className="jx-hint">{s.look}</p>
      </GameShell>
    );
  }

  // phase 'point' : on enregistre le verdict
  return (
    <GameShell
      {...shell}
      index={index + 1}
      total={total}
      footer={
        <>
          <div className="jx-foot-row">
            <button type="button" className="jx-btn jx-btn-dark" onClick={() => record('a')}>
              {nameA}
            </button>
            <button type="button" className="jx-btn jx-btn-dark" onClick={() => record('b')}>
              {nameB}
            </button>
          </div>
          {!bothOpen ? (
            <button type="button" className="jx-btn jx-btn-ghost" onClick={() => setBothOpen(true)}>
              {s.both}
            </button>
          ) : (
            <div className="jx-foot-row">
              <button type="button" className="jx-btn jx-btn-ghost" onClick={() => record('each')}>
                {s.eachOther}
              </button>
              <button type="button" className="jx-btn jx-btn-ghost" onClick={() => record('self')}>
                {s.ourselves}
              </button>
            </div>
          )}
          <div className="jx-tally" aria-live="polite">
            <span>
              <b>{nameA}</b> {na}
            </span>
            <span>
              <b>{nameB}</b> {nb}
            </span>
          </div>
        </>
      }
    >
      <QuestionCard prefix={s.prefix} text={`… ${c.text}`} size="sm" animKey={`${item.id}-point`} />
      <div style={{ height: 18 }} />
      <div className="jx-point" role="status">
        👉 {s.point}
      </div>
      <p className="jx-hint">{s.verdict}</p>
    </GameShell>
  );
}
