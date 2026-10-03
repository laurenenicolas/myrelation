import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

const PATH = '/methode';

const META = {
  fr: {
    title: 'La méthode : Gottman, attachement, Sue Johnson',
    description:
      'Sur quoi reposent le test et le programme : recherche de Gottman, théorie de l’attachement (ECR-R), thérapie centrée sur les émotions de Sue Johnson.',
  },
  en: {
    title: 'The method: Gottman, attachment, Sue Johnson',
    description:
      'What the test and the program are built on: Gottman’s research, attachment theory (ECR-R) and Sue Johnson’s emotionally focused therapy.',
  },
};

/**
 * Textes de la page. Les tableaux marqués « alternés » alternent texte normal
 * (indices pairs) et texte en gras (indices impairs) ; ils commencent et finissent
 * par un texte normal (éventuellement vide).
 */
const STR = {
  fr: {
    back: 'Retour à l’accueil',
    crumb: 'La méthode',
    kicker: 'La méthode',
    h1: 'La méthode MyLoveLab : sur quoi reposent le test et le programme',
    intro: [
      '',
      'MyLoveLab n’est pas une étude scientifique',
      ', et on ne veut pas le faire croire. C’est un outil construit à partir de ',
      'ce que la recherche en psychologie du couple a établi de plus solide',
      ' depuis cinquante ans, réorganisé pour être utilisable en 15 minutes de test et 8 minutes par jour. Cette page explique d’où vient chaque brique, et ',
      'où s’arrêtent nos prétentions',
      '.',
    ],
    authA: 'Chaque auteur cité ici a sa page dans la section ',
    authLink1: 'La recherche',
    authB: ' : son parcours, ses concepts, ce que ses études montrent vraiment, leurs limites, et comment on s’en sert. La ',
    authLink2: 'bibliographie complète',
    authC: ' y est aussi.',
    h2p1: 'Pilier 1 : la communication et les conflits, avec Gottman',
    p1: [
      'John Gottman et Robert Levenson observent des couples depuis les années 1970, soit plus de cinquante ans, en laboratoire et sur la durée. De ces observations sont sortis les repères que MyLoveLab utilise pour les dimensions communication et conflits : ',
      'les quatre cavaliers',
      ' (la critique, le mépris, la défensive et le retrait), ',
      'les tentatives de réparation',
      ' pendant une dispute, le ratio entre interactions positives et négatives, et la « maison de la relation ». Leurs études longitudinales ont montré que ces schémas d’interaction sont ',
      'fortement liés à la stabilité du couple',
      ' sur dix ans et plus.',
    ],
    p1b: [
      'On complète avec le travail de Samantha Joel et de ses collègues, publié en 2020 dans PNAS : une analyse par apprentissage automatique de 43 études longitudinales, soit 11 196 couples, pour identifier ',
      'ce qui prédit le mieux la qualité d’une relation',
      '. Ce sont ces travaux qui expliquent les « 11 196 couples » affichés sur la page d’accueil ; les « 50 ans de recherche » renvoient, eux, aux observations de Gottman commencées dans les années 1970. Leur résultat le plus utile pour nous : ce qu’une personne perçoit de l’engagement, de l’appréciation et de la satisfaction de son ou sa partenaire ',
      'compte plus que ses propres traits de personnalité',
      '.',
    ],
    h2p2: 'Pilier 2 : l’attachement et la sécurité',
    p2: [
      'La théorie de l’attachement vient de John Bowlby, puis de Mary Ainsworth qui a décrit les premiers styles chez l’enfant. Cindy Hazan et Phillip Shaver l’ont ',
      'étendue au couple adulte',
      ' en 1987, et c’est aujourd’hui ',
      'l’un des cadres les mieux documentés',
      ' pour comprendre comment on réagit à la proximité, à la distance et à l’insécurité dans une relation.',
    ],
    p2b: [
      'Pour mesurer ton style, le test s’inspire de l’échelle ECR-R (Fraley, Waller et Brennan, 2000, d’après Brennan, Clark et Shaver, 1998), l’outil de référence pour situer une personne sur ',
      'deux axes : l’anxiété d’abandon et l’évitement de l’intimité',
      '. Le croisement de ces deux axes donne les quatre styles utilisés dans ton rapport : sécure, anxieux, évitant, désorganisé. Attention, le test MyLoveLab ',
      'n’est pas l’ECR-R lui-même',
      ', il en reprend la logique dans un format plus court.',
    ],
    p2c: [
      'Pour le programme, la dimension attachement s’appuie sur la thérapie centrée sur les émotions de Sue Johnson, la méthode de thérapie de couple ',
      'la plus évaluée à ce jour',
      ', ainsi que sur les synthèses de Mikulincer et Shaver et sur le livre grand public de Levine et Heller, ',
    ],
    p2cEm: 'Attached',
    p2cEnd: ', pour les combinaisons de styles en couple.',
    h2p3: 'Pilier 3 : les langages d’amour, l’intimité et le soutien',
    p3: [
      'Les cinq langages de l’amour de Gary Chapman servent de grille à la dimension du même nom. C’est ',
      'un modèle populaire plus qu’un modèle validé statistiquement',
      ', et on le présente comme tel : ',
      'un vocabulaire utile',
      ' pour repérer ce qui touche vraiment l’autre, pas une loi.',
    ],
    p3b: [
      'Pour l’intimité et le désir, le programme s’appuie sur le modèle du ',
      'désir réactif',
      ' de Rosemary Basson, qui a montré que le désir arrive souvent après la stimulation et non avant, sur les travaux d’Esther Perel sur ',
      'la tension entre sécurité et désir',
      ', sur le modèle du double contrôle décrit par Emily Nagoski, et sur la notion de différenciation de David Schnarch. La théorie triangulaire de Sternberg donne les trois composantes qu’on suit : ',
      'intimité, passion, engagement',
      '.',
    ],
    p3c: [
      'Pour le soutien mutuel, on utilise le coping dyadique de Guy Bodenmann : ',
      'la manière dont un couple fait face au stress ensemble',
      ', et pas seulement chacun de son côté.',
    ],
    h2test: 'Comment le test est construit',
    t1: [
      '',
      'Une cinquantaine de questions adaptatives',
      ', réparties sur sept dimensions, les mêmes que dans le programme : communication et écoute, langages d’amour, gestion des conflits, intimité et désir, attachement et sécurité, projet commun, confiance et soutien. Adaptatif veut dire que les questions changent selon tes réponses précédentes, pour creuser là où ça compte et passer vite là où tout va bien. Chaque dimension reçoit ',
      'un score sur 100',
      '.',
    ],
    t2: [
      'Les 24 portraits relationnels croisent ton style d’attachement (quatre styles) et ton pattern relationnel dominant (six patterns : Donneur, Protecteur, Aventurier, Fusionnel, Indépendant, Bâtisseur). Les portraits sont un outil de lecture pour te reconnaître et parler de ta relation, ',
      'pas une catégorie scientifique',
      '. Chacun passe le test de son côté, et il repose sur ce que tu déclares : ',
      'il mesure ton regard sur ta relation',
      ', pas la relation elle-même. Si ton ou ta partenaire le passe aussi, vous comparez vos deux rapports.',
    ],
    h2prog: 'Comment le programme est construit',
    g1: [
      '',
      'Sept dimensions, dix niveaux chacune',
      '. Chaque niveau suit trois phases, comprendre, pratiquer, co-créer, et se termine par un quiz de validation. Une session dure ',
      'environ 8 minutes',
      ' : une capsule qui explique une idée issue des travaux ci-dessus, quelques questions pour te situer, un exercice ou une action à tester à deux dans la journée, un engagement. Chaque niveau cite ses sources dans son contenu.',
    ],
    g2: [
      'Le programme a aussi des garde-fous. ',
      'Certaines situations ne relèvent pas d’un exercice de couple',
      ' : quand des réponses évoquent de la violence, du contrôle ou un danger, le programme le dit clairement et renvoie vers les bonnes ressources, dont ',
      'le 3919',
      '.',
    ],
    h2lim: 'Nos limites',
    l1: [
      'MyLoveLab ne remplace pas une thérapie de couple ni un suivi individuel. ',
      'Le score n’a pas encore été validé statistiquement',
      ' sur un large échantillon : c’est un objectif, pas un acquis, et on le dira le jour où ce sera fait. Ce que tu obtiens est ',
      'un point de départ sérieux',
      ' pour comprendre ta relation et agir, pas un verdict.',
    ],
    h2refs: 'Références',
    ctaTest: 'Passer le test de couple en ligne',
    ctaProg: 'Découvrir le programme',
  },
  en: {
    back: 'Back to home',
    crumb: 'The method',
    kicker: 'The method',
    h1: 'The MyLoveLab method: what the test and the program are built on',
    intro: [
      '',
      'MyLoveLab is not a scientific study',
      ', and we don’t want to suggest it is. It’s a tool built on ',
      'the most solid findings in couple psychology',
      ' of the past fifty years, reorganized so you can use it in a 15-minute test and 8 minutes a day. This page explains where each piece comes from, and ',
      'where our claims stop',
      '.',
    ],
    authA: 'Every author cited here has a page in the ',
    authLink1: 'The research',
    authB: ' section: their background, their concepts, what their studies really show, their limits, and how we use them. The ',
    authLink2: 'complete bibliography',
    authC: ' is there too.',
    h2p1: 'Pillar 1: communication and conflict, with Gottman',
    p1: [
      'John Gottman and Robert Levenson have been observing couples since the 1970s, more than fifty years, in the lab and over time. The benchmarks MyLoveLab uses for the Communication and Conflict management dimensions come from those observations: ',
      'the four horsemen',
      ' (criticism, contempt, defensiveness and stonewalling), ',
      'repair attempts',
      ' during an argument, the ratio of positive to negative interactions, and the “sound relationship house.” Their longitudinal studies showed that these interaction patterns are ',
      'strongly linked to couple stability',
      ' over ten years and more.',
    ],
    p1b: [
      'We add the work of Samantha Joel and her colleagues, published in 2020 in PNAS: a machine learning analysis of 43 longitudinal studies, 11,196 couples in all, to identify ',
      'what best predicts relationship quality',
      '. That work is where the “11,196 couples” on the home page comes from. The “50 years of research” refers to Gottman’s observations, which began in the 1970s. Their most useful finding for us: what a person perceives about their partner’s commitment, appreciation and satisfaction ',
      'matters more than their own personality traits',
      '.',
    ],
    h2p2: 'Pillar 2: attachment and security',
    p2: [
      'Attachment theory comes from John Bowlby, then Mary Ainsworth, who described the first styles in children. Cindy Hazan and Phillip Shaver ',
      'extended it to adult couples',
      ' in 1987, and today it is ',
      'one of the best-documented frameworks',
      ' for understanding how you react to closeness, distance and insecurity in a relationship.',
    ],
    p2b: [
      'To measure your style, the test draws on the ECR-R scale (Fraley, Waller and Brennan, 2000, based on Brennan, Clark and Shaver, 1998), the reference tool for placing a person on ',
      'two axes: anxiety about abandonment and avoidance of intimacy',
      '. Crossing these two axes gives the four styles used in your report: secure, anxious, avoidant, disorganized. Note that the MyLoveLab test ',
      'is not the ECR-R itself',
      '. It borrows its logic in a shorter format.',
    ],
    p2c: [
      'For the program, the Attachment and security dimension draws on Sue Johnson’s emotionally focused therapy, the couples therapy method ',
      'most thoroughly evaluated to date',
      ', along with the syntheses by Mikulincer and Shaver and the popular book by Levine and Heller, ',
    ],
    p2cEm: 'Attached',
    p2cEnd: ', for the combinations of styles in couples.',
    h2p3: 'Pillar 3: love languages, intimacy and support',
    p3: [
      'Gary Chapman’s 5 love languages are the framework for the Love languages dimension. It is ',
      'a popular model more than a statistically validated one',
      ', and we present it as such: ',
      'a useful vocabulary',
      ' for spotting what really reaches the other person, not a law.',
    ],
    p3b: [
      'For intimacy and desire, the program draws on Rosemary Basson’s model of ',
      'responsive desire',
      ', which showed that desire often comes after stimulation, not before, on Esther Perel’s work on ',
      'the tension between security and desire',
      ', on the dual control model described by Emily Nagoski, and on David Schnarch’s notion of differentiation. Sternberg’s triangular theory gives the three components we track: ',
      'intimacy, passion, commitment',
      '.',
    ],
    p3c: [
      'For mutual support, we use Guy Bodenmann’s dyadic coping: ',
      'the way a couple handles stress together',
      ', and not just each on their own.',
    ],
    h2test: 'How the test is built',
    t1: [
      '',
      'About fifty adaptive questions',
      ', spread across seven dimensions, the same ones as in the program: Communication and listening, Love languages, Conflict management, Intimacy and desire, Attachment and security, Shared project, Trust and support. Adaptive means the questions change based on your earlier answers, so they dig where it matters and move quickly where things are going well. Each dimension gets ',
      'a score out of 100',
      '.',
    ],
    t2: [
      'The 24 relationship profiles cross your attachment style (four styles) with your dominant relationship pattern (six patterns: Giver, Protector, Adventurer, Fusional, Independent, Builder). The profiles are a tool for recognizing yourself and talking about your relationship, ',
      'not a scientific category',
      '. Each person takes the test on their own, and it rests on what you report: ',
      'it measures your view of your relationship',
      ', not the relationship itself. If your partner takes it too, you compare your two reports.',
    ],
    h2prog: 'How the program is built',
    g1: [
      '',
      'Seven dimensions, ten levels each',
      '. Each level follows three phases: understand, practice, co-create. It ends with a validation quiz. A session lasts ',
      'about 8 minutes',
      ': a short lesson explaining an idea from the work above, a few questions to place yourself, an exercise or action to try together during the day, and a commitment. Each level cites its sources in its content.',
    ],
    g2: [
      'The program also has safeguards. ',
      'Some situations are not a matter for a couple exercise',
      ': when answers point to violence, control or danger, the program says so clearly and points you to the right resources, including ',
      '3919 in France',
      ' (or your local domestic violence helpline elsewhere).',
    ],
    h2lim: 'Our limits',
    l1: [
      'MyLoveLab doesn’t replace couples therapy or individual counseling. ',
      'The score has not yet been statistically validated',
      ' on a large sample. That’s a goal, not something we’ve achieved, and we’ll say so the day we have. What you get is ',
      'a serious starting point',
      ' for understanding your relationship and acting on it, not a verdict.',
    ],
    h2refs: 'References',
    ctaTest: 'Take the online couple test',
    ctaProg: 'Discover the program',
  },
};

/** Références citées, dans l’ordre de la page. Une seule source de vérité pour le texte et le JSON-LD. Elles ne se traduisent pas. */
const REFERENCES = [
  { id: 'gottman-1999', text: 'Gottman, J. M. & Silver, N. (1999). The Seven Principles for Making Marriage Work. Crown. Traduit sous le titre Les couples heureux ont leurs secrets.' },
  { id: 'gottman-levenson-2000', text: 'Gottman, J. M. & Levenson, R. W. (2000). The timing of divorce: Predicting when a couple will divorce over a 14-year period. Journal of Marriage and Family, 62(3), 737-745.' },
  { id: 'joel-2020', text: 'Joel, S. et al. (2020). Machine learning uncovers the most robust self-report predictors of relationship quality across 43 longitudinal couples studies. PNAS, 117(32), 19061-19071.' },
  { id: 'bowlby-1969', text: 'Bowlby, J. (1969). Attachment and Loss, vol. 1 : Attachment. Basic Books.' },
  { id: 'ainsworth-1978', text: 'Ainsworth, M. D. S., Blehar, M. C., Waters, E. & Wall, S. (1978). Patterns of Attachment. Erlbaum.' },
  { id: 'hazan-shaver-1987', text: 'Hazan, C. & Shaver, P. (1987). Romantic love conceptualized as an attachment process. Journal of Personality and Social Psychology, 52(3), 511-524.' },
  { id: 'brennan-1998', text: 'Brennan, K. A., Clark, C. L. & Shaver, P. R. (1998). Self-report measurement of adult attachment: An integrative overview. In Attachment Theory and Close Relationships. Guilford.' },
  { id: 'fraley-2000', text: 'Fraley, R. C., Waller, N. G. & Brennan, K. A. (2000). An item response theory analysis of self-report measures of adult attachment. Journal of Personality and Social Psychology, 78(2), 350-365.' },
  { id: 'mikulincer-shaver-2007', text: 'Mikulincer, M. & Shaver, P. R. (2007). Attachment in Adulthood: Structure, Dynamics, and Change. Guilford.' },
  { id: 'levine-heller-2010', text: 'Levine, A. & Heller, R. (2010). Attached. TarcherPerigee.' },
  { id: 'johnson-2008', text: 'Johnson, S. M. (2008). Hold Me Tight. Little, Brown. Traduit sous le titre Serre-moi fort.' },
  { id: 'chapman-1992', text: 'Chapman, G. (1992). The 5 Love Languages. Northfield. Traduit sous le titre Les 5 langages de l’amour.' },
  { id: 'sternberg-1986', text: 'Sternberg, R. J. (1986). A triangular theory of love. Psychological Review, 93(2), 119-135.' },
  { id: 'basson-2000', text: 'Basson, R. (2000). The female sexual response: A different model. Journal of Sex & Marital Therapy, 26(1), 51-65.' },
  { id: 'perel-2006', text: 'Perel, E. (2006). Mating in Captivity. Harper. Traduit sous le titre L’intelligence érotique.' },
  { id: 'nagoski-2015', text: 'Nagoski, E. (2015). Come As You Are. Simon & Schuster.' },
  { id: 'schnarch-1997', text: 'Schnarch, D. (1997). Passionate Marriage. Norton.' },
  { id: 'bodenmann-2005', text: 'Bodenmann, G. (2005). Dyadic coping and its significance for marital functioning. In Couples Coping with Stress. APA.' },
];

/** Tableau alterné : indices pairs en texte normal, impairs en gras. */
function alt(parts: string[]) {
  return parts.map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const m = pick(META, locale);
  return {
    title: m.title,
    description: m.description,
    alternates: alternatesFor(locale, PATH),
    openGraph: { title: m.title, description: m.description, url: localePath(locale, PATH) },
    twitter: { title: m.title, description: m.description },
  };
}

export default async function MethodePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const m = pick(META, locale);
  const p = (path: string) => localePath(locale, path);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: m.title,
    url: `https://www.mylovelab.fr${p(PATH)}`,
    inLanguage: langTag(locale),
    description: m.description,
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: 'https://www.mylovelab.fr' },
    citation: REFERENCES.map((r) => ({ '@type': 'CreativeWork', name: r.text })),
  };
  const breadcrumb = breadcrumbJsonLd([{ name: s.crumb, path: PATH }], locale);

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <Link href={p('/')} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-8">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          {s.back}
        </Link>

        <span className="kicker-small">{s.kicker}</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-8 text-balance">{s.h1}</h1>

        <article className="prose-mll">
          <p>{alt(s.intro)}</p>
          <p>
            {s.authA}<Link href={p('/recherche')}>{s.authLink1}</Link>{s.authB}<Link href={p('/recherche#biblio')}>{s.authLink2}</Link>{s.authC}
          </p>

          <h2>{s.h2p1}</h2>
          <p>{alt(s.p1)}</p>
          <p>{alt(s.p1b)}</p>

          <h2>{s.h2p2}</h2>
          <p>{alt(s.p2)}</p>
          <p>{alt(s.p2b)}</p>
          <p>
            {alt(s.p2c)}<em>{s.p2cEm}</em>{s.p2cEnd}
          </p>

          <h2>{s.h2p3}</h2>
          <p>{alt(s.p3)}</p>
          <p>{alt(s.p3b)}</p>
          <p>{alt(s.p3c)}</p>

          <h2>{s.h2test}</h2>
          <p>{alt(s.t1)}</p>
          <p>{alt(s.t2)}</p>

          <h2>{s.h2prog}</h2>
          <p>{alt(s.g1)}</p>
          <p>{alt(s.g2)}</p>

          <h2>{s.h2lim}</h2>
          <p>{alt(s.l1)}</p>

          <h2>{s.h2refs}</h2>
          <ol className="references">
            {REFERENCES.map((r) => (
              <li key={r.id}>{r.text}</li>
            ))}
          </ol>
        </article>

        <div className="mt-12 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.ctaTest}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href={p('/programme')} className="contact-instagram">{s.ctaProg}</Link>
        </div>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
