import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { LandingHeader } from './LandingHeader';
import { LandingEffects } from './LandingEffects';
import { dimensionPages, getDimensionPage } from '../../content/dimensions';
import { blogPosts } from '../../content/blog';
import { getDimensionMeta } from '../../app/[locale]/programme/data/dimensions';
import './landing.tsx';

/**
 * Landing MyLoveLab, migrée depuis public/landing.html (septembre 2026).
 * Server component : tout le texte est rendu côté serveur. Contenu, sections
 * et rendu visuel identiques à l'ancien fichier statique.
 */

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
);

const Plus = () => (
  <span className="chev"><svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg></span>
);

const Check = () => (
  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-white text-[11px]"><svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="m5 12 5 5L20 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg></span>
);

const Dot = () => (
  <span className="w-5 h-5 rounded-full bg-warm-darker flex items-center justify-center text-ink-soft text-[11px]">·</span>
);

const MARQUEE = [
  '7 dimensions analysées',
  'Ton portrait parmi 24',
  "Ton style d'attachement",
  'Score sur 100',
  "Plan d'action personnalisé",
  '15 min',
  'Sans inscription',
  'Fondé sur la recherche clinique',
];

function MarqueeSet({ hidden }: { hidden?: boolean }) {
  const aria = hidden ? { 'aria-hidden': true as const } : {};
  return (
    <>
      {MARQUEE.map((label) => (
        <Fragment key={label}>
          <span {...aria}>
            {label === '15 min' ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>{' '}15 min
              </>
            ) : (
              label
            )}
          </span>
          <span className="sep" {...aria}>·</span>
        </Fragment>
      ))}
    </>
  );
}

export const FAQ = [
  {
    q: "Le test sert vraiment à quelque chose, ou c'est juste un quiz de plus ?",
    a: "Oui, il sert. Tu reçois un rapport complet et personnalisé sur les 7 dimensions de ta relation, avec ton portrait relationnel parmi 24 et ton style d'attachement. Il est fondé sur la recherche en psychologie du couple, pas sur des questions au hasard. Et tes résultats restent sur ton appareil tant que tu ne les effaces pas.",
  },
  {
    q: "C'est quoi exactement le programme, après le test ?",
    a: "Un programme guidé avec une session courte chaque jour, environ 8 minutes, choisie pour ton profil et tes scores. Des fiches et des exercices concrets, des actions à tester à deux, des quiz qui débloquent la suite, et des niveaux à faire monter dimension par dimension. Pas de durée imposée, tu avances à ton rythme.",
  },
  {
    q: 'Combien de temps prend le test ?',
    a: "Environ 15 minutes. Les questions s'adaptent à tes réponses en temps réel, et tu peux faire une pause à tout moment et reprendre où tu en étais.",
  },
  {
    q: 'Est-ce que ça marche pour tous les couples ?',
    a: "Oui. MyLoveLab est pensé pour tous les couples, quelles que soient l'orientation et l'identité de genre. Le test et le programme s'adaptent à ta relation, pas à un modèle unique.",
  },
  {
    q: 'Mes réponses sont-elles vraiment privées ?',
    a: "Oui. Le test est anonyme et ne demande aucune inscription. Tes réponses et tes résultats restent dans ton navigateur : rien n'est envoyé sur nos serveurs, rien n'est revendu, et tu peux tout effacer à tout moment.",
  },
  {
    q: 'Combien ça coûte ?',
    a: "Rien pour l'instant : le test et le programme sont gratuits pendant la bêta, sans carte bancaire et sans compte. Si une offre payante arrive un jour, elle sera annoncée clairement, avec ses conditions.",
  },
  {
    q: 'Et si je mets le programme en pause ?',
    a: 'Aucun souci. Tu reprends quand tu veux : ta progression et ton rapport restent sur ton appareil, tant que tu ne les effaces pas.',
  },
  {
    q: 'Et si le test me montre quelque chose de difficile sur mon couple ?',
    a: "C'est justement là que c'est utile. Le but n'est pas de juger ta relation, mais de te donner des angles clairs et des actions concrètes pour avancer. Tu décides ce que tu en fais, à ton rythme. Le test ne remplace pas une thérapie de couple.",
  },
];

/** Une ligne d'accroche par dimension pour la section « Comprendre son couple ». */
const DIM_TAGLINES: Record<string, string> = {
  'communication': 'Dire, écouter, se sentir compris',
  'conflits': 'Se disputer sans se blesser',
  'attachement': 'Sécure, anxieux, évitant : et toi ?',
  'langages-de-l-amour': "Ce qui te fait te sentir aimé·e",
  'intimite': 'Le désir, la tendresse, le corps',
  'confiance': "Pouvoir compter l'un sur l'autre",
  'projet-commun': 'Où vous allez, ensemble',
};

const LATEST_POSTS = [...blogPosts].sort((a, b) => (a.published < b.published ? 1 : -1)).slice(0, 3);

const RADAR_LABELS: { name: string; score: string; x: number; y: number; anchor: 'start' | 'middle' | 'end' }[] = [
  // Mêmes noms courts que sur la page de résultats (dimensionLabels du test).
  { name: 'Communication', score: '68', x: 200, y: 64, anchor: 'middle' },
  { name: 'Langages', score: '82', x: 305, y: 113, anchor: 'start' },
  { name: 'Conflits', score: '54', x: 332, y: 225, anchor: 'start' },
  { name: 'Intimité', score: '88', x: 258, y: 328, anchor: 'middle' },
  { name: 'Attachement', score: '74', x: 142, y: 328, anchor: 'middle' },
  { name: 'Projet', score: '79', x: 68, y: 225, anchor: 'end' },
  { name: 'Confiance', score: '91', x: 95, y: 113, anchor: 'end' },
];

const RADAR_POINTS: [number, number][] = [
  [200, 125.2], [270.52, 143.76], [257.91, 213.22], [242.0, 287.21],
  [164.68, 273.33], [115.28, 219.34], [121.74, 137.59],
];

const RADAR_AXES: [number, number][] = [
  [200, 90], [286.0, 131.4], [307.24, 224.48], [247.73, 299.1],
  [152.27, 299.1], [92.76, 224.48], [114.0, 131.4],
];

export function Landing() {
  return (
    <div className="lp">
      <LandingHeader />
      <LandingEffects />

      <main>
        {/* HERO */}
        <section className="hero-bg relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-4 pb-8 lg:pt-8 lg:pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 text-center lg:text-left">
                <h1 className="hero-h1 font-serif text-[26px] sm:text-[60px] lg:text-[80px] leading-[1.15] sm:leading-[1.0] font-bold text-balance reveal" style={{ letterSpacing: '-0.02em', paddingTop: 8, overflowWrap: 'break-word', wordBreak: 'break-word', hyphens: 'auto' }}>
                  Tu veux savoir où en est <em className="text-brand">vraiment</em>{' '}ton couple&nbsp;?</h1>
                <p className="mt-7 text-lg sm:text-xl text-ink-soft max-w-xl lg:max-w-xl mx-auto lg:mx-0 leading-relaxed reveal" style={{ textAlign: 'justify', textAlignLast: 'left', textWrap: 'pretty' }}>Un test de couple en ligne, adaptatif, en 15 minutes. Tu reçois un rapport complet sur 7 dimensions, ton portrait relationnel parmi 24, et un programme concret pour améliorer ton couple au quotidien.</p>
                <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start reveal">
                  <Link href="/test" className="btn-primary">
                    Tester mon couple
                    <Arrow />
                  </Link>
                  <a href="#how" className="btn-ghost">Voir comment ça marche</a>
                </div>

                {/* Trust marquee under CTA */}
                <div className="mt-7 hero-marquee reveal">
                  <div className="hero-marquee-track">
                    <MarqueeSet />
                    {/* duplicate set for seamless loop */}
                    <MarqueeSet hidden />
                  </div>
                </div>
              </div>

              {/* Hero visual: score chart */}
              <div className="lg:col-span-5 reveal">
                <div className="hero-visual">
                  <div className="score-chart">
                    <div className="score-chart-header">
                      <div className="score-chart-title-row">
                        <span className="score-chart-title">MyLoveLab Score</span>
                        <span className="score-inline"><b>72</b><span className="score-inline-suffix">/100</span></span>
                      </div>
                      <span className="score-chart-pill">Excellent</span>
                    </div>

                    <p className="score-gain">Point fort : <b style={{ color: 'rgb(230, 62, 92)' }}>Confiance, 91</b>. À renforcer : <b style={{ color: 'rgb(230, 62, 92)' }}>Conflits, 54</b>.</p>

                    {/* Radar / spider chart */}
                    <div className="radar-chart">
                      <svg viewBox="0 40 400 320" aria-hidden="true">
                        <defs>
                          <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#F08399" stopOpacity="0.55"/>
                            <stop offset="100%" stopColor="#E63E5C" stopOpacity="0.32"/>
                          </radialGradient>
                        </defs>
                        <g fill="none" stroke="rgba(42,42,42,0.08)" strokeWidth="1">
                          <circle cx="200" cy="200" r="27.5"/>
                          <circle cx="200" cy="200" r="55"/>
                          <circle cx="200" cy="200" r="82.5"/>
                          <circle cx="200" cy="200" r="110" stroke="rgba(42,42,42,0.14)"/>
                        </g>
                        <g stroke="rgba(42,42,42,0.08)" strokeWidth="1">
                          {RADAR_AXES.map(([x2, y2]) => (
                            <line key={`${x2}-${y2}`} x1="200" y1="200" x2={x2} y2={y2}/>
                          ))}
                        </g>
                        <polygon
                          points={RADAR_POINTS.map((p) => p.join(',')).join(' ')}
                          fill="url(#radarFill)"
                          stroke="#E63E5C" strokeWidth="2.5" strokeLinejoin="round"
                        />
                        <g>
                          {RADAR_POINTS.map(([cx, cy]) => (
                            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="#fff" stroke="#E63E5C" strokeWidth="2.5"/>
                          ))}
                        </g>
                        <g fontFamily="Roboto, sans-serif" fontWeight="600" fontSize="12" letterSpacing="-0.005em">
                          {RADAR_LABELS.map((l) => (
                            <g key={l.name}>
                              <text x={l.x} y={l.y} textAnchor={l.anchor} fill="#E63E5C">{l.name}</text>
                              <text x={l.x} y={l.y + 15} textAnchor={l.anchor} fill="#E63E5C" fontWeight="700" fontSize="11">{l.score}</text>
                            </g>
                          ))}
                        </g>
                      </svg>
                    </div>
                    <p className="radar-caption">Score moyen sur 100, calculé à partir de tes 7 dimensions.</p>

                    {/* Top 3 portraits dominants */}
                    <div className="top-profiles">
                      <div className="top-profiles-label">Tes 3 portraits dominants</div>
                      <div className="top-profiles-list">
                        <div className="tp-item">
                          <span className="tp-rank">1</span>
                          <span className="tp-name">Le Bâtisseur Sécure</span>
                          <span className="tp-pct">38&nbsp;%</span>
                        </div>
                        <div className="tp-item">
                          <span className="tp-rank">2</span>
                          <span className="tp-name">Le Protecteur Sécure</span>
                          <span className="tp-pct">28&nbsp;%</span>
                        </div>
                        <div className="tp-item">
                          <span className="tp-rank">3</span>
                          <span className="tp-name">L'Indépendant Sécure</span>
                          <span className="tp-pct">19&nbsp;%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stat strip */}
            <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-6 text-center reveal">
              <div><div className="stat-num count-up" data-target="50">50</div><p className="mt-1 text-sm text-ink-soft">ans de recherche en psychologie du couple</p></div>
              <div><div className="stat-num count-up" data-target="11196">11 196</div><p className="mt-1 text-sm text-ink-soft">couples suivis dans les études sources</p></div>
              <div><div className="stat-num">7</div><p className="mt-1 text-sm text-ink-soft">dimensions analysées en profondeur</p></div>
              <div><div className="stat-num">24</div><p className="mt-1 text-sm text-ink-soft">portraits relationnels possibles</p></div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="py-12 lg:py-16 bg-warm">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="kicker reveal">Comment ça marche</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-balance reveal" style={{ letterSpacing: '-0.03em' }}>
                Trois étapes pour transformer ta relation.
              </h2>
              <p className="mt-5 text-lg text-ink-soft leading-relaxed text-pretty reveal">Le test n'est qu'un début. Derrière, un vrai programme guidé : des actions du jour à tester à deux, des niveaux à faire monter, des mémos à collectionner, sur 7 dimensions et 70 niveaux.</p>
            </div>

            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 reveal">
              <article className="step-card relative overflow-hidden">
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span className="step-num">01</span>
                    <span className="badge bg-brand/10 text-brand">15 MIN</span>
                  </div>
                  <div className="mt-6 w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M9 11h6M9 7h6M9 15h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><rect x="4" y="3" width="16" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.8"/></svg>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>Tu fais le test</h3>
                  <p className="mt-3 text-ink-soft leading-relaxed">Un test adaptatif dont les questions <strong className="text-ink">s'ajustent en temps réel</strong> à tes réponses. Fondé sur la recherche clinique. Pause possible à tout moment.</p>
                </div>
              </article>

              <article className="step-card relative overflow-hidden">
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span className="step-num">02</span>
                    <span className="badge bg-brand/10 text-brand">Reçu immédiatement</span>
                  </div>
                  <div className="mt-6 w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Z" stroke="currentColor" strokeWidth="1.8"/><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>Tu reçois ton rapport</h3>
                  <p className="mt-3 text-ink-soft leading-relaxed">Un score global sur 100, tes 7 dimensions analysées, ton portrait relationnel parmi 24, ton style d'attachement et tes <strong className="text-ink">angles morts</strong>.</p>
                </div>
              </article>

              <article className="step-card relative overflow-hidden">
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span className="step-num">03</span>
                    <span className="badge bg-brand/10 text-brand">Au quotidien</span>
                  </div>
                  <div className="mt-6 w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M4 12h4l3-7 4 14 3-7h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>Tu progresses</h3>
                  <p className="mt-3 text-ink-soft leading-relaxed">Des sessions courtes chaque jour : une fiche claire, des exercices, une action à tester dans ta journée, et des quiz qui débloquent la suite. Tu progresses dimension par dimension : <strong className="text-ink">comprendre, pratiquer, co-créer</strong>.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* BEFORE / AFTER */}
        <section id="parcours" className="py-12 lg:py-16 bg-warm-dark/40">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="kicker reveal">Avant / Après</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-balance reveal" style={{ letterSpacing: '-0.03em' }}>Ce que vise le programme guidé.</h2>
              <p className="mt-5 text-lg text-ink-soft leading-relaxed reveal">L'objectif d'un accompagnement guidé sur MyLoveLab, faire avancer ta relation étape par étape.</p>
            </div>
            <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 reveal">
              <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="badge bg-warm-darker text-ink-soft">Au démarrage</span>
                </div>
                <p className="mt-2 text-ink-soft text-sm">Ce que vivent beaucoup de couples au moment du test.</p>
                <ul className="mt-6 space-y-3 text-sm">
                  <li className="flex items-center gap-3"><Dot /> Communication tendue, malentendus fréquents</li>
                  <li className="flex items-center gap-3"><Dot /> Sentiment de routine, peu d'élans</li>
                  <li className="flex items-center gap-3"><Dot /> Conflits qui durent et ne se règlent pas</li>
                  <li className="flex items-center gap-3"><Dot /> Difficulté à se sentir vraiment écouté ou écoutée</li>
                </ul>
              </div>
              <div className="rounded-3xl p-8 text-white shadow-xl" style={{ background: '#E63E5C' }}>
                <div className="flex items-center justify-between">
                  <span className="badge bg-white/20 text-white">L'objectif du programme</span>
                </div>
                <p className="mt-2 text-white/80 text-sm">Ce vers quoi MyLoveLab t'aide à avancer.</p>
                <ul className="mt-6 space-y-3 text-sm">
                  <li className="flex items-center gap-3"><Check /> Des conversations qui désamorcent les tensions</li>
                  <li className="flex items-center gap-3"><Check /> Des rituels qui réveillent l'intimité</li>
                  <li className="flex items-center gap-3"><Check /> Des conflits qui se règlent sans traîner</li>
                  <li className="flex items-center gap-3"><Check /> Le sentiment d'être vu, entendu, compris</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* SCIENCE */}
        <section id="science" className="py-12 lg:py-16 bg-warm">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="kicker reveal">La science derrière le test</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-balance reveal" style={{ letterSpacing: '-0.03em' }}>
                Sur quoi on s'appuie.
              </h2>
              <p className="mt-5 text-lg text-ink-soft leading-relaxed text-pretty reveal">Notre test combine les grands piliers de la psychologie du couple, nourris par des décennies de recherche clinique et longitudinale.</p>
            </div>

            <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 reveal">
              <article className="bg-white rounded-3xl p-7 border border-black/5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7.5-4.6-7.5-10.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 7.5 4.5C19.5 16.4 12 21 12 21Z" stroke="currentColor" strokeWidth="1.6"/></svg>
                  </div>
                  <span className="badge bg-brand/10 text-brand">Pilier 1</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>Pilier 1, communication et conflits, méthode Gottman</h3>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed" style={{ textAlign: 'justify', textAlignLast: 'left', textWrap: 'pretty' }}>Plus de 50 ans d'observation de couples au Gottman Institute : les quatre cavaliers, les tentatives de réparation, les schémas qui prédisent la stabilité d'un couple. Complété par l'étude de Joel et al. (PNAS, 2020) sur 11&nbsp;196 couples.</p>
              </article>

              <article className="bg-white rounded-3xl p-7 border border-black/5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/><path d="M8 12h8M12 8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  </div>
                  <span className="badge bg-brand/10 text-brand">Pilier 2</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>Pilier 2, attachement et sécurité</h3>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed" style={{ textAlign: 'justify', textAlignLast: 'left', textWrap: 'pretty' }}>Bowlby, Ainsworth, Hazan et Shaver. L'échelle ECR-R pour mesurer ton style d'attachement : sécure, anxieux, évitant ou désorganisé. Et l'approche EFT de Sue Johnson pour réparer le lien.</p>
              </article>

              <article className="bg-white rounded-3xl p-7 border border-black/5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 12h6m6 0h6M12 3v6m0 6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  </div>
                  <span className="badge bg-brand/10 text-brand">Pilier 3</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>Pilier 3, langages d'amour, intimité et lien au quotidien</h3>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed" style={{ textAlign: 'justify', textAlignLast: 'left', textWrap: 'pretty' }}>Les 5 langages de l'amour de Chapman, la théorie triangulaire de Sternberg, Esther Perel sur le désir, et le coping dyadique de Bodenmann pour le soutien mutuel.</p>
              </article>
            </div>

            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 reveal">
              <Link href="/recherche" className="btn-primary">
                En savoir plus sur les auteurs et les études
                <Arrow />
              </Link>
              <Link href="/methode" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
                Lire notre méthodologie complète
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </Link>
            </div>
          </div>
        </section>

        {/* COMPRENDRE SON COUPLE : 7 dimensions + derniers articles */}
        <section id="comprendre" className="py-12 lg:py-16 bg-warm-dark/40">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="kicker reveal">Comprendre son couple</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-balance reveal" style={{ letterSpacing: '-0.03em' }}>
                Sept dimensions, et de quoi les comprendre.
              </h2>
              <p className="mt-5 text-lg text-ink-soft leading-relaxed text-pretty reveal">Chaque dimension du test a sa page : les signes que ça coince, ce que dit la recherche, comment on la travaille. Sur le blog, un sujet à la fois, avec un exercice à faire ce soir. Et pour la voiture ou la vaisselle, <Link href="/podcasts" className="text-brand font-medium hover:underline">nos podcasts sur le couple</Link>, classés par dimension.</p>
            </div>

            <ul className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 reveal" aria-label="Les 7 dimensions du couple">
              {dimensionPages.map((d) => {
                const m = getDimensionMeta(d.key);
                const vars = { background: m?.tint ?? '#fff', '--chip-deep': m?.deep ?? '#2A2A2A' } as React.CSSProperties;
                return (
                  <li key={d.slug}>
                    <Link href={`/dimensions/${d.slug}`} className="dim-chip" style={vars}>
                      <span className="dim-chip-name">{d.name}</span>
                      <span className="dim-chip-line">{DIM_TAGLINES[d.slug]}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href="/dimensions" className="dim-chip dim-chip-all">
                  Voir les 7 dimensions
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                </Link>
              </li>
            </ul>

            <div className="mt-14 flex items-end justify-between gap-4 reveal">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>Les derniers articles du blog</h3>
              <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline whitespace-nowrap">
                Tous les articles
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 reveal">
              {LATEST_POSTS.map((p) => {
                const dim = getDimensionPage(p.dimension);
                const m = dim ? getDimensionMeta(dim.key) : undefined;
                const vars = { '--chip-deep': m?.deep ?? '#E63E5C' } as React.CSSProperties;
                return (
                  <li key={p.slug}>
                    <Link href={`/blog/${p.slug}`} className="post-card" style={vars}>
                      <span className="post-card-dim">{dim ? dim.name : 'Le blog'}</span>
                      <span className="post-card-title">{p.h1}</span>
                      <span className="post-card-meta">{p.readingMinutes} min de lecture</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-12 lg:py-16 bg-white">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <div className="text-center reveal">
              <span className="kicker">FAQ</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-bold text-balance" style={{ letterSpacing: '-0.025em' }}>
                Les questions qu'on nous pose
              </h2>
            </div>

            <div className="mt-12 reveal">
              {FAQ.map((item, i) => (
                <details key={item.q} className="faq" open={i === 0}>
                  <summary>{item.q}<Plus /></summary>
                  <div className="answer">{item.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section id="cta" className="py-12 lg:py-16 relative overflow-hidden" style={{ background: '#E63E5C' }}>
          <div className="relative max-w-4xl mx-auto px-5 sm:px-8 text-center text-white">
            <h2 className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[1.02] font-medium text-balance">
              Prêt·e à voir la vérité ?
            </h2>
            <p className="mt-6 text-lg sm:text-xl text-white/90 leading-relaxed">15 minutes. Un rapport complet et personnalisé sur sept dimensions de ta relation, ton portrait relationnel parmi 24. Et derrière, un programme pour la transformer au quotidien.</p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/test" className="btn-light">
                Tester mon couple
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </Link>
            </div>
            <p className="mt-6 text-sm text-white/80">Anonyme · Sans inscription</p>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-16 bg-warm border-t border-black/5">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-2">
              <Link href="/" className="brand-mark">
                <Image src="/logo.png" alt="MyLoveLab" width={40} height={40} className="brand-logo" />
                <span className="brand-word">my<span className="accent">lovelab</span></span>
              </Link>
              <p className="mt-4 text-ink-soft leading-relaxed max-w-sm">Comprendre son couple, un test à la fois. Inspiré de 50 ans de recherche en psychologie du couple.</p>
              <div className="mt-5 flex items-center gap-3">
                <a href="https://instagram.com/mylovelab.co" target="_blank" rel="noopener noreferrer" aria-label="Instagram MyLoveLab" className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-black/10 text-ink hover:border-brand hover:text-brand transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-ink-soft font-semibold">Produit</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><a href="#how" className="hover:text-brand">Comment ça marche</a></li>
                <li><a href="#parcours" className="hover:text-brand">Avant / après</a></li>
                <li><a href="#science" className="hover:text-brand">La science</a></li>
                <li><Link href="/test" className="hover:text-brand">Le test de couple en ligne</Link></li>
                <li><Link href="/programme" className="hover:text-brand">Le programme</Link></li>
                <li><Link href="/therapie-de-couple-en-ligne" className="hover:text-brand">Thérapie de couple en ligne</Link></li>
                <li><Link href="/dimensions" className="hover:text-brand">Les 7 dimensions</Link></li>
                <li><Link href="/blog" className="hover:text-brand">Le blog</Link></li>
                <li><Link href="/podcasts" className="hover:text-brand">Les podcasts</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-ink-soft font-semibold">À propos</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link href="/a-propos" className="hover:text-brand">À propos</Link></li>
                <li><Link href="/methode" className="hover:text-brand">La méthode</Link></li>
                <li><Link href="/recherche" className="hover:text-brand">La recherche</Link></li>
                <li><Link href="/relation-toxique" className="hover:text-brand">Relation toxique</Link></li>
                <li><Link href="/mentions-legales" className="hover:text-brand">Mentions légales</Link></li>
                <li><Link href="/cgu" className="hover:text-brand">CGU</Link></li>
                <li><Link href="/politique-confidentialite" className="hover:text-brand">Confidentialité</Link></li>
                <li><Link href="/contact" className="hover:text-brand">Contact</Link></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-12 pt-6 border-t border-black/5 text-sm text-ink-soft flex flex-col sm:flex-row gap-3 justify-between">
            <p>© 2026 MyLoveLab.</p>
            <p>Le test ne remplace pas une thérapie de couple.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
