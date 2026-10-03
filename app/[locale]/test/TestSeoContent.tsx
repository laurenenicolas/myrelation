import Link from 'next/link';
import { getQuizData } from './lib/quiz-data';
import type { DimensionId } from './lib/types';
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
 * Contenu de /test rendu côté serveur (lisible par Google), affiché sous le
 * questionnaire tant que le test n'a pas démarré. Le h1 de la page est ici.
 * Les textes vivent dans STR ({ fr, en }) ; **gras** est rendu par SeoRich.
 */

const DIMENSION_IDS: DimensionId[] = [
  'communication',
  'affection_appreciation',
  'conflits_reparation',
  'intimite',
  'confiance_attachement',
  'engagement_projet',
  'soutien_coregulation',
];

type TestStr = {
  dims: Record<DimensionId, string>;
  faq: FaqItem[];
  kicker: string;
  h1: string;
  answer: string;
  intro1: string;
  h2Compare: string;
  compareIntro: string;
  compareHead: string[];
  compareRows: { label: string; cells: string[] }[];
  compareNote: string;
  intro2: string;
  ctaStart: string;
  ctaProgramme: string;
  h2How: string;
  how: string;
  h2Dims: string;
  dimsIntro: string;
  dimsLink: string;
  h2End: string;
  endItems: string[];
  h2Research: string;
  research1: string;
  research2: string;
  h2Built: string;
  built: string;
  builtLink: string;
  h2Profiles: string;
  profilesIntro: string;
  h2Faq: string;
  toxicLink: string;
  ctaHome: string;
  note: string;
};

const STR: Record<Locale, TestStr> = {
  fr: {
    dims: {
      communication: 'La façon dont vous vous parlez, vous écoutez, et abordez les sujets qui fâchent.',
      affection_appreciation: "Les gestes, les mots et l'attention qui font sentir à l'autre qu'il compte.",
      conflits_reparation: 'Ce qui se passe pendant une dispute, et surtout la manière dont vous réparez après.',
      intimite: 'La proximité physique et émotionnelle, le désir, et la capacité à en parler sans gêne.',
      confiance_attachement: 'Le sentiment de pouvoir compter sur l’autre, sans doute permanent ni surveillance.',
      engagement_projet: 'La vision commune, les décisions prises à deux, et l’avenir que vous construisez.',
      soutien_coregulation: 'La manière dont vous faites équipe face aux coups durs et dans le quotidien.',
    },
    faq: [
      {
        q: 'Le test de couple MyLoveLab est-il gratuit ?',
        a: 'Oui. Le test est **gratuit, sans inscription et sans carte bancaire**. Tu obtiens ton rapport immédiatement, à la fin des questions.',
      },
      {
        q: 'Combien de questions y a-t-il ?',
        a: "Une cinquantaine, choisies au fil de tes réponses. Comme le test est adaptatif, le nombre exact varie légèrement d'une personne à l'autre. Compte environ 15 minutes.",
      },
      {
        q: 'Comment faire le test à deux ?',
        a: "**Chacun répond de son côté**, sur son propre téléphone, à propos de la même relation, puis vous comparez vos deux rapports. Ça marche aussi à distance, si vous ne vivez pas au même endroit. Tu peux aussi le passer seul·e : tu obtiens un état des lieux complet de ta relation, vue de ta place.",
      },
      {
        q: 'Le test peut-il dire si mon couple va durer ?',
        a: "Non, et méfie-toi de ceux qui le promettent. Le test montre où vous en êtes sur sept dimensions que la recherche associe à la stabilité d'un couple, comme la manière de gérer les conflits ou de réparer après une dispute. **C'est une photo de départ, pas une prédiction** : ce que vous en faites ensuite compte plus que le score.",
      },
      {
        q: 'Et si ma relation me fait peur ?',
        a: "Si tu as peur de ton ou ta partenaire, si tu te sens contrôlé·e, surveillé·e ou rabaissé·e, **un test de couple n'est pas l'outil adapté**, le nôtre compris. On a écrit une page à part, sans rien à vendre, avec les signes à reconnaître et les numéros à appeler : **le 3919**, gratuit et anonyme, et **le 17** en cas de danger immédiat.",
      },
      {
        q: "C'est quoi un portrait relationnel ?",
        a: "C'est le croisement de ton style d'attachement (sécure, anxieux, évitant ou désorganisé) et de ton pattern relationnel dominant (Donneur, Protecteur, Aventurier, Fusionnel, Indépendant ou Bâtisseur). 4 styles × 6 patterns = 24 portraits, chacun avec ses forces et ses points de vigilance.",
      },
      {
        q: 'Que se passe-t-il après le test ?',
        a: 'Tes résultats débloquent le programme MyLoveLab : **une session courte chaque jour**, choisie selon tes scores, pour progresser dimension par dimension. Tu peux aussi t’arrêter au rapport.',
      },
      {
        q: 'Le test remplace-t-il une thérapie de couple ?',
        a: "Non. C'est un outil pour comprendre ta relation et progresser au quotidien, **pas un diagnostic clinique**. Si ta relation traverse une crise grave ou si tu te sens en danger, tourne-toi vers un professionnel.",
      },
    ],
    kicker: 'À propos du test',
    h1: 'Le test de couple en ligne, à faire à deux, qui mesure vraiment votre relation',
    answer:
      "Un test de couple en ligne sérieux mesure l'état d'une relation sur plusieurs dimensions, à partir de ce que vous vivez vraiment, pas de vos prénoms ni de vos signes. Le test MyLoveLab : une cinquantaine de questions adaptatives, 15 minutes, 7 dimensions notées sur 100, ton style d'attachement et ton portrait relationnel, à deux ou seul·e, résultat immédiat.",
    h2Compare: 'Test de couple en ligne : quiz, calculateur ou test fondé sur la recherche ?',
    compareIntro:
      "Sous le même nom, « test de couple en ligne », on trouve trois choses très différentes. Voici comment les reconnaître, pour savoir **à quoi tu réponds vraiment**.",
    compareHead: ['', 'Quiz de magazine', 'Calculateur de compatibilité', 'Test MyLoveLab'],
    compareRows: [
      { label: 'Ce qu’il mesure', cells: ['Un « type de couple » amusant', 'Rien : prénoms, dates, signes', 'Ton regard sur la relation, sur 7 dimensions'] },
      { label: 'Questions', cells: ['5 à 10, identiques pour tous', '2 champs à remplir', 'Une cinquantaine, adaptatives'] },
      { label: 'Base', cells: ['Aucune', 'Aucune', 'Gottman, attachement (ECR-R), Johnson, Bodenmann'] },
      { label: 'Résultat', cells: ['Une étiquette', 'Un pourcentage', 'Scores, niveaux, style d’attachement, portrait, programme'] },
      { label: 'À deux', cells: ['Rarement', 'Non', 'Oui, chacun de son côté, puis comparaison'] },
      { label: 'Durée', cells: ['2 minutes', '10 secondes', '15 minutes'] },
    ],
    compareNote: 'Un quiz de magazine n’est pas un mensonge, c’est un jeu. Le problème commence quand on prend son résultat pour une mesure.',
    intro1:
      "Le test MyLoveLab est un test de compatibilité couple **construit à partir de la recherche** en psychologie de la relation, **pas un calcul de pourcentage** à partir de vos prénoms ou de vos signes astrologiques. En une cinquantaine de questions adaptatives, 15 minutes environ, il mesure votre relation sur **7 dimensions**, identifie **ton style d'attachement** et te donne ton portrait relationnel parmi 24. Il se passe en ligne, **à deux ou seul·e**, à distance si vous ne vivez pas au même endroit, **sans inscription** et de façon anonyme.",
    intro2:
      "Adaptatif veut dire que **les questions changent selon tes réponses** précédentes : si un sujet ressort, le test creuse ; sinon, il passe. C'est ce qui permet de rester autour de 15 minutes tout en couvrant les zones qui comptent vraiment pour ton couple. Tu peux **faire une pause à tout moment** et reprendre là où tu en étais.",
    ctaStart: 'Commencer le test',
    ctaProgramme: 'Voir le programme',
    h2How: 'Tester son couple en ligne, à deux ou seul·e : comment ça marche',
    how: "Tout se passe en ligne, sur ton téléphone ou ton ordinateur, sans rien télécharger. À deux, **chacun répond de son côté**, à propos de la même relation, puis vous comparez vos deux rapports : c'est souvent là que ça devient intéressant, parce que vous ne voyez **pas les mêmes forces ni les mêmes angles morts**. Seul·e, tu obtiens déjà **un état des lieux complet** de ta relation, vue de ta place. Et si vous vivez à distance, ça ne change rien : le test **s'adapte aux couples qui ne se voient pas tous les jours**.",
    h2Dims: 'Les 7 dimensions mesurées',
    dimsIntro:
      "Chaque dimension reçoit **un score sur 100 et un niveau** : fragile, à renforcer, solide ou excellent. C'est ce qui permet ensuite au programme de te proposer de commencer par la dimension qui en a le plus besoin, **pas par un catalogue générique**.",
    dimsLink: 'Comprendre chaque dimension en détail',
    h2End: 'Ce que tu obtiens à la fin',
    endItems: [
      'Un **score global sur 100** et un score détaillé par dimension.',
      "Ton **style d'attachement**, sécure, anxieux, évitant ou désorganisé, mesuré avec l'échelle ECR-R.",
      'Tes **3 portraits relationnels** dominants parmi 24, avec ton portrait principal détaillé.',
      "Tes **points forts**, tes **angles morts** et ton niveau sur chaque dimension.",
      "L'accès au **programme guidé**, personnalisé à partir de ces résultats.",
    ],
    h2Research: 'Un test fondé sur la recherche, pas un calcul de pourcentage',
    research1:
      "Sur Google, « test de compatibilité couple » renvoie surtout des calculateurs : deux prénoms, deux dates de naissance, un pourcentage. **C'est un jeu, pas une mesure**. Ici, chaque question porte sur **un comportement observable**, ce que vous faites quand la tension monte, comment vous réparez après, ce qui vous fait vous sentir aimé·e, et chaque dimension s'appuie sur **des travaux publiés** : Gottman pour les conflits, l'échelle ECR-R pour l'attachement, Bodenmann pour le soutien.",
    research2:
      "**Le score n'est pas un verdict** sur votre couple. C'est **une photo de là où vous en êtes**, sur sept terrains distincts, pour savoir par quoi commencer. Et parce que le test est fondé sur la recherche, on dit aussi où s'arrêtent ses limites : **il ne prédit pas si un couple va durer**, et son score n'a pas encore été validé statistiquement, ce qu'on explique sur la page méthode.",
    h2Built: 'Comment est construit ce test',
    built:
      "Le test s'appuie sur **trois piliers de la psychologie du couple**. **La méthode Gottman** pour la communication et les conflits : plus de 50 ans d'observation de couples, les quatre cavaliers, les tentatives de réparation, complétés par les travaux de Joel et al. (PNAS, 2020) sur les prédicteurs de la qualité relationnelle. **La théorie de l'attachement**, de Bowlby et Ainsworth à Hazan et Shaver, avec l'échelle ECR-R (Fraley, Waller et Brennan, 2000) pour mesurer ton style, et l'approche EFT de Sue Johnson pour la réparation du lien. Enfin, les 5 langages de l'amour de Gary Chapman, la théorie triangulaire de Sternberg, le modèle du désir réactif d'Esther Perel et le coping dyadique de Bodenmann pour **l'affection, l'intimité et le soutien mutuel**.",
    builtLink: 'Lire la méthode complète et les références',
    h2Profiles: 'Les 24 portraits relationnels',
    profilesIntro:
      "Chaque portrait croise **un style d'attachement et un pattern relationnel**. Tu peux lire la description de chacun avant ou après ton test.",
    h2Faq: 'Questions fréquentes sur le test',
    toxicLink: 'Relation toxique : les signes à reconnaître, et qui appeler',
    ctaHome: "Retour à l'accueil",
    note: 'Anonyme · Sans inscription · Le test ne remplace pas une thérapie de couple.',
  },
  en: {
    dims: {
      communication: 'How you talk, listen, and approach the topics that cause friction.',
      affection_appreciation: 'The gestures, words and attention that make your partner feel they matter.',
      conflits_reparation: 'What happens during an argument, and above all how you repair afterward.',
      intimite: 'Physical and emotional closeness, desire, and being able to talk about it without embarrassment.',
      confiance_attachement: 'Feeling you can count on your partner, without constant doubt or surveillance.',
      engagement_projet: 'Your shared vision, the decisions you make together, and the future you’re building.',
      soutien_coregulation: 'How you work as a team through hard times and in everyday life.',
    },
    faq: [
      {
        q: 'Is the MyLoveLab couple test free?',
        a: 'Yes. The test is **free, with no sign-up and no credit card**. You get your report right away, at the end of the questions.',
      },
      {
        q: 'How many questions are there?',
        a: 'About fifty, chosen as you answer. Because the test is adaptive, the exact number varies slightly from person to person. Plan on about 15 minutes.',
      },
      {
        q: 'How do we take the test together?',
        a: '**Each of you answers separately**, on your own phone, about the same relationship, then you compare your two reports. It works long distance too, if you don’t live in the same place. You can also take it solo: you get a complete picture of your relationship, seen from where you stand.',
      },
      {
        q: 'Can the test tell me if my relationship will last?',
        a: 'No, and be wary of anyone who promises that. The test shows where you stand on seven dimensions that research links to couple stability, like how you handle conflict or repair after an argument. **It’s a starting snapshot, not a prediction**: what you do with it matters more than the score.',
      },
      {
        q: 'What if my relationship scares me?',
        a: 'If you’re afraid of your partner, or you feel controlled, monitored or put down, **a couple test is not the right tool**, ours included. We wrote a separate page, with nothing to sell, covering the signs to recognize and the numbers to call. In France, call **3919** (free, anonymous) or **17** in immediate danger. Elsewhere, contact your local domestic violence helpline.',
      },
      {
        q: 'What is a relationship profile?',
        a: 'It’s the combination of your attachment style (secure, anxious, avoidant or disorganized) and your dominant relationship pattern (Giver, Protector, Adventurer, Fusional, Independent or Builder). 4 styles × 6 patterns = 24 profiles, each with its strengths and watch points.',
      },
      {
        q: 'What happens after the test?',
        a: 'Your results unlock the MyLoveLab program: **one short session every day**, chosen from your scores, to make progress dimension by dimension. You can also stop at the report.',
      },
      {
        q: 'Does the test replace couples therapy?',
        a: 'No. It’s a tool to understand your relationship and make progress day to day, **not a clinical diagnosis**. If your relationship is going through a serious crisis or you feel unsafe, turn to a professional.',
      },
    ],
    kicker: 'About the test',
    h1: 'The online couple test, to take together, that really measures your relationship',
    answer:
      'A serious online couple test measures the state of a relationship across several dimensions, based on what you actually live, not your first names or zodiac signs. The MyLoveLab test: about fifty adaptive questions, 15 minutes, 7 dimensions scored out of 100, your attachment style and your relationship profile, together or solo, with an immediate result.',
    h2Compare: 'Online couple test: magazine quiz, compatibility calculator, or research-based test?',
    compareIntro:
      'Under the same name, “online couple test,” you find three very different things. Here is how to tell them apart, so you know **what you are really answering**.',
    compareHead: ['', 'Magazine quiz', 'Compatibility calculator', 'MyLoveLab test'],
    compareRows: [
      { label: 'What it measures', cells: ['A fun “couple type”', 'Nothing: names, dates, signs', 'Your view of the relationship, across 7 dimensions'] },
      { label: 'Questions', cells: ['5 to 10, the same for everyone', '2 fields to fill in', 'About fifty, adaptive'] },
      { label: 'Basis', cells: ['None', 'None', 'Gottman, attachment (ECR-R), Johnson, Bodenmann'] },
      { label: 'Result', cells: ['A label', 'A percentage', 'Scores, levels, attachment style, profile, program'] },
      { label: 'As a couple', cells: ['Rarely', 'No', 'Yes, each on your own, then compare'] },
      { label: 'Time', cells: ['2 minutes', '10 seconds', '15 minutes'] },
    ],
    compareNote: 'A magazine quiz is not a lie, it is a game. The problem starts when you take its result for a measurement.',
    intro1:
      'The MyLoveLab test is a couple compatibility test **built on research** in relationship psychology, **not a percentage calculated** from your first names or zodiac signs. In about fifty adaptive questions, roughly 15 minutes, it measures your relationship across **7 dimensions**, identifies **your attachment style** and gives you your relationship profile out of 24. You take it online, **together or solo**, long distance if you don’t live in the same place, **with no sign-up** and anonymously.',
    intro2:
      'Adaptive means **the questions change based on your earlier answers**: if a topic stands out, the test digs deeper; if not, it moves on. That’s how it stays around 15 minutes while still covering the areas that really matter for your relationship. You can **pause at any time** and pick up where you left off.',
    ctaStart: 'Start the test',
    ctaProgramme: 'See the program',
    h2How: 'Test your relationship online, together or solo: how it works',
    how: 'Everything happens online, on your phone or computer, with nothing to download. Together, **each of you answers separately**, about the same relationship, then you compare your two reports. That’s often where it gets interesting, because you see **different strengths and different blind spots**. Solo, you already get **a complete picture** of your relationship, seen from where you stand. And if you live long distance, nothing changes: the test **adapts to couples who don’t see each other every day**.',
    h2Dims: 'The 7 dimensions measured',
    dimsIntro:
      'Each dimension gets **a score out of 100 and a level**: fragile, needs strengthening, solid or excellent. That’s what lets the program suggest starting with the dimension that needs it most, **not a generic catalog**.',
    dimsLink: 'Understand each dimension in detail',
    h2End: 'What you get at the end',
    endItems: [
      'A **global score out of 100** and a detailed score for each dimension.',
      'Your **attachment style**, secure, anxious, avoidant or disorganized, measured with the ECR-R scale.',
      'Your **top 3 relationship profiles** out of 24, with your main profile in detail.',
      'Your **strengths**, your **blind spots** and your level on each dimension.',
      'Access to the **guided program**, personalized from these results.',
    ],
    h2Research: 'A test based on research, not a percentage calculator',
    research1:
      'On Google, “couple compatibility test” mostly returns calculators: two first names, two birth dates, a percentage. **That’s a game, not a measurement**. Here, each question is about **an observable behavior**: what you do when tension rises, how you repair afterward, what makes you feel loved. And each dimension draws on **published research**: Gottman for conflict, the ECR-R scale for attachment, Bodenmann for support.',
    research2:
      '**The score is not a verdict** on your relationship. It’s **a snapshot of where you are**, across seven separate areas, so you know where to start. And because the test is based on research, we also say where its limits are: **it doesn’t predict whether a couple will last**, and its score hasn’t been statistically validated yet, which we explain on the method page.',
    h2Built: 'How this test is built',
    built:
      'The test rests on **three pillars of couple psychology**. **The Gottman method** for communication and conflict: more than 50 years of observing couples, the four horsemen, repair attempts, complemented by the work of Joel et al. (PNAS, 2020) on predictors of relationship quality. **Attachment theory**, from Bowlby and Ainsworth to Hazan and Shaver, with the ECR-R scale (Fraley, Waller and Brennan, 2000) to measure your style, and Sue Johnson’s EFT approach to repairing the bond. Finally, Gary Chapman’s 5 love languages, Sternberg’s triangular theory, Esther Perel’s responsive desire model and Bodenmann’s dyadic coping for **affection, intimacy and mutual support**.',
    builtLink: 'Read the full method and references',
    h2Profiles: 'The 24 relationship profiles',
    profilesIntro:
      'Each profile combines **an attachment style and a relationship pattern**. You can read the description of each one before or after your test.',
    h2Faq: 'Frequently asked questions about the test',
    toxicLink: 'Toxic relationship: the signs to recognize, and who to call',
    ctaHome: 'Back to home',
    note: 'Anonymous · No sign-up · The test does not replace couples therapy.',
  },
};

export function TestSeoContent({ locale = 'fr' }: { locale?: Locale }) {
  const s = pick(STR, locale);
  const { profiles, dimensionFullLabels } = getQuizData(locale);
  const p =(path: string) => localePath(locale, path);
  const linkClass = 'text-[#E63E5C] font-medium hover:underline';

  return (
    <SeoSection id="a-propos-du-test">
      <div className="space-y-5">
        <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E63E5C]">
          {s.kicker}
        </span>
        <SeoH1>{s.h1}</SeoH1>
        <p className="text-[17px] leading-relaxed text-[#2A2A2A] bg-white rounded-2xl p-5 border border-black/5">
          {s.answer}
        </p>
        <SeoP>
          <SeoRich text={s.intro1} />
        </SeoP>
        <SeoP>
          <SeoRich text={s.intro2} />
        </SeoP>
        <SeoCta href="#top" label={s.ctaStart} secondaryHref={p('/programme')} secondaryLabel={s.ctaProgramme} />
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2How}</SeoH2>
        <SeoP>
          <SeoRich text={s.how} />
        </SeoP>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Compare}</SeoH2>
        <SeoP>
          <SeoRich text={s.compareIntro} />
        </SeoP>
        {/* Petit écran : une carte par ligne, la colonne MyLoveLab en dernier et en évidence. */}
        <ul className="sm:hidden space-y-3">
          {s.compareRows.map((row) => (
            <li key={row.label} className="rounded-2xl border border-black/5 bg-white p-4">
              <p className="font-semibold text-[15px] text-[#2A2A2A]">{row.label}</p>
              <dl className="mt-2 space-y-1.5 text-[14px] leading-snug">
                {row.cells.map((c, i) => (
                  <div key={i} className="flex gap-2">
                    <dt className={`shrink-0 w-[9.5rem] ${i === 2 ? 'text-[#E63E5C] font-semibold' : 'text-[#9A9088]'}`}>
                      {s.compareHead[i + 1]}
                    </dt>
                    <dd className={i === 2 ? 'text-[#2A2A2A] font-medium' : 'text-[#5A5A5A]'}>{c}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <div className="hidden sm:block overflow-x-auto rounded-2xl border border-black/5 bg-white">
          <table className="w-full text-[14px] leading-snug">
            <thead>
              <tr className="bg-[#FFEEF1] text-left">
                {s.compareHead.map((h, i) => (
                  <th key={i} scope="col" className={`px-4 py-3 font-semibold ${i === 3 ? 'text-[#E63E5C]' : 'text-[#2A2A2A]'}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.compareRows.map((row) => (
                <tr key={row.label} className="border-t border-black/5 align-top">
                  <th scope="row" className="px-4 py-3 font-semibold text-[#2A2A2A] whitespace-nowrap">
                    {row.label}
                  </th>
                  {row.cells.map((c, i) => (
                    <td key={i} className={`px-4 py-3 ${i === 2 ? 'text-[#2A2A2A] font-medium' : 'text-[#5A5A5A]'}`}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[14px] text-[#9A9088]">{s.compareNote}</p>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Dims}</SeoH2>
        <SeoP>
          <SeoRich text={s.dimsIntro} />
        </SeoP>
        <SeoList items={DIMENSION_IDS.map((id) => ({ title: dimensionFullLabels[id], text: s.dims[id] }))} />
        <p className="text-[15px]">
          <Link href={p('/dimensions')} className={linkClass}>
            {s.dimsLink}
          </Link>
        </p>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2End}</SeoH2>
        <ul className="space-y-2 text-[16px] leading-relaxed text-[#5A5A5A] list-disc pl-5">
          {s.endItems.map((item) => (
            <li key={item}>
              <SeoRich text={item} />
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Research}</SeoH2>
        <SeoP>
          <SeoRich text={s.research1} />
        </SeoP>
        <SeoP>
          <SeoRich text={s.research2} />
        </SeoP>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Built}</SeoH2>
        <SeoP>
          <SeoRich text={s.built} />
        </SeoP>
        <p className="text-[15px]">
          <Link href={p('/methode')} className={linkClass}>
            {s.builtLink}
          </Link>
        </p>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Profiles}</SeoH2>
        <SeoP>
          <SeoRich text={s.profilesIntro} />
        </SeoP>
        <ul className="flex flex-wrap gap-2">
          {profiles.map((pr) => (
            <li key={pr.id}>
              <Link
                href={p(`/test/portrait/${pr.id}`)}
                className="inline-flex items-center px-3.5 py-2 rounded-full bg-white border border-black/10 text-[13.5px] font-medium hover:border-[#E63E5C] hover:text-[#E63E5C] transition-colors"
              >
                {pr.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-5">
        <SeoH2>{s.h2Faq}</SeoH2>
        <SeoFaq items={s.faq} />
        <p className="text-[15px]">
          <Link href={p('/relation-toxique')} className={linkClass}>
            {s.toxicLink}
          </Link>
        </p>
      </div>

      <div className="space-y-4">
        <SeoCta href="#top" label={s.ctaStart} secondaryHref={p('/')} secondaryLabel={s.ctaHome} />
        <p className="text-[13px] text-[#9A9088]">{s.note}</p>
      </div>
    </SeoSection>
  );
}
