import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { LandingHeader } from './LandingHeader';
import { LandingEffects } from './LandingEffects';
import { InstallLink } from '../pwa/InstallLink';
import { dimensionPages, getDimensionPage } from '../../content/dimensions';
import { blogPosts } from '../../content/blog';
import { getDimensionMeta } from '../../app/[locale]/programme/data/dimensions';
import { localePath, pick, type Locale } from '../../lib/i18n';
import './landing.css';

/**
 * Landing MyLoveLab, migrée depuis public/landing.html (septembre 2026).
 * Server component : tout le texte est rendu côté serveur. Contenu, sections
 * et rendu visuel identiques à l'ancien fichier statique. Bilingue fr / en :
 * textes dans STR, FAQ dans getFaq(locale).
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

/** Position de l'entrée « 15 min » dans le marquee (elle porte une icône d'horloge). */
const MARQUEE_CLOCK_INDEX = 5;

const STR = {
  fr: {
    marquee: [
      '7 dimensions analysées',
      'Ton portrait parmi 24',
      "Ton style d'attachement",
      'Score sur 100',
      "Plan d'action personnalisé",
      '15 min',
      'Sans inscription',
      'Fondé sur la recherche clinique',
    ],
    dimTaglines: {
      'communication': 'Dire, écouter, se sentir compris',
      'conflits': 'Se disputer sans se blesser',
      'attachement': 'Sécure, anxieux, évitant : et toi ?',
      'langages-de-l-amour': "Ce qui te fait te sentir aimé·e",
      'intimite': 'Le désir, la tendresse, le corps',
      'confiance': "Pouvoir compter l'un sur l'autre",
      'projet-commun': 'Où vous allez, ensemble',
    } as Record<string, string>,
    radar: {
      communication: 'Communication',
      langages: 'Langages',
      conflits: 'Conflits',
      intimite: 'Intimité',
      attachement: 'Attachement',
      projet: 'Projet',
      confiance: 'Confiance',
    },
    // HERO
    h1a: 'Tu veux savoir où en est ',
    h1b: 'vraiment',
    h1c: 'ton couple ?',
    heroP: 'Un test de couple en ligne, adaptatif, en 15 minutes. Tu reçois un rapport complet sur 7 dimensions, ton portrait relationnel parmi 24, et un programme concret pour améliorer ton couple au quotidien.',
    ctaTest: 'Tester mon couple',
    seeHow: 'Voir comment ça marche',
    scoreTitle: 'MyLoveLab Score',
    scorePill: 'Excellent',
    gainA: 'Point fort : ',
    gainB: 'Confiance, 91',
    gainC: '. À renforcer : ',
    gainD: 'Conflits, 54',
    gainE: '.',
    radarCaption: 'Score moyen sur 100, calculé à partir de tes 7 dimensions.',
    topLabel: 'Tes 3 portraits dominants',
    portrait1: 'Le Bâtisseur Sécure',
    portrait2: 'Le Protecteur Sécure',
    portrait3: "L'Indépendant Sécure",
    pct: ' %',
    stat1: 'ans de recherche en psychologie du couple',
    stat2Num: '11 196',
    stat2: 'couples suivis dans les études sources',
    stat3: 'dimensions analysées en profondeur',
    stat4: 'portraits relationnels possibles',
    // HOW IT WORKS
    howKicker: 'Comment ça marche',
    howH2: 'Trois étapes pour transformer ta relation.',
    howP: "Le test n'est qu'un début. Derrière, un vrai programme guidé : des actions du jour à tester à deux, des niveaux à faire monter, des mémos à collectionner, sur 7 dimensions et 70 niveaux.",
    step1Badge: '15 MIN',
    step1Title: 'Tu fais le test',
    step1a: "Un test adaptatif dont les questions ",
    step1b: "s'ajustent en temps réel",
    step1c: ' à tes réponses. Fondé sur la recherche clinique. Pause possible à tout moment.',
    step2Badge: 'Reçu immédiatement',
    step2Title: 'Tu reçois ton rapport',
    step2a: "Un score global sur 100, tes 7 dimensions analysées, ton portrait relationnel parmi 24, ton style d'attachement et tes ",
    step2b: 'angles morts',
    step2c: '.',
    step3Badge: 'Au quotidien',
    step3Title: 'Tu progresses',
    step3a: 'Des sessions courtes chaque jour : une fiche claire, des exercices, une action à tester dans ta journée, et des quiz qui débloquent la suite. Tu progresses dimension par dimension : ',
    step3b: 'comprendre, pratiquer, co-créer',
    step3c: '.',
    // BEFORE / AFTER
    baKicker: 'Avant / Après',
    baH2: 'Ce que vise le programme guidé.',
    baP: "L'objectif d'un accompagnement guidé sur MyLoveLab, faire avancer ta relation étape par étape.",
    beforeBadge: 'Au démarrage',
    beforeSub: 'Ce que vivent beaucoup de couples au moment du test.',
    before: [
      'Communication tendue, malentendus fréquents',
      "Sentiment de routine, peu d'élans",
      'Conflits qui durent et ne se règlent pas',
      'Difficulté à se sentir vraiment écouté ou écoutée',
    ],
    afterBadge: "L'objectif du programme",
    afterSub: "Ce vers quoi MyLoveLab t'aide à avancer.",
    after: [
      'Des conversations qui désamorcent les tensions',
      "Des rituels qui réveillent l'intimité",
      'Des conflits qui se règlent sans traîner',
      "Le sentiment d'être vu, entendu, compris",
    ],
    // SCIENCE
    sciKicker: 'La science derrière le test',
    sciH2: "Sur quoi on s'appuie.",
    sciP: 'Notre test combine les grands piliers de la psychologie du couple, nourris par des décennies de recherche clinique et longitudinale.',
    pillar1Badge: 'Pilier 1',
    pillar1Title: 'Pilier 1, communication et conflits, méthode Gottman',
    pillar1P: "Plus de 50 ans d'observation de couples au Gottman Institute : les quatre cavaliers, les tentatives de réparation, les schémas qui prédisent la stabilité d'un couple. Complété par l'étude de Joel et al. (PNAS, 2020) sur 11 196 couples.",
    pillar2Badge: 'Pilier 2',
    pillar2Title: 'Pilier 2, attachement et sécurité',
    pillar2P: "Bowlby, Ainsworth, Hazan et Shaver. L'échelle ECR-R pour mesurer ton style d'attachement : sécure, anxieux, évitant ou désorganisé. Et l'approche EFT de Sue Johnson pour réparer le lien.",
    pillar3Badge: 'Pilier 3',
    pillar3Title: "Pilier 3, langages d'amour, intimité et lien au quotidien",
    pillar3P: "Les 5 langages de l'amour de Chapman, la théorie triangulaire de Sternberg, Esther Perel sur le désir, et le coping dyadique de Bodenmann pour le soutien mutuel.",
    sciBtn: 'En savoir plus sur les auteurs et les études',
    sciLink: 'Lire notre méthodologie complète',
    // COMPRENDRE
    compKicker: 'Comprendre son couple',
    compH2: 'Sept dimensions, et de quoi les comprendre.',
    compPa: "Chaque dimension du test a sa page : les signes que ça coince, ce que dit la recherche, comment on la travaille. Sur le blog, un sujet à la fois, avec un exercice à faire ce soir. Et pour la voiture ou la vaisselle, ",
    compPlink: 'nos podcasts sur le couple',
    compPb: ', classés par dimension.',
    dimsAria: 'Les 7 dimensions du couple',
    seeDims: 'Voir les 7 dimensions',
    latestH3: 'Les derniers articles du blog',
    allPosts: 'Tous les articles',
    blogFallback: 'Le blog',
    readMin: ' min de lecture',
    // FAQ
    faqKicker: 'FAQ',
    faqH2: "Les questions qu'on nous pose",
    // FINAL CTA
    ctaH2: 'Prêt·e à y voir plus clair ?',
    ctaP: '15 minutes. Un rapport complet et personnalisé sur sept dimensions de ta relation, ton portrait relationnel parmi 24. Et derrière, un programme pour la transformer au quotidien.',
    ctaNote: 'Anonyme · Sans inscription',
    // FOOTER
    footTagline: 'Comprendre son couple, un test à la fois. Inspiré de 50 ans de recherche en psychologie du couple.',
    instagram: 'Instagram MyLoveLab',
    footProduct: 'Produit',
    navHow: 'Comment ça marche',
    navBeforeAfter: 'Avant / après',
    navScience: 'La science',
    navTest: 'Le test de couple en ligne',
    navProgram: 'Le programme',
    navTherapy: 'Thérapie de couple en ligne',
    navDims: 'Les 7 dimensions',
    navBlog: 'Le blog',
    navPodcasts: 'Les podcasts',
    footAbout: 'À propos',
    navMethod: 'La méthode',
    navResearch: 'La recherche',
    navToxic: 'Relation toxique',
    navLegal: 'Mentions légales',
    navCgu: 'CGU',
    navPrivacy: 'Confidentialité',
    navContact: 'Contact',
    disclaimer: 'Le test ne remplace pas une thérapie de couple.',
  },
  en: {
    marquee: [
      '7 dimensions analyzed',
      'Your profile among 24',
      'Your attachment style',
      'Score out of 100',
      'Personalized action plan',
      '15 min',
      'No sign-up',
      'Grounded in clinical research',
    ],
    dimTaglines: {
      'communication': 'Saying it, listening, feeling understood',
      'conflits': 'Arguing without hurting each other',
      'attachement': 'Secure, anxious, avoidant: which are you?',
      'langages-de-l-amour': 'What makes you feel loved',
      'intimite': 'Desire, tenderness, the body',
      'confiance': 'Being able to count on each other',
      'projet-commun': 'Where you’re headed, together',
    } as Record<string, string>,
    radar: {
      communication: 'Communication',
      langages: 'Love languages',
      conflits: 'Conflict',
      intimite: 'Intimacy',
      attachement: 'Attachment',
      projet: 'Project',
      confiance: 'Trust',
    },
    // HERO
    h1a: 'Want to know where your relationship ',
    h1b: 'really',
    h1c: 'stands?',
    heroP: 'An adaptive online couple test, in 15 minutes. You get a full report on 7 dimensions, your relationship profile among 24, and a practical program to improve your relationship day to day.',
    ctaTest: 'Test my relationship',
    seeHow: 'See how it works',
    scoreTitle: 'MyLoveLab Score',
    scorePill: 'Excellent',
    gainA: 'Strength: ',
    gainB: 'Trust, 91',
    gainC: '. To strengthen: ',
    gainD: 'Conflict, 54',
    gainE: '.',
    radarCaption: 'Average score out of 100, calculated from your 7 dimensions.',
    topLabel: 'Your 3 dominant profiles',
    portrait1: 'The Secure Builder',
    portrait2: 'The Secure Protector',
    portrait3: 'The Secure Independent',
    pct: '%',
    stat1: 'years of couple psychology research',
    stat2Num: '11,196',
    stat2: 'couples followed in the source studies',
    stat3: 'dimensions analyzed in depth',
    stat4: 'possible relationship profiles',
    // HOW IT WORKS
    howKicker: 'How it works',
    howH2: 'Three steps to transform your relationship.',
    howP: 'The test is only the beginning. Behind it is a real guided program: daily actions to try together, levels to move up, memos to collect, across 7 dimensions and 70 levels.',
    step1Badge: '15 MIN',
    step1Title: 'You take the test',
    step1a: 'An adaptive test whose questions ',
    step1b: 'adjust in real time',
    step1c: ' to your answers. Grounded in clinical research. You can pause at any time.',
    step2Badge: 'Instant results',
    step2Title: 'You get your report',
    step2a: 'An overall score out of 100, your 7 dimensions analyzed, your relationship profile among 24, your attachment style and your ',
    step2b: 'blind spots',
    step2c: '.',
    step3Badge: 'Every day',
    step3Title: 'You make progress',
    step3a: 'Short sessions every day: a clear guide, exercises, an action to try during your day, and quizzes that unlock what comes next. You move forward dimension by dimension: ',
    step3b: 'understand, practice, co-create',
    step3c: '.',
    // BEFORE / AFTER
    baKicker: 'Before / After',
    baH2: 'What the guided program aims for.',
    baP: 'The goal of guided support on MyLoveLab: moving your relationship forward, step by step.',
    beforeBadge: 'At the start',
    beforeSub: 'What many couples go through when they take the test.',
    before: [
      'Tense communication, frequent misunderstandings',
      'A sense of routine, little spark',
      'Conflicts that drag on and never get resolved',
      'Trouble feeling truly heard',
    ],
    afterBadge: 'The program’s goal',
    afterSub: 'Where MyLoveLab helps you head.',
    after: [
      'Conversations that defuse tension',
      'Rituals that reawaken intimacy',
      'Conflicts that get resolved without dragging on',
      'Feeling seen, heard, understood',
    ],
    // SCIENCE
    sciKicker: 'The science behind the test',
    sciH2: 'What we build on.',
    sciP: 'Our test combines the major pillars of couple psychology, drawn from decades of clinical and longitudinal research.',
    pillar1Badge: 'Pillar 1',
    pillar1Title: 'Pillar 1, communication and conflict, the Gottman method',
    pillar1P: 'Over 50 years of observing couples at the Gottman Institute: the four horsemen, repair attempts, the patterns that predict whether a couple lasts. Complemented by the Joel et al. study (PNAS, 2020) of 11,196 couples.',
    pillar2Badge: 'Pillar 2',
    pillar2Title: 'Pillar 2, attachment and security',
    pillar2P: 'Bowlby, Ainsworth, Hazan and Shaver. The ECR-R scale to measure your attachment style: secure, anxious, avoidant or disorganized. And Sue Johnson’s EFT approach to repair the bond.',
    pillar3Badge: 'Pillar 3',
    pillar3Title: 'Pillar 3, love languages, intimacy and everyday connection',
    pillar3P: 'Chapman’s 5 love languages, Sternberg’s triangular theory, Esther Perel on desire, and Bodenmann’s dyadic coping for mutual support.',
    sciBtn: 'Learn more about the authors and studies',
    sciLink: 'Read our full methodology',
    // COMPRENDRE
    compKicker: 'Understanding your relationship',
    compH2: 'Seven dimensions, and the tools to understand them.',
    compPa: 'Each dimension of the test has its own page: the signs something is stuck, what the research says, how to work on it. On the blog, one topic at a time, with an exercise to try tonight. And for the car or the dishes, ',
    compPlink: 'our podcasts about relationships',
    compPb: ', sorted by dimension.',
    dimsAria: 'The 7 dimensions of a relationship',
    seeDims: 'See the 7 dimensions',
    latestH3: 'Latest blog posts',
    allPosts: 'All posts',
    blogFallback: 'Blog',
    readMin: ' min read',
    // FAQ
    faqKicker: 'FAQ',
    faqH2: 'Questions we get asked',
    // FINAL CTA
    ctaH2: 'Ready to see things more clearly?',
    ctaP: '15 minutes. A full, personalized report on seven dimensions of your relationship, your relationship profile among 24. And behind it, a program to transform it day to day.',
    ctaNote: 'Anonymous · No sign-up',
    // FOOTER
    footTagline: 'Understanding your relationship, one test at a time. Inspired by 50 years of couple psychology research.',
    instagram: 'MyLoveLab on Instagram',
    footProduct: 'Product',
    navHow: 'How it works',
    navBeforeAfter: 'Before / after',
    navScience: 'The science',
    navTest: 'The online couple test',
    navProgram: 'The program',
    navTherapy: 'Online couples therapy',
    navDims: 'The 7 dimensions',
    navBlog: 'Blog',
    navPodcasts: 'Podcasts',
    footAbout: 'About',
    navMethod: 'The method',
    navResearch: 'The research',
    navToxic: 'Toxic relationship',
    navLegal: 'Legal notice',
    navCgu: 'Terms of use',
    navPrivacy: 'Privacy',
    navContact: 'Contact',
    disclaimer: 'The test doesn’t replace couples therapy.',
  },
};

const FAQ: Record<Locale, { q: string; a: string }[]> = {
  fr: [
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
  ],
  en: [
    {
      q: 'Is the test actually worth it, or is it just another quiz?',
      a: 'Yes, it is. You get a full, personalized report on the 7 dimensions of your relationship, with your relationship profile among 24 and your attachment style. It’s grounded in couple psychology research, not random questions. And your results stay on your device until you delete them.',
    },
    {
      q: 'What exactly is the program that comes after the test?',
      a: 'A guided program with one short session each day, about 8 minutes, chosen for your profile and your scores. Clear guides and concrete exercises, actions to try together, quizzes that unlock what comes next, and levels to raise dimension by dimension. No set timeline, you move at your own pace.',
    },
    {
      q: 'How long does the test take?',
      a: 'About 15 minutes. The questions adapt to your answers in real time, and you can pause at any point and pick up where you left off.',
    },
    {
      q: 'Does it work for every couple?',
      a: 'Yes. MyLoveLab is designed for every couple, whatever your orientation or gender identity. The test and the program adapt to your relationship, not to a single model.',
    },
    {
      q: 'Are my answers really private?',
      a: 'Yes. The test is anonymous and requires no sign-up. Your answers and results stay in your browser: nothing is sent to our servers, nothing is resold, and you can erase everything at any time.',
    },
    {
      q: 'How much does it cost?',
      a: 'Nothing for now: the test and the program are free during the beta, with no credit card and no account. If a paid plan ever comes, it will be announced clearly, with its terms.',
    },
    {
      q: 'What if I pause the program?',
      a: 'No problem. Pick it back up whenever you want: your progress and your report stay on your device until you delete them.',
    },
    {
      q: 'What if the test shows me something hard about my relationship?',
      a: 'That’s exactly when it’s useful. The goal isn’t to judge your relationship, but to give you clear angles and concrete actions to move forward. You decide what to do with it, at your own pace. The test doesn’t replace couples therapy.',
    },
  ],
};

/** FAQ de la landing (affichée ici et reprise par page.tsx pour le JSON-LD FAQPage). */
export function getFaq(locale: Locale): { q: string; a: string }[] {
  return pick(FAQ, locale);
}

function MarqueeSet({ labels, hidden }: { labels: string[]; hidden?: boolean }) {
  const aria = hidden ? { 'aria-hidden': true as const } : {};
  return (
    <>
      {labels.map((label, i) => (
        <Fragment key={label}>
          <span {...aria}>
            {i === MARQUEE_CLOCK_INDEX ? (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>{' '}{label}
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

const LATEST_POSTS = [...blogPosts].sort((a, b) => (a.published < b.published ? 1 : -1)).slice(0, 3);

type RadarId = 'communication' | 'langages' | 'conflits' | 'intimite' | 'attachement' | 'projet' | 'confiance';

const RADAR_LABELS: { id: RadarId; score: string; x: number; y: number; anchor: 'start' | 'middle' | 'end' }[] = [
  // Mêmes noms courts que sur la page de résultats (dimensionLabels du test).
  { id: 'communication', score: '68', x: 200, y: 64, anchor: 'middle' },
  { id: 'langages', score: '82', x: 305, y: 113, anchor: 'start' },
  { id: 'conflits', score: '54', x: 332, y: 225, anchor: 'start' },
  { id: 'intimite', score: '88', x: 258, y: 328, anchor: 'middle' },
  { id: 'attachement', score: '74', x: 142, y: 328, anchor: 'middle' },
  { id: 'projet', score: '79', x: 68, y: 225, anchor: 'end' },
  { id: 'confiance', score: '91', x: 95, y: 113, anchor: 'end' },
];

const RADAR_POINTS: [number, number][] = [
  [200, 125.2], [270.52, 143.76], [257.91, 213.22], [242.0, 287.21],
  [164.68, 273.33], [115.28, 219.34], [121.74, 137.59],
];

const RADAR_AXES: [number, number][] = [
  [200, 90], [286.0, 131.4], [307.24, 224.48], [247.73, 299.1],
  [152.27, 299.1], [92.76, 224.48], [114.0, 131.4],
];

export function Landing({ locale = 'fr' }: { locale?: Locale }) {
  const s = pick(STR, locale);
  const faq = getFaq(locale);
  const p = (path: string) => localePath(locale, path);
  const taglines = s.dimTaglines;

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
                  {s.h1a}<em className="text-brand">{s.h1b}</em>{' '}{s.h1c}</h1>
                <p className="mt-7 text-lg sm:text-xl text-ink-soft max-w-xl lg:max-w-xl mx-auto lg:mx-0 leading-relaxed reveal" style={{ textAlign: 'justify', textAlignLast: 'left', textWrap: 'pretty' }}>{s.heroP}</p>
                <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start reveal">
                  <Link href={p('/test')} className="btn-primary">
                    {s.ctaTest}
                    <Arrow />
                  </Link>
                  <a href="#how" className="btn-ghost">{s.seeHow}</a>
                </div>

                {/* Trust marquee under CTA */}
                <div className="mt-7 hero-marquee reveal">
                  <div className="hero-marquee-track">
                    <MarqueeSet labels={s.marquee} />
                    {/* duplicate set for seamless loop */}
                    <MarqueeSet labels={s.marquee} hidden />
                  </div>
                </div>
              </div>

              {/* Hero visual: score chart */}
              <div className="lg:col-span-5 reveal">
                <div className="hero-visual">
                  <div className="score-chart">
                    <div className="score-chart-header">
                      <div className="score-chart-title-row">
                        <span className="score-chart-title">{s.scoreTitle}</span>
                        <span className="score-inline"><b>72</b><span className="score-inline-suffix">/100</span></span>
                      </div>
                      <span className="score-chart-pill">{s.scorePill}</span>
                    </div>

                    <p className="score-gain">{s.gainA}<b style={{ color: 'rgb(230, 62, 92)' }}>{s.gainB}</b>{s.gainC}<b style={{ color: 'rgb(230, 62, 92)' }}>{s.gainD}</b>{s.gainE}</p>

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
                          points={RADAR_POINTS.map((pt) => pt.join(',')).join(' ')}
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
                            <g key={l.id}>
                              <text x={l.x} y={l.y} textAnchor={l.anchor} fill="#E63E5C">{s.radar[l.id]}</text>
                              <text x={l.x} y={l.y + 15} textAnchor={l.anchor} fill="#E63E5C" fontWeight="700" fontSize="11">{l.score}</text>
                            </g>
                          ))}
                        </g>
                      </svg>
                    </div>
                    <p className="radar-caption">{s.radarCaption}</p>

                    {/* Top 3 portraits dominants */}
                    <div className="top-profiles">
                      <div className="top-profiles-label">{s.topLabel}</div>
                      <div className="top-profiles-list">
                        <div className="tp-item">
                          <span className="tp-rank">1</span>
                          <span className="tp-name">{s.portrait1}</span>
                          <span className="tp-pct">{`38${s.pct}`}</span>
                        </div>
                        <div className="tp-item">
                          <span className="tp-rank">2</span>
                          <span className="tp-name">{s.portrait2}</span>
                          <span className="tp-pct">{`28${s.pct}`}</span>
                        </div>
                        <div className="tp-item">
                          <span className="tp-rank">3</span>
                          <span className="tp-name">{s.portrait3}</span>
                          <span className="tp-pct">{`19${s.pct}`}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stat strip */}
            <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-6 text-center reveal">
              <div><div className="stat-num count-up" data-target="50">50</div><p className="mt-1 text-sm text-ink-soft">{s.stat1}</p></div>
              <div><div className="stat-num count-up" data-target="11196">{s.stat2Num}</div><p className="mt-1 text-sm text-ink-soft">{s.stat2}</p></div>
              <div><div className="stat-num">7</div><p className="mt-1 text-sm text-ink-soft">{s.stat3}</p></div>
              <div><div className="stat-num">24</div><p className="mt-1 text-sm text-ink-soft">{s.stat4}</p></div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how" className="py-12 lg:py-16 bg-warm">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="kicker reveal">{s.howKicker}</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-balance reveal" style={{ letterSpacing: '-0.03em' }}>
                {s.howH2}
              </h2>
              <p className="mt-5 text-lg text-ink-soft leading-relaxed text-pretty reveal">{s.howP}</p>
            </div>

            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 reveal">
              <article className="step-card relative overflow-hidden">
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span className="step-num">01</span>
                    <span className="badge bg-brand/10 text-brand">{s.step1Badge}</span>
                  </div>
                  <div className="mt-6 w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M9 11h6M9 7h6M9 15h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><rect x="4" y="3" width="16" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.8"/></svg>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>{s.step1Title}</h3>
                  <p className="mt-3 text-ink-soft leading-relaxed">{s.step1a}<strong className="text-ink">{s.step1b}</strong>{s.step1c}</p>
                </div>
              </article>

              <article className="step-card relative overflow-hidden">
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span className="step-num">02</span>
                    <span className="badge bg-brand/10 text-brand">{s.step2Badge}</span>
                  </div>
                  <div className="mt-6 w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Z" stroke="currentColor" strokeWidth="1.8"/><path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>{s.step2Title}</h3>
                  <p className="mt-3 text-ink-soft leading-relaxed">{s.step2a}<strong className="text-ink">{s.step2b}</strong>{s.step2c}</p>
                </div>
              </article>

              <article className="step-card relative overflow-hidden">
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span className="step-num">03</span>
                    <span className="badge bg-brand/10 text-brand">{s.step3Badge}</span>
                  </div>
                  <div className="mt-6 w-14 h-14 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M4 12h4l3-7 4 14 3-7h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>{s.step3Title}</h3>
                  <p className="mt-3 text-ink-soft leading-relaxed">{s.step3a}<strong className="text-ink">{s.step3b}</strong>{s.step3c}</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* BEFORE / AFTER */}
        <section id="parcours" className="py-12 lg:py-16 bg-warm-dark/40">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="kicker reveal">{s.baKicker}</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-balance reveal" style={{ letterSpacing: '-0.03em' }}>{s.baH2}</h2>
              <p className="mt-5 text-lg text-ink-soft leading-relaxed reveal">{s.baP}</p>
            </div>
            <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 reveal">
              <div className="bg-white rounded-3xl p-8 border border-black/5 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="badge bg-warm-darker text-ink-soft">{s.beforeBadge}</span>
                </div>
                <p className="mt-2 text-ink-soft text-sm">{s.beforeSub}</p>
                <ul className="mt-6 space-y-3 text-sm">
                  {s.before.map((t) => (
                    <li key={t} className="flex items-center gap-3"><Dot /> {t}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl p-8 text-white shadow-xl" style={{ background: '#E63E5C' }}>
                <div className="flex items-center justify-between">
                  <span className="badge bg-white/20 text-white">{s.afterBadge}</span>
                </div>
                <p className="mt-2 text-white/80 text-sm">{s.afterSub}</p>
                <ul className="mt-6 space-y-3 text-sm">
                  {s.after.map((t) => (
                    <li key={t} className="flex items-center gap-3"><Check /> {t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* SCIENCE */}
        <section id="science" className="py-12 lg:py-16 bg-warm">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="kicker reveal">{s.sciKicker}</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-balance reveal" style={{ letterSpacing: '-0.03em' }}>
                {s.sciH2}
              </h2>
              <p className="mt-5 text-lg text-ink-soft leading-relaxed text-pretty reveal">{s.sciP}</p>
            </div>

            <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6 reveal">
              <article className="bg-white rounded-3xl p-7 border border-black/5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 21s-7.5-4.6-7.5-10.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 7.5 4.5C19.5 16.4 12 21 12 21Z" stroke="currentColor" strokeWidth="1.6"/></svg>
                  </div>
                  <span className="badge bg-brand/10 text-brand">{s.pillar1Badge}</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>{s.pillar1Title}</h3>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed" style={{ textAlign: 'justify', textAlignLast: 'left', textWrap: 'pretty' }}>{s.pillar1P}</p>
              </article>

              <article className="bg-white rounded-3xl p-7 border border-black/5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/><path d="M8 12h8M12 8v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  </div>
                  <span className="badge bg-brand/10 text-brand">{s.pillar2Badge}</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>{s.pillar2Title}</h3>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed" style={{ textAlign: 'justify', textAlignLast: 'left', textWrap: 'pretty' }}>{s.pillar2P}</p>
              </article>

              <article className="bg-white rounded-3xl p-7 border border-black/5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-brand/10 flex items-center justify-center text-brand">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 12h6m6 0h6M12 3v6m0 6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                  </div>
                  <span className="badge bg-brand/10 text-brand">{s.pillar3Badge}</span>
                </div>
                <h3 className="mt-5 font-serif text-2xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>{s.pillar3Title}</h3>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed" style={{ textAlign: 'justify', textAlignLast: 'left', textWrap: 'pretty' }}>{s.pillar3P}</p>
              </article>
            </div>

            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 reveal">
              <Link href={p('/recherche')} className="btn-primary">
                {s.sciBtn}
                <Arrow />
              </Link>
              <Link href={p('/methode')} className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
                {s.sciLink}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </Link>
            </div>
          </div>
        </section>

        {/* COMPRENDRE SON COUPLE : 7 dimensions + derniers articles */}
        <section id="comprendre" className="py-12 lg:py-16 bg-warm-dark/40">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <span className="kicker reveal">{s.compKicker}</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-balance reveal" style={{ letterSpacing: '-0.03em' }}>
                {s.compH2}
              </h2>
              <p className="mt-5 text-lg text-ink-soft leading-relaxed text-pretty reveal">{s.compPa}<Link href={p('/podcasts')} className="text-brand font-medium hover:underline">{s.compPlink}</Link>{s.compPb}</p>
            </div>

            <ul className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 reveal" aria-label={s.dimsAria}>
              {dimensionPages.map((d) => {
                const m = getDimensionMeta(d.key);
                const vars = { background: m?.tint ?? '#fff', '--chip-deep': m?.deep ?? '#2A2A2A' } as React.CSSProperties;
                return (
                  <li key={d.slug}>
                    <Link href={p(`/dimensions/${d.slug}`)} className="dim-chip" style={vars}>
                      <span className="dim-chip-name">{d.name}</span>
                      <span className="dim-chip-line">{taglines[d.slug]}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link href={p('/dimensions')} className="dim-chip dim-chip-all">
                  {s.seeDims}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                </Link>
              </li>
            </ul>

            <div className="mt-14 flex items-end justify-between gap-4 reveal">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-tight" style={{ letterSpacing: '-0.025em' }}>{s.latestH3}</h3>
              <Link href={p('/blog')} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline whitespace-nowrap">
                {s.allPosts}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 reveal">
              {LATEST_POSTS.map((post) => {
                const dim = getDimensionPage(post.dimension);
                const m = dim ? getDimensionMeta(dim.key) : undefined;
                const vars = { '--chip-deep': m?.deep ?? '#E63E5C' } as React.CSSProperties;
                return (
                  <li key={post.slug}>
                    <Link href={p(`/blog/${post.slug}`)} className="post-card" style={vars}>
                      <span className="post-card-dim">{dim ? dim.name : s.blogFallback}</span>
                      <span className="post-card-title">{post.h1}</span>
                      <span className="post-card-meta">{post.readingMinutes}{s.readMin}</span>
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
              <span className="kicker">{s.faqKicker}</span>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl font-bold text-balance" style={{ letterSpacing: '-0.025em' }}>
                {s.faqH2}
              </h2>
            </div>

            <div className="mt-12 reveal">
              {faq.map((item, i) => (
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
              {s.ctaH2}
            </h2>
            <p className="mt-6 text-lg sm:text-xl text-white/90 leading-relaxed">{s.ctaP}</p>
            <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
              <Link href={p('/test')} className="btn-light">
                {s.ctaTest}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
              </Link>
            </div>
            <p className="mt-6 text-sm text-white/80">{s.ctaNote}</p>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-16 bg-warm border-t border-black/5">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-2">
              <Link href={p('/')} className="brand-mark">
                <Image src="/logo.png" alt="MyLoveLab" width={40} height={40} className="brand-logo" />
                <span className="brand-word">my<span className="accent">lovelab</span></span>
              </Link>
              <p className="mt-4 text-ink-soft leading-relaxed max-w-sm">{s.footTagline}</p>
              <div className="mt-5 flex items-center gap-3">
                <a href="https://instagram.com/mylovelab.co" target="_blank" rel="noopener noreferrer" aria-label={s.instagram} className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-black/10 text-ink hover:border-brand hover:text-brand transition-colors">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              </div>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-ink-soft font-semibold">{s.footProduct}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><a href="#how" className="hover:text-brand">{s.navHow}</a></li>
                <li><a href="#parcours" className="hover:text-brand">{s.navBeforeAfter}</a></li>
                <li><a href="#science" className="hover:text-brand">{s.navScience}</a></li>
                <li><Link href={p('/test')} className="hover:text-brand">{s.navTest}</Link></li>
                <li><Link href={p('/programme')} className="hover:text-brand">{s.navProgram}</Link></li>
                <li><Link href={p('/therapie-de-couple-en-ligne')} className="hover:text-brand">{s.navTherapy}</Link></li>
                <li><Link href={p('/dimensions')} className="hover:text-brand">{s.navDims}</Link></li>
                <li><Link href={p('/blog')} className="hover:text-brand">{s.navBlog}</Link></li>
                <li><Link href={p('/podcasts')} className="hover:text-brand">{s.navPodcasts}</Link></li>
                <InstallLink asListItem className="hover:text-brand" />
              </ul>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-ink-soft font-semibold">{s.footAbout}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link href={p('/a-propos')} className="hover:text-brand">{s.footAbout}</Link></li>
                <li><Link href={p('/methode')} className="hover:text-brand">{s.navMethod}</Link></li>
                <li><Link href={p('/recherche')} className="hover:text-brand">{s.navResearch}</Link></li>
                <li><Link href={p('/relation-toxique')} className="hover:text-brand">{s.navToxic}</Link></li>
                <li><Link href={p('/mentions-legales')} className="hover:text-brand">{s.navLegal}</Link></li>
                <li><Link href={p('/cgu')} className="hover:text-brand">{s.navCgu}</Link></li>
                <li><Link href={p('/politique-confidentialite')} className="hover:text-brand">{s.navPrivacy}</Link></li>
                <li><Link href={p('/contact')} className="hover:text-brand">{s.navContact}</Link></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-12 pt-6 border-t border-black/5 text-sm text-ink-soft flex flex-col sm:flex-row gap-3 justify-between">
            <p>© 2026 MyLoveLab.</p>
            <p>{s.disclaimer}</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
