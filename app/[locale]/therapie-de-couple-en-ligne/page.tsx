import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { SeoFaq, type FaqItem } from '../../../components/seo/SeoSection';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

/**
 * Page guide « thérapie de couple en ligne » : ce qui existe, combien ça
 * coûte, comment choisir, et ce qu'on peut faire par soi-même. MyLoveLab
 * n'est pas une thérapie et la page le dit ; elle se positionne comme ce
 * qu'on peut faire avant, ou en attendant.
 * Prix, remboursement, titres protégés : tout est français, la version
 * anglaise garde les noms français et précise que c'est le système français.
 */

const PATH = '/therapie-de-couple-en-ligne';

const META = {
  fr: {
    title: 'Thérapie de couple en ligne : le guide honnête',
    description:
      'Thérapie de couple en ligne, en visio ou à faire soi-même : ce qui existe, les prix, comment choisir, et ce qu’on peut faire seul·e en attendant.',
  },
  en: {
    title: 'Online couples therapy: an honest guide',
    description:
      'Online couples therapy, by video or do-it-yourself: what exists, the prices, how to choose, and what you can do on your own in the meantime.',
  },
};

const base = 'https://www.mylovelab.fr';

/**
 * Textes de la page. Les tableaux alternent texte normal (indices pairs) et
 * texte en gras (indices impairs) ; ils commencent et finissent par un texte
 * normal (éventuellement vide).
 */
const STR = {
  fr: {
    navLabel: 'Fil d\'Ariane',
    home: 'Accueil',
    crumb: 'Thérapie de couple en ligne',
    kicker: 'Le guide',
    h1: 'Thérapie de couple en ligne : ce qui existe vraiment, et ce qu’on peut faire par soi-même',
    lead: 'Tu tapes « thérapie de couple en ligne » parce que consulter en cabinet coûte cher, que c’est loin, que vous n’avez pas les mêmes horaires, ou que pousser une porte à deux est déjà une épreuve. Voici les options qui existent, ce qu’elles coûtent, comment choisir, et ce qu’on peut faire seul·e ou à deux sans thérapeute, en attendant ou à la place.',
    h2what: 'Ce qu’on appelle « thérapie de couple en ligne »',
    what: [
      'Sous cette expression, on trouve trois choses très différentes. ',
      'La thérapie de couple en visio',
      ' : un vrai thérapeute, une vraie séance, simplement à distance, chacun devant son écran ou les deux côte à côte. ',
      'Le coaching de couple en ligne',
      ' : un accompagnement plus court, orienté objectifs, par une personne dont le titre n’est pas réglementé. Et ',
      'les programmes à faire soi-même',
      ' : des parcours en ligne, avec ou sans échanges humains, pour travailler sa relation sans rendez-vous. Les trois ont leur place. Le tout est de savoir dans laquelle on met les pieds.',
    ],
    h2video: 'La thérapie de couple en visio : pour qui, et à quel prix',
    video: [
      'C’est la même thérapie qu’en cabinet, avec les mêmes praticiens : psychologues, psychothérapeutes, conseillères et conseillers conjugaux et familiaux, thérapeutes formés à une méthode précise. La visio a des avantages concrets pour un couple : ',
      'pas de trajet',
      ', plus facile à caser entre deux emplois du temps, possible même quand vous ne vivez pas au même endroit, et moins impressionnant pour celui ou celle qui redoute la salle d’attente. Elle a une limite : le thérapeute voit moins bien vos corps, vos silences, ce qui se passe entre vous quand l’un parle. Certains couples préfèrent commencer en visio et passer en cabinet ensuite, ou l’inverse.',
    ],
    price: [
      'Côté prix, les tarifs qu’on rencontre le plus souvent en France se situent ',
      'entre 60 et 120 euros la séance',
      ', parfois un peu moins en visio, et une thérapie représente souvent dix à vingt séances. Ce sont des ordres de grandeur, pas une statistique. La thérapie de couple ',
      'n’est pas remboursée',
      ' par l’Assurance maladie, et « Mon soutien psy » ne concerne que les consultations individuelles. Certaines mutuelles remboursent quelques séances de psychologue par an : vérifie si les séances de couple sont incluses. On détaille tout ça, remboursement compris, dans l’article sur ',
    ],
    priceLink: 'le prix et la durée d’une thérapie de couple',
    priceEnd: '.',
    h2choose: 'Comment choisir un thérapeute de couple en ligne',
    choose: [
      ['', 'Sa formation, avant sa vitrine.', ' Le titre de psychologue est protégé, celui de psychothérapeute est réglementé. « Thérapeute de couple » et « coach » ne le sont pas : ça ne veut pas dire que la personne est mauvaise, ça veut dire qu’il faut lire sa formation réelle, pas seulement son site.'],
      ['', 'Une méthode qu’on peut nommer.', ' Deux approches ont été le plus évaluées par la recherche : la thérapie centrée sur les émotions, qui travaille les cycles et les peurs d’attachement, et la méthode Gottman, qui travaille les comportements observables. Un praticien formé à l’une ou l’autre le dit.'],
      ['', 'La neutralité.', ' Un bon thérapeute de couple ne prend le parti de personne, et ça se sent dès la première séance. Si l’un des deux se sent jugé, il faut le dire, ou changer.'],
      ['', 'Un cadre clair pour la visio.', ' Une plateforme stable, des séances à heure fixe, et une règle simple : les deux sont présents, dans une pièce calme, sans téléphone. La visio marche bien quand elle est traitée comme un vrai rendez-vous.'],
      ['', 'Le contact.', ' La qualité de la relation avec le thérapeute est l’un des meilleurs prédicteurs de l’efficacité d’une thérapie. Si le courant ne passe pas après deux séances, ce n’est pas un échec, c’est une information.'],
    ],
    h2coach: 'Le coaching de couple en ligne : ce que c’est, ce que ce n’est pas',
    coach: 'Le coaching est plus court et plus concret : un objectif, quelques séances, des outils. Pour un couple qui va globalement bien et veut travailler un point précis, ça peut suffire. Mais le titre de coach n’engage à rien, et le coaching n’est pas fait pour les situations lourdes : une infidélité, une dépression chez l’un des deux, une histoire de violence. Dans ces cas-là, c’est un thérapeute qu’il faut. La question à poser à un coach, sans gêne : « quelle est votre formation, et que faites-vous quand une situation vous dépasse ? ».',
    h2diy: 'Thérapie de couple à faire soi-même : ce que la recherche permet de dire',
    diy1: [
      'Une thérapie de couple ne fait pas de magie. Elle installe ',
      'des gestes précis, observables, apprenables',
      ', dans un cadre qui permet de les tenir : demander « des solutions, ou juste une oreille ? » avant de répondre, reformuler jusqu’au « c’est ça », poser une pause avec une heure de retour quand la tension monte, débriefer une dispute à froid sans chercher qui a commencé, nommer le cycle plutôt que le coupable. Une partie de ces gestes se pratique sans thérapeute. Des programmes en ligne autonomes, évalués par des chercheurs sur des couples en difficulté, ont montré ',
      'des améliorations réelles de la satisfaction et de la communication',
      ', plus modestes qu’une thérapie complète, mais loin d’être nulles.',
    ],
    diy2: [
      'Deux conditions pour que ça marche par soi-même. D’abord, ',
      'mesurer avant d’agir',
      ' : sortir du « ça va / ça va pas » pour regarder terrain par terrain, ce qui tient et ce qui coince. Ensuite, ',
      'la régularité',
      ' : dix minutes par jour valent mieux qu’une grande conversation par mois. Les exercices concrets sont dans l’article sur ',
    ],
    diy2Link: 'les exercices de thérapie de couple à faire à la maison',
    diy2End: '.',
    h2mll: 'Ce que MyLoveLab propose, et ne propose pas',
    mll1: [
      'MyLoveLab n’est pas une thérapie de couple en ligne, et il n’y a pas de thérapeute derrière l’écran. C’est ',
      'ce qu’un couple peut faire par lui-même',
      ', à partir de la recherche : un ',
    ],
    mllTestLink: 'test de 15 minutes',
    mll2: ' qui mesure la relation sur sept dimensions, et un ',
    mllProgLink: 'programme quotidien',
    mll3: ', une session courte par jour, qui installe les gestes dimension par dimension. On l’a construit parce qu’on n’avait ni les moyens ni le courage d’aller voir quelqu’un, et qu’on ne voulait pas attendre pour autant. Pour beaucoup de couples, ça suffit. Pour d’autres, c’est ce qui leur permet d’arriver chez un thérapeute plus tôt, avec des mots pour dire ce qui coince. Et quand la situation demande un professionnel, le programme le dit sans détour. Notre façon de travailler est expliquée sur la page ',
    mllMethodLink: 'méthode',
    mllEnd: '.',
    h2wait: 'Quand ne pas attendre',
    wait1: 'Il y a des situations où un programme, un livre ou un podcast ne remplacent rien, et où il faut consulter vite : une trahison récente, une dépression chez l’un des deux, des débordements qui se rapprochent, un désaccord qui s’est durci depuis des mois malgré vos efforts, ou l’un de vous qui pense sérieusement à partir. Consulter n’est pas le dernier recours des couples qui coulent, c’est l’outil des couples qui tiennent. Et ',
    waitBold: 'un cas à part',
    wait2: ', qui n’est pas une thérapie de couple : la peur, le contrôle, les coups ou les menaces. La violence n’est pas un conflit, et elle ne se traite pas à deux devant un écran. On a écrit une page à part, sans rien à vendre, sur ',
    waitLink: 'la relation toxique et qui appeler',
    waitEnd: ' : le 3919 est gratuit et anonyme, le 17 en cas de danger immédiat.',
    h2faq: 'Questions fréquentes',
    ctaTest: 'Tester mon couple en ligne',
    ctaProg: 'Découvrir le programme',
    note: 'Les prix cités sont des ordres de grandeur observés sur les sites de praticiens en France, pas une statistique. Sur l’efficacité des programmes en ligne autonomes, voir notamment Doss et al. (2016), Journal of Consulting and Clinical Psychology, sur le programme OurRelationship. Cette page ne remplace pas l’avis d’un professionnel.',
  },
  en: {
    navLabel: 'Breadcrumb',
    home: 'Home',
    crumb: 'Online couples therapy',
    kicker: 'The guide',
    h1: 'Online couples therapy: what really exists, and what you can do on your own',
    lead: 'You’re searching for “online couples therapy” because seeing someone in an office costs a lot, it’s far away, your schedules don’t match, or walking through that door together is already a hurdle. Here are the options that exist, what they cost, how to choose, and what you can do on your own or together without a therapist, while you wait or instead.',
    h2what: 'What people call “online couples therapy”',
    what: [
      'Under this phrase you’ll find three very different things. ',
      'Couples therapy by video',
      ': a real therapist, a real session, just at a distance, each of you in front of your own screen or both side by side. ',
      'Online couples coaching',
      ': shorter, goal-oriented support from someone whose title isn’t regulated. And ',
      'do-it-yourself programs',
      ': online paths, with or without human contact, to work on your relationship without appointments. All three have their place. What matters is knowing which one you’re stepping into.',
    ],
    h2video: 'Couples therapy by video: who it’s for, and what it costs',
    video: [
      'It’s the same therapy as in an office, with the same practitioners: psychologists, psychotherapists, couple and family counselors, therapists trained in a specific method. Video has concrete advantages for a couple: ',
      'no commute',
      ', easier to fit between two schedules, possible even when you don’t live in the same place, and less intimidating for whoever dreads the waiting room. It has one limit: the therapist sees less of your body language, your silences, what happens between you when one of you talks. Some couples prefer to start by video and move to an office later, or the other way around.',
    ],
    price: [
      'Price-wise, the most common rates are ',
      'in France, roughly 60 to 120 euros per session',
      ', sometimes a bit less by video, and a course of therapy is often ten to twenty sessions. These are ballparks, not a statistic. Couples therapy ',
      'is not reimbursed',
      ' by the Assurance maladie (the French national health insurance), and “Mon soutien psy” (a French public scheme) only covers individual consultations. Some mutuelles (French supplementary health insurers) reimburse a few psychologist sessions a year: check whether couples sessions are included. If you live outside France, costs and reimbursement rules differ. We go through all of this, reimbursement included, in the article on ',
    ],
    priceLink: 'the price and length of couples therapy',
    priceEnd: '.',
    h2choose: 'How to choose an online couples therapist',
    choose: [
      ['', 'Their training, before their storefront.', ' In France, the title of psychologist is protected and that of psychotherapist is regulated. “Couples therapist” and “coach” are not: that doesn’t mean the person is bad, it means you need to read their actual training, not just their website. Rules differ in other countries.'],
      ['', 'A method they can name.', ' Two approaches have been studied the most in research: emotionally focused therapy, which works on cycles and attachment fears, and the Gottman method, which works on observable behaviors. A practitioner trained in either one will say so.'],
      ['', 'Neutrality.', ' A good couples therapist doesn’t take anyone’s side, and you can feel it from the first session. If one of you feels judged, say so, or switch.'],
      ['', 'A clear setup for video.', ' A stable platform, sessions at a set time, and one simple rule: you’re both present, in a quiet room, without your phones. Video works well when it’s treated like a real appointment.'],
      ['', 'The connection.', ' The quality of your relationship with the therapist is one of the best predictors of how well therapy works. If it doesn’t click after two sessions, that’s not a failure, it’s information.'],
    ],
    h2coach: 'Online couples coaching: what it is, what it isn’t',
    coach: 'Coaching is shorter and more concrete: one goal, a few sessions, some tools. For a couple who is doing fairly well and wants to work on one specific point, it can be enough. But the title of coach guarantees nothing, and coaching isn’t built for heavy situations: an affair, depression in one of you, a history of violence. In those cases, you need a therapist. The question to ask a coach, without embarrassment: “What is your training, and what do you do when a situation is beyond you?”',
    h2diy: 'Do-it-yourself couples therapy: what research lets us say',
    diy1: [
      'Couples therapy isn’t magic. It installs ',
      'precise, observable, learnable habits',
      ', within a structure that helps you stick to them: asking “solutions, or just an ear?” before answering, rephrasing until you hear “that’s it,” taking a break with a time to come back when tension rises, debriefing an argument once you’ve cooled down without looking for who started it, naming the cycle rather than the culprit. Some of these habits can be practiced without a therapist. Self-guided online programs, evaluated by researchers with couples in distress, have shown ',
      'real improvements in satisfaction and communication',
      ', more modest than full therapy, but far from nothing.',
    ],
    diy2: [
      'Two conditions for this to work on your own. First, ',
      'measure before you act',
      ': get out of “it’s fine / it’s not fine” and look area by area at what holds and what’s stuck. Second, ',
      'consistency',
      ': ten minutes a day beats one big conversation a month. The concrete exercises are in the article on ',
    ],
    diy2Link: 'couples therapy exercises to do at home',
    diy2End: '.',
    h2mll: 'What MyLoveLab offers, and what it doesn’t',
    mll1: [
      'MyLoveLab is not online couples therapy, and there is no therapist behind the screen. It’s ',
      'what a couple can do on their own',
      ', based on research: a ',
    ],
    mllTestLink: '15-minute test',
    mll2: ' that measures your relationship across seven dimensions, and a ',
    mllProgLink: 'daily program',
    mll3: ', one short session a day, that builds the habits dimension by dimension. We built it because we had neither the money nor the courage to go see someone, and we didn’t want to wait for all that. For many couples, it’s enough. For others, it’s what lets them get to a therapist sooner, with words for what’s stuck. And when the situation calls for a professional, the program says so plainly. How we work is explained on the ',
    mllMethodLink: 'method',
    mllEnd: ' page.',
    h2wait: 'When not to wait',
    wait1: 'There are situations where a program, a book or a podcast replaces nothing, and where you need to see someone quickly: a recent betrayal, depression in one of you, outbursts that keep getting closer together, a disagreement that has hardened over months despite your efforts, or one of you seriously thinking of leaving. Seeing a professional isn’t the last resort of couples who are sinking, it’s the tool of couples who hold on. And ',
    waitBold: 'one case apart',
    wait2: ', which is not couples therapy: fear, control, blows or threats. Violence is not a conflict, and it isn’t dealt with together in front of a screen. We wrote a separate page, with nothing to sell, on ',
    waitLink: 'toxic relationships and who to call',
    waitEnd: '. In France, call 3919 (free, anonymous) or 17 in immediate danger. Elsewhere, contact your local domestic violence helpline.',
    h2faq: 'Frequently asked questions',
    ctaTest: 'Test my relationship online',
    ctaProg: 'Discover the program',
    note: 'The prices quoted are ballparks observed on practitioners’ websites in France, not a statistic. On the effectiveness of self-guided online programs, see in particular Doss et al. (2016), Journal of Consulting and Clinical Psychology, on the OurRelationship program. This page does not replace the advice of a professional.',
  },
};

const FAQ: Record<Locale, FaqItem[]> = {
  fr: [
    {
      q: 'Une thérapie de couple en ligne, est-ce aussi efficace qu’en cabinet ?',
      a: 'Les études disponibles, surtout depuis que la visio s’est généralisée, ne montrent pas d’écart net d’efficacité entre les séances à distance et en cabinet, à condition que ce soit un vrai thérapeute, formé, avec un cadre régulier. Ce qui fait la différence, c’est la qualité du lien avec le thérapeute et la régularité, pas l’écran.',
    },
    {
      q: 'Existe-t-il une thérapie de couple en ligne gratuite ?',
      a: 'Avec un thérapeute, presque jamais : la thérapie de couple n’est pas remboursée par l’Assurance maladie, et le dispositif « Mon soutien psy » ne couvre que des séances individuelles. Certains centres de conseil conjugal et familial, souvent associatifs, proposent des consultations gratuites ou selon les revenus : cherche « conseil conjugal » avec le nom de ta ville. Le reste du gratuit, ce sont les outils à faire soi-même, dont le test et le programme MyLoveLab.',
    },
    {
      q: 'Peut-on faire une thérapie de couple seul·e, sans son partenaire ?',
      a: 'Une thérapie de couple au sens strict se fait à deux. Mais un suivi individuel centré sur ta relation existe, et il est souvent utile quand l’autre refuse. Et une grande partie de ce qu’on apprend en thérapie de couple se pratique seul·e : c’est ce que propose le programme, où chaque session donne une chose concrète à essayer avec l’autre, sans qu’il ou elle ait besoin de s’inscrire.',
    },
    {
      q: 'MyLoveLab, c’est une thérapie de couple en ligne ?',
      a: 'Non, et on préfère le dire clairement. MyLoveLab est un test qui mesure ta relation sur 7 dimensions, et un programme quotidien fondé sur la recherche pour la faire avancer. Il n’y a pas de thérapeute derrière l’écran. C’est ce qu’on peut faire avant une thérapie, en attendant, ou à côté. Quand la situation demande un professionnel, le programme le dit.',
    },
  ],
  en: [
    {
      q: 'Is online couples therapy as effective as in an office?',
      a: 'The available studies, especially since video became widespread, don’t show a clear difference in effectiveness between remote and in-office sessions, as long as it’s a real, trained therapist with a regular structure. What makes the difference is the quality of the bond with the therapist and consistency, not the screen.',
    },
    {
      q: 'Is there free online couples therapy?',
      a: 'With a therapist, almost never: in France, couples therapy is not reimbursed by the Assurance maladie (the national health insurance), and the “Mon soutien psy” scheme only covers individual sessions. Some couple and family counseling centers, often run by nonprofits, offer free consultations or fees based on income: if you’re in France, search “conseil conjugal” with the name of your city. The rest of the free options are do-it-yourself tools, including the MyLoveLab test and program.',
    },
    {
      q: 'Can you do couples therapy alone, without your partner?',
      a: 'Couples therapy in the strict sense is done together. But individual counseling focused on your relationship exists, and it’s often useful when the other person refuses. And a large part of what you learn in couples therapy can be practiced on your own: that’s what the program offers, where each session gives you one concrete thing to try with your partner, without them having to sign up.',
    },
    {
      q: 'Is MyLoveLab online couples therapy?',
      a: 'No, and we’d rather say so clearly. MyLoveLab is a test that measures your relationship across 7 dimensions, and a daily program based on research to help it move forward. There is no therapist behind the screen. It’s what you can do before therapy, while you wait, or alongside it. When the situation calls for a professional, the program says so.',
    },
  ],
};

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

export default async function TherapieDeCoupleEnLignePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const m = pick(META, locale);
  const p = (path: string) => localePath(locale, path);
  const faq = pick(FAQ, locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: m.title,
    description: m.description,
    url: `${base}${p(PATH)}`,
    inLanguage: langTag(locale),
    isPartOf: { '@type': 'WebSite', name: 'MyLoveLab', url: base },
    publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base },
  };

  const breadcrumb = breadcrumbJsonLd([{ name: s.crumb, path: PATH }], locale);

  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label={s.navLabel} className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href={p('/')} className="hover:text-brand">{s.home}</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">{s.crumb}</span>
        </nav>

        <span className="kicker-small">{s.kicker}</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-4 text-balance">{s.h1}</h1>
        <p className="dim-lead mb-8">
          {s.lead}
        </p>

        <article className="prose-mll">
          <h2>{s.h2what}</h2>
          <p>{alt(s.what)}</p>

          <h2>{s.h2video}</h2>
          <p>{alt(s.video)}</p>
          <p>
            {alt(s.price)}<Link href={p('/blog/therapie-de-couple-prix-duree')}>{s.priceLink}</Link>{s.priceEnd}
          </p>

          <h2>{s.h2choose}</h2>
          <ul className="dim-signs">
            {s.choose.map((item, i) => (
              <li key={i}>{alt(item)}</li>
            ))}
          </ul>

          <h2>{s.h2coach}</h2>
          <p>
            {s.coach}
          </p>

          <h2>{s.h2diy}</h2>
          <p>{alt(s.diy1)}</p>
          <p>
            {alt(s.diy2)}<Link href={p('/blog/exercices-therapie-de-couple-maison')}>{s.diy2Link}</Link>{s.diy2End}
          </p>

          <h2>{s.h2mll}</h2>
          <p>
            {alt(s.mll1)}<Link href={p('/test')}>{s.mllTestLink}</Link>{s.mll2}<Link href={p('/programme')}>{s.mllProgLink}</Link>{s.mll3}<Link href={p('/methode')}>{s.mllMethodLink}</Link>{s.mllEnd}
          </p>

          <h2>{s.h2wait}</h2>
          <p>
            {s.wait1}<strong>{s.waitBold}</strong>{s.wait2}<Link href={p('/relation-toxique')}>{s.waitLink}</Link>{s.waitEnd}
          </p>

          <h2>{s.h2faq}</h2>
          <SeoFaq items={faq} />
        </article>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href={p('/test')} className="contact-btn-primary">
            {s.ctaTest}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href={p('/programme')} className="contact-instagram">{s.ctaProg}</Link>
        </div>

        <p className="mt-10 text-[13px] text-ink-soft">
          {s.note}
        </p>
      </main>
      <SiteFooter locale={locale} />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
