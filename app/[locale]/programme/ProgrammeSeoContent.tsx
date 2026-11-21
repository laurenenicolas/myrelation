import Link from 'next/link';
import { dimensionsMeta } from './data/dimensions';
import type { DimensionKey } from './lib/types';
import { dimensionSlugForKey } from '../../../content/dimensions';
import { localePath, pick, type Locale } from '../../../lib/i18n';
import {
  SeoSection,
  SeoH1,
  SeoH2,
  SeoP,
  SeoRich,
  SeoList,
  SeoFaq,
  SeoCta,
  type FaqItem,
} from '../../../components/seo/SeoSection';

/**
 * Contenu de /programme rendu côté serveur (lisible par Google), affiché sous
 * l'écran d'accueil tant que le visiteur n'a pas de profil. Le h1 est ici.
 * Les textes vivent dans STR ({ fr, en }) ; **gras** est rendu par SeoRich.
 */

type ProgrammeStr = {
  dims: Record<DimensionKey, string>;
  faq: FaqItem[];
  kicker: string;
  h1: string;
  intro: string;
  ctaUnlock: string;
  ctaHome: string;
  h2Session: string;
  session1: string;
  session2: string;
  h2Dims: string;
  dimsIntro: string;
  dimsLink: string;
  methodLink: string;
  h2Alt: string;
  alt1Before: string;
  alt1Link: string;
  alt1After: string;
  alt2: string;
  h2First: string;
  first: string;
  firstLink: string;
  h2Faq: string;
  ctaStart: string;
  note: string;
};

const STR: Record<Locale, ProgrammeStr> = {
  fr: {
    dims: {
      communication: 'Dire ce qui compte sans blesser, écouter sans préparer sa réponse, aborder les sujets tendus sans les fuir.',
      gestion_conflits: 'Repérer ce qui fait monter une dispute, poser des pauses, réparer après, et sortir des scénarios qui se répètent.',
      intimite_desir: 'Nommer l’envie, comprendre le désir de chacun, retrouver de la proximité quand la routine s’est installée.',
      attachement_securite: 'Comprendre ton style d’attachement et celui de ton ou ta partenaire, demander et donner de la réassurance.',
      projet_commun: 'Clarifier ce que vous voulez construire ensemble et le transformer en décisions et en projets concrets.',
      langages_amour: 'Repérer ce qui touche vraiment l’autre et exprimer l’amour dans son langage plutôt que dans le tien.',
      confiance: 'Bâtir une confiance solide au quotidien : fiabilité, transparence, soutien dans les moments difficiles.',
    },
    faq: [
      {
        q: 'Combien de temps ça prend par jour ?',
        a: '**Environ 8 minutes**. Une session courte par jour, choisie pour ton profil et tes scores. Tu peux en faire plus si tu veux, mais **la régularité compte plus que la quantité**.',
      },
      {
        q: 'Faut-il suivre le programme à deux ?',
        a: '**Tu peux le suivre seul·e**. Les sessions te donnent des actions concrètes à tester avec ton ou ta partenaire dans la journée, sans qu’il ou elle ait besoin de faire quoi que ce soit sur MyLoveLab.',
      },
      {
        q: 'Par quelle dimension commencer ?',
        a: 'Le programme te propose de commencer par **ta dimension la plus fragile**, celle où ton score au test est le plus bas. Tu restes libre de choisir la dimension que tu veux travailler, et chaque dimension se joue du niveau 1 au niveau 10.',
      },
      {
        q: 'Que se passe-t-il si je rate des jours ?',
        a: 'Rien de grave. **Ta progression est conservée**, tu reprends à la session suivante quand tu veux. Il n’y a pas de durée imposée.',
      },
      {
        q: 'Peut-on faire une thérapie de couple seul·e ?',
        a: 'Une thérapie de couple, non : elle se fait avec un professionnel, idéalement à deux. Mais **on peut travailler seul·e sur son couple**, et c’est souvent par là que ça commence. Le programme se suit seul·e : chaque session te donne une chose concrète à essayer avec ton ou ta partenaire, sans que l’autre ait besoin de s’inscrire.',
      },
      {
        q: 'Le programme remplace-t-il une thérapie de couple ?',
        a: 'Non. C’est un accompagnement guidé pour comprendre et faire progresser ta relation au quotidien. Il ne remplace ni une thérapie de couple ni un suivi individuel quand la situation le demande.',
      },
    ],
    kicker: 'À propos du programme',
    h1: 'Le programme MyLoveLab : un accompagnement guidé pour faire progresser ton couple, dimension par dimension',
    intro:
      "Le test te dit où en est ta relation. **Le programme t'aide à la faire avancer**. À partir de tes scores sur les 7 dimensions, MyLoveLab construit **un programme personnalisé** : chaque jour, **une session courte d'environ 8 minutes**, choisie pour toi. **Pas de durée imposée**. Tu avances à ton rythme, tu mets en pause quand tu veux, ta progression est conservée.",
    ctaUnlock: 'Faire le test pour débloquer le programme',
    ctaHome: "Retour à l'accueil",
    h2Session: 'Comment se déroule une session',
    session1:
      "Une session, c'est **une suite d'écrans courts** : une fiche qui explique une idée clé issue de la recherche, quelques questions pour te situer, **un exercice ou une action concrète** à tester à deux dans la journée, et un mémo à garder. Les mémos des sessions terminées restent accessibles dans tes apprentissages.",
    session2:
      "Chaque dimension compte **10 niveaux**. Un niveau regroupe cinq sessions et se termine par **un quiz de validation** qui débloque le suivant. Les niveaux suivent trois phases : **comprendre, pratiquer, co-créer**. Au total, 7 dimensions et 70 niveaux, avec des sessions courtes qui s'enchaînent sans jamais te demander plus de quelques minutes.",
    h2Dims: 'Les 7 dimensions du programme',
    dimsIntro:
      "Les mêmes dimensions que celles mesurées par le test, travaillées avec **les outils de la recherche en psychologie du couple** : la méthode Gottman pour la communication et les conflits, la thérapie centrée sur les émotions de Sue Johnson pour l'attachement, les 5 langages de l'amour de Gary Chapman, les travaux d'Esther Perel sur le désir, le coping dyadique de Bodenmann pour le soutien.",
    dimsLink: 'Voir les 7 dimensions en détail',
    methodLink: 'Lire la méthode et les références',
    h2Alt: 'Améliorer son couple sans thérapie, ou en attendant',
    alt1Before: 'Beaucoup de gens cherchent ',
    alt1Link: 'une thérapie de couple en ligne',
    alt1After:
      ", un coaching de couple, ou **une thérapie de couple à faire soi-même**, parce que consulter coûte cher, que le cabinet est loin, ou que pousser la porte est déjà une épreuve. Le programme MyLoveLab n'est pas une thérapie. C'est ce qu'on peut faire **avant, ou en attendant** : comprendre ce qui coince, et changer des choses précises, jour après jour.",
    alt2: "Concrètement, c'est une méthode pour **renforcer son couple au quotidien** : des exercices pour mieux communiquer, des outils pour réparer après une dispute, des rituels pour **se reconnecter en couple** quand la routine a pris le dessus, et les habitudes que la recherche retrouve chez les couples qui durent. Le tout **en ligne, à ton rythme, seul·e ou à deux**, sans rendez-vous à prendre.",
    h2First: "Pourquoi il faut d'abord passer le test",
    first:
      "**Le programme n'existe pas sans tes résultats**. Il a besoin de tes scores sur les 7 dimensions pour **choisir par quoi commencer**, et de tes prénoms pour adapter les formulations. Le test prend environ 15 minutes, il est **gratuit et anonyme**.",
    firstLink: 'Passer le test de couple MyLoveLab',
    h2Faq: 'Questions fréquentes sur le programme',
    ctaStart: 'Commencer par le test',
    note: 'Le programme ne remplace pas une thérapie de couple.',
  },
  en: {
    dims: {
      communication: 'Say what matters without hurting, listen without planning your reply, bring up tense topics without avoiding them.',
      gestion_conflits: 'Spot what makes an argument escalate, take breaks, repair afterward, and get out of scenarios that keep repeating.',
      intimite_desir: 'Put your desire into words, understand each other’s desire, find closeness again when routine has set in.',
      attachement_securite: 'Understand your attachment style and your partner’s, ask for and give reassurance.',
      projet_commun: 'Clarify what you want to build together and turn it into concrete decisions and projects.',
      langages_amour: 'Notice what truly touches your partner and express love in their language rather than yours.',
      confiance: 'Build solid trust day to day: reliability, transparency, support in hard moments.',
    },
    faq: [
      {
        q: 'How much time does it take each day?',
        a: '**About 8 minutes**. One short session a day, chosen for your profile and scores. You can do more if you want, but **consistency matters more than quantity**.',
      },
      {
        q: 'Do we have to do the program together?',
        a: '**You can do it solo**. The sessions give you concrete actions to try with your partner during the day, without them needing to do anything on MyLoveLab.',
      },
      {
        q: 'Which dimension should I start with?',
        a: 'The program suggests starting with **your most fragile dimension**, the one where your test score is lowest. You’re free to choose any dimension you want to work on, and each dimension runs from level 1 to level 10.',
      },
      {
        q: 'What happens if I miss some days?',
        a: 'Nothing serious. **Your progress is saved**, and you pick up at the next session whenever you like. There’s no set duration.',
      },
      {
        q: 'Can you do couples therapy on your own?',
        a: 'Couples therapy, no: it’s done with a professional, ideally together. But **you can work on your relationship on your own**, and that’s often where it starts. You can follow the program solo: each session gives you one concrete thing to try with your partner, and the other person doesn’t need to sign up.',
      },
      {
        q: 'Does the program replace couples therapy?',
        a: 'No. It’s guided support to understand your relationship and help it grow day to day. It replaces neither couples therapy nor individual support when the situation calls for it.',
      },
    ],
    kicker: 'About the program',
    h1: 'The MyLoveLab program: guided support to help your relationship grow, dimension by dimension',
    intro:
      'The test tells you where your relationship stands. **The program helps you move it forward**. From your scores on the 7 dimensions, MyLoveLab builds **a personalized program**: every day, **a short session of about 8 minutes**, chosen for you. **No set duration**. You go at your own pace, pause whenever you want, and your progress is saved.',
    ctaUnlock: 'Take the test to unlock the program',
    ctaHome: 'Back to home',
    h2Session: 'How a session works',
    session1:
      'A session is **a series of short screens**: a card explaining a key idea from research, a few questions to place yourself, **an exercise or concrete action** to try together during the day, and a memo to keep. The memos from completed sessions stay available in your learnings.',
    session2:
      'Each dimension has **10 levels**. A level groups five sessions and ends with **a validation quiz** that unlocks the next one. Levels follow three phases: **understand, practice, co-create**. In all, 7 dimensions and 70 levels, with short sessions that follow one another without ever asking more than a few minutes of you.',
    h2Dims: 'The 7 dimensions of the program',
    dimsIntro:
      'The same dimensions the test measures, worked on with **the tools of couple psychology research**: the Gottman method for communication and conflict, Sue Johnson’s emotionally focused therapy for attachment, Gary Chapman’s 5 love languages, Esther Perel’s work on desire, Bodenmann’s dyadic coping for support.',
    dimsLink: 'See the 7 dimensions in detail',
    methodLink: 'Read the method and references',
    h2Alt: 'Improve your relationship without therapy, or while you wait',
    alt1Before: 'Many people look for ',
    alt1Link: 'online couples therapy',
    alt1After:
      ', couples coaching, or **do-it-yourself couples therapy**, because seeing someone is expensive, the office is far away, or simply opening the door is already a challenge. The MyLoveLab program is not therapy. It’s what you can do **before, or while you wait**: understand what’s stuck, and change specific things, day after day.',
    alt2: 'In practice, it’s a method to **strengthen your relationship day to day**: exercises to communicate better, tools to repair after an argument, rituals to **reconnect as a couple** when routine has taken over, and the habits research finds in couples who last. All of it **online, at your own pace, solo or together**, with no appointment to book.',
    h2First: 'Why you need to take the test first',
    first:
      '**The program doesn’t exist without your results**. It needs your scores on the 7 dimensions to **choose where to start**, and your first names to adapt the wording. The test takes about 15 minutes, and it’s **free and anonymous**.',
    firstLink: 'Take the MyLoveLab couple test',
    h2Faq: 'Frequently asked questions about the program',
    ctaStart: 'Start with the test',
    note: 'The program does not replace couples therapy.',
  },
};

export function ProgrammeSeoContent({ locale = 'fr' }: { locale?: Locale }) {
  const s = pick(STR, locale);
  const p = (path: string) => localePath(locale, path);
  const linkClass = 'text-[#E63E5C] font-medium hover:underline';

  return (
    <SeoSection id="a-propos-du-programme">
      <div className="space-y-5">
        <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C42D49]">
          {s.kicker}
        </span>
        <SeoH1>{s.h1}</SeoH1>
        <SeoP>
          <SeoRich text={s.intro} />
        </SeoP>
        <SeoCta href={p('/test')} label={s.ctaUnlock} secondaryHref={p('/')} secondaryLabel={s.ctaHome} />
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Session}</SeoH2>
        <SeoP>
          <SeoRich text={s.session1} />
        </SeoP>
        <SeoP>
          <SeoRich text={s.session2} />
        </SeoP>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Dims}</SeoH2>
        <SeoP>
          <SeoRich text={s.dimsIntro} />
        </SeoP>
        <SeoList
          items={dimensionsMeta.map((d) => {
            const slug = dimensionSlugForKey(d.key);
            return { title: d.label, text: s.dims[d.key], href: slug ? p(`/dimensions/${slug}`) : undefined };
          })}
        />
        <p className="text-[15px]">
          <Link href={p('/dimensions')} className={linkClass}>
            {s.dimsLink}
          </Link>
          {' · '}
          <Link href={p('/methode')} className={linkClass}>
            {s.methodLink}
          </Link>
        </p>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Alt}</SeoH2>
        <SeoP>
          {s.alt1Before}
          <Link href={p('/therapie-de-couple-en-ligne')} className="text-[#E63E5C] font-semibold hover:underline">
            {s.alt1Link}
          </Link>
          <SeoRich text={s.alt1After} />
        </SeoP>
        <SeoP>
          <SeoRich text={s.alt2} />
        </SeoP>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2First}</SeoH2>
        <SeoP>
          <SeoRich text={s.first} />
        </SeoP>
        <p className="text-[15px]">
          <Link href={p('/test')} className={linkClass}>
            {s.firstLink}
          </Link>
        </p>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Faq}</SeoH2>
        <SeoFaq items={s.faq} />
      </div>

      <div className="space-y-4">
        <SeoCta href={p('/test')} label={s.ctaStart} />
        <p className="text-[13px] text-[#9A9088]">{s.note}</p>
      </div>
    </SeoSection>
  );
}
