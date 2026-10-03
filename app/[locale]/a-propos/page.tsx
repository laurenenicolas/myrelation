import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

const PATH = '/a-propos';

const META = {
  fr: {
    title: 'Qui est derrière MyLoveLab',
    description:
      'Laurène et Jules, en couple depuis sept ans. Pourquoi on a construit un test de couple sérieux et un programme pour avancer à deux.',
  },
  en: {
    title: 'Who is behind MyLoveLab',
    description:
      'Laurène and Jules, together for seven years. Why we built a serious couple test and a program to move forward as a couple.',
  },
};

const STR = {
  fr: {
    back: 'Retour à l’accueil',
    kicker: 'À propos',
    h1: 'Qui est derrière MyLoveLab',
    p1: 'MyLoveLab, c’est Laurène et Jules. On est en couple depuis sept ans. Sept ans de hauts, de bas, et de moments où ça a bien failli s’arrêter pour de bon.',
    p2a: 'On s’est mis ensemble au lycée, et on vit encore aujourd’hui une relation à distance. Concrètement, ça veut dire pas de moyens pour se payer un thérapeute de couple, une distance qui complique encore plus l’idée d’en voir un à deux, et surtout ',
    p2b: 'tout ce qui bloque avant même de pousser la porte',
    p2c: ' : la peur d’être jugés, le sentiment que « ce n’est pas si grave », et le fait de ne pas savoir par où commencer.',
    p3a: 'Alors ',
    p3b: 'on a appris par nous-mêmes',
    p3c: '. On a lu, beaucoup. On a essayé des choses à deux, on s’est trompés, on a recommencé. Et à force, on a compris pas mal de choses sur ce qui fait tenir un couple, et sur ce qui l’use sans qu’on s’en rende compte.',
    p4: 'Autour de nous, on voyait la même chose : des couples de notre génération qui tiennent de moins en moins, des amis qui traversaient exactement ce qu’on avait traversé, et qui n’avaient pas plus accès à de l’aide que nous.',
    p5a: 'MyLoveLab est né de là',
    p5b: '. D’abord pour nous, pour mettre des mots et une méthode sur ce qu’on avait appris. Puis pour les gens qu’on connaît. Puis pour tout le monde, parce qu’aller voir un thérapeute n’est pas évident, pour toutes les raisons qu’on a vécues nous-mêmes. C’est quelque chose qui nous tient vraiment à cœur.',
    h2a: 'Ce qu’on a voulu construire',
    p6a: 'Un ',
    p6link: 'test de couple',
    p6b: ' ',
    p6c: 'qui ne soit pas un quiz de magazine',
    p6d: ' : 15 minutes, des questions qui s’adaptent à tes réponses, et un rapport construit à partir de la recherche en psychologie du couple, celle de Gottman, de Bowlby, de Sue Johnson, dont on explique les sources sur la page ',
    p6link2: 'méthode',
    p6e: '.',
    p7a: 'Et derrière, un ',
    p7link: 'programme',
    p7b: ' pour avancer vraiment : une session courte par jour, des exercices concrets à tester à deux, dimension par dimension. Parce qu’un diagnostic seul ne change rien. ',
    p7c: 'C’est ce qu’on fait après qui compte',
    p7d: ', et c’est ce qui nous a manqué.',
    p8a: 'Tout ça de manière anonyme, sans inscription pour le test, et pensé pour ',
    p8b: 'tous les couples',
    p8c: ', quelles que soient l’orientation et l’identité de genre.',
    h2b: 'Nous écrire',
    p9a: 'On répond à chaque message. Par la ',
    p9link: 'page contact',
    p9b: ', par mail à ',
    p9c: ', ou sur ',
    cta: 'Faire le test de couple en ligne',
    founder: 'Cofondatrice',
    founderM: 'Cofondateur',
  },
  en: {
    back: 'Back to home',
    kicker: 'About',
    h1: 'Who is behind MyLoveLab',
    p1: 'MyLoveLab is Laurène and Jules. We’ve been a couple for seven years. Seven years of highs, lows, and moments when it very nearly ended for good.',
    p2a: 'We got together in high school, and we’re still in a long-distance relationship today. In practice, that means no money for a couples therapist, a distance that makes seeing one together even harder, and above all ',
    p2b: 'everything that gets in the way before you even reach the door',
    p2c: ': the fear of being judged, the feeling that “it’s not that bad,” and not knowing where to start.',
    p3a: 'So ',
    p3b: 'we taught ourselves',
    p3c: '. We read, a lot. We tried things together, got it wrong, started again. And over time, we understood quite a bit about what holds a couple together, and what wears it down without anyone noticing.',
    p4: 'Around us, we saw the same thing: couples our age holding together less and less, friends going through exactly what we had gone through, with no more access to help than we had.',
    p5a: 'That’s where MyLoveLab comes from',
    p5b: '. First for us, to put words and a method on what we had learned. Then for the people we know. Then for everyone, because seeing a therapist isn’t easy, for all the reasons we lived ourselves. It’s something we truly care about.',
    h2a: 'What we wanted to build',
    p6a: 'A ',
    p6link: 'couple test',
    p6b: ' ',
    p6c: 'that isn’t a magazine quiz',
    p6d: ': 15 minutes, questions that adapt to your answers, and a report built on research in couple psychology, from Gottman, Bowlby and Sue Johnson, with sources explained on the ',
    p6link2: 'method',
    p6e: ' page.',
    p7a: 'And behind it, a ',
    p7link: 'program',
    p7b: ' to actually move forward: one short session a day, concrete exercises to try together, dimension by dimension. Because a diagnosis on its own changes nothing. ',
    p7c: 'What you do next is what counts',
    p7d: ', and that’s what we were missing.',
    p8a: 'All of it anonymous, with no sign-up for the test, and designed for ',
    p8b: 'every couple',
    p8c: ', whatever your orientation or gender identity.',
    h2b: 'Write to us',
    p9a: 'We answer every message. Through the ',
    p9link: 'contact page',
    p9b: ', by email at ',
    p9c: ', or on ',
    cta: 'Take the online couple test',
    founder: 'Co-founder',
    founderM: 'Co-founder',
  },
};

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

export default async function AProposPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const m = pick(META, locale);
  const p = (path: string) => localePath(locale, path);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: m.title,
    url: `https://www.mylovelab.fr${p(PATH)}`,
    inLanguage: langTag(locale),
    mainEntity: {
      '@type': 'Organization',
      name: 'MyLoveLab',
      url: 'https://www.mylovelab.fr',
      founder: [
        { '@type': 'Person', name: 'Laurène', jobTitle: s.founder },
        { '@type': 'Person', name: 'Jules', jobTitle: s.founderM },
      ],
    },
  };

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
          <p>{s.p1}</p>
          <p>
            {s.p2a}<strong>{s.p2b}</strong>{s.p2c}
          </p>
          <p>
            {s.p3a}<strong>{s.p3b}</strong>{s.p3c}
          </p>
          <p>{s.p4}</p>
          <p>
            <strong>{s.p5a}</strong>{s.p5b}
          </p>

          <h2>{s.h2a}</h2>
          <p>
            {s.p6a}<Link href={p('/test')}>{s.p6link}</Link>{s.p6b}<strong>{s.p6c}</strong>{s.p6d}<Link href={p('/methode')}>{s.p6link2}</Link>{s.p6e}
          </p>
          <p>
            {s.p7a}<Link href={p('/programme')}>{s.p7link}</Link>{s.p7b}<strong>{s.p7c}</strong>{s.p7d}
          </p>
          <p>
            {s.p8a}<strong>{s.p8b}</strong>{s.p8c}
          </p>

          <h2>{s.h2b}</h2>
          <p>
            {s.p9a}<Link href={p('/contact')}>{s.p9link}</Link>{s.p9b}<a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>{s.p9c}<a href="https://instagram.com/mylovelab.co" target="_blank" rel="noopener noreferrer">Instagram</a>.
          </p>
        </article>

        <div className="mt-12">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.cta}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
        </div>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={jsonLd} />
    </div>
  );
}
