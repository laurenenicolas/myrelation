import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { SeoFaq, type FaqItem } from '../../../components/seo/SeoSection';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import { Inline } from '../../../components/site/Inline';
import { alternatesFor, isLocale, langTag, localePath, pick, type Locale } from '../../../lib/i18n';
import '../../../components/site/site.css';

/**
 * Page ressource : relation toxique, emprise, violence conjugale.
 * Elle ne vend rien : pas de test, pas de programme. Elle décrit les signes,
 * donne les numéros, et explique pourquoi un test de couple n'est pas l'outil
 * adapté à ces situations. Sert aussi de filtre amont pour /test.
 * Les numéros sont français : la version anglaise le dit et renvoie, hors de
 * France, vers la ligne locale d'aide aux victimes de violences conjugales.
 */

const PATH = '/relation-toxique';

const META = {
  fr: {
    title: 'Relation toxique : les signes, qui appeler',
    description:
      'Comment savoir si mon couple est toxique : les signes qui alertent, la différence conflit / violence, et qui appeler. Sans test à vendre.',
  },
  en: {
    title: 'Toxic relationship: the signs, who to call',
    description:
      'How to tell if your relationship is toxic: the warning signs, how conflict differs from violence, and who to call. No test to sell.',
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
    crumb: 'Relation toxique',
    kicker: 'Ressources',
    h1: 'Relation toxique : les signes à reconnaître, et qui appeler',
    lead: 'Cette page ne vend rien. Pas de test à la fin, pas de programme. Que tu sois arrivé·e ici par une recherche, par un lien du site ou parce qu’un proche te l’a envoyée, voici ce qu’on peut te dire honnêtement sur ce qu’est une relation toxique, et où trouver des personnes formées pour t’aider.',
    asideLabel: 'Numéros d’urgence',
    asideTitle: 'Si tu es en danger maintenant',
    a1: ['', '17', ' (police, gendarmerie) ou ', '112', ' depuis n’importe quel téléphone.'],
    a2: ['', '114', ' par SMS si tu ne peux pas parler à voix haute.'],
    a3: ['', '3919', ' pour parler à quelqu’un : gratuit, anonyme, 24 h/24 et 7 j/7, pour toutes les personnes victimes de violences et leurs proches.'],
    a4: ' : tchat avec des policiers et gendarmes formés, et la liste des associations près de chez toi.',
    a5: '',
    h2conflict: 'Conflit ou violence : la différence qui change tout',
    c1: [
      'Un couple qui se dispute beaucoup n’est pas forcément un couple toxique. La recherche sur les couples, celle de John Gottman en particulier, montre que ',
      'la fréquence des disputes ne prédit pas la rupture',
      ' : certains couples très conflictuels sont heureux et durables. Ce qui abîme, c’est ',
      'la manière de se disputer',
      ', et ça, ça se travaille à deux. On en parle sur la page ',
    ],
    c1link: 'gestion des conflits',
    c1end: '.',
    c2: [
      '',
      'La violence, c’est autre chose',
      '. Ce n’est pas une dispute qui a mal tourné, et ce n’est pas une question de volume. Les critères sont ',
      'la peur, le contrôle, l’asymétrie répétée, les coups ou les menaces',
      '. Une relation où l’un a peur de l’autre ',
      'est toxique, même sans un seul cri',
      '. Une relation où l’un rend des comptes et l’autre jamais l’est aussi. Et contrairement à un conflit, ça ne se débriefe pas, ça ne se répare pas à deux, et ',
      'aucun outil de couple ne s’y applique',
      '.',
    ],
    h2signs: 'Les signes qui doivent alerter',
    signsIntro: 'Aucun de ces signes, pris seul, ne fait un diagnostic. Mais ils ne sont pas anodins, et ils vont rarement seuls.',
    h2why: 'Pourquoi un test de couple ne mesure pas ça',
    w1: [
      'Beaucoup de gens arrivent ici en cherchant un test. On comprend : un test donne un score, un score rassure ou tranche. Mais un test de couple, le nôtre compris, mesure ce que deux personnes construisent ensemble, ',
      'en supposant que les deux ont le même pouvoir',
      ' dans la relation, le même droit de dire non, la même sécurité. ',
      'Dans une relation d’emprise, ce n’est pas le cas',
      '.',
    ],
    w2: [
      'Pire : la personne qui subit obtiendrait souvent des « mauvais scores » en communication ou en gestion des conflits, parce qu’elle se tait, évite, cède. Le test lui dirait de « travailler sa communication ». ',
      'Ce serait faux, et potentiellement dangereux',
      '. C’est pour ça que cette page ne propose pas le test, et qu’on préfère te renvoyer vers des personnes formées.',
    ],
    h2check: 'Dix phrases pour faire le point',
    checkIntro: 'Ce n’est pas un test, il n’y a pas de score. Lis ces phrases et note simplement celles qui te parlent.',
    k1: [
      'Si une seule de ces phrases touche à la peur, aux coups ou aux menaces, ',
      'ça suffit pour appeler le 3919',
      '. Si plusieurs autres te parlent, ce n’est pas un diagnostic, mais c’est une raison d’en parler à quelqu’un de formé, pas de « travailler sur le couple » à deux.',
    ],
    h2who: 'Qui appeler, et à quoi s’attendre',
    n1: [
      '',
      'Le 3919',
      ' est le numéro national d’écoute pour toutes les personnes victimes de violences, quel que soit leur genre, et pour leur entourage. Gratuit, anonyme, 24 h/24 et 7 j/7. Les personnes qui répondent écoutent, aident à y voir clair et orientent vers les associations et les dispositifs près de chez toi. ',
      'Appeler n’engage à rien',
      ' : on ne te demandera ni de porter plainte, ni de partir.',
    ],
    n2: ['', 'Le 17 ou le 112', ' en cas de danger immédiat, et ', 'le 114 par SMS', ' si tu ne peux pas parler. Sur '],
    n2end: ', un tchat permet d’échanger avec des policiers et des gendarmes formés, en toute discrétion, et de trouver les associations de ta région.',
    n3: [
      '',
      'Un médecin',
      ' peut constater des blessures et rédiger un certificat, utile plus tard même si tu ne veux rien faire aujourd’hui. ',
      'Une association locale',
      ' peut t’accompagner dans les démarches, le logement, les questions d’argent et d’enfants, à ton rythme.',
    ],
    h2close: 'Si c’est un proche qui vit ça',
    x1: [
      'Ne juge pas, ne force pas à partir, et ne coupe pas le lien même si la personne minimise ou revient vers son ou sa partenaire. Dis-lui ',
      'que tu es là, que tu la crois',
      ', et donne-lui les numéros de cette page. Le 3919 répond aussi aux proches qui ne savent pas comment aider.',
    ],
    h2ctrl: 'Et si je me reconnais du côté de celui ou celle qui contrôle ?',
    y1: [
      'Ça arrive, et se poser la question compte. Une ligne d’écoute existe pour les personnes qui exercent des violences dans leur couple et veulent que ça s’arrête : le ',
      '08 019 019 11',
      ', anonyme et gratuit. Ce n’est pas un espace de jugement, c’est un endroit pour commencer.',
    ],
    h2faq: 'Questions fréquentes',
    note: 'Cette page s’appuie sur les ressources publiques françaises de lutte contre les violences conjugales, dont la distinction entre conflit et violence (peur, contrôle, asymétrie). Elle ne remplace pas l’avis d’une personne formée. Numéros vérifiés en septembre 2026.',
  },
  en: {
    navLabel: 'Breadcrumb',
    home: 'Home',
    crumb: 'Toxic relationship',
    kicker: 'Resources',
    h1: 'Toxic relationship: the signs to recognize, and who to call',
    lead: 'This page sells nothing. No test at the end, no program. Whether you got here through a search, a link on the site, or because someone close to you sent it, here is what we can honestly tell you about what a toxic relationship is, and where to find trained people who can help.',
    asideLabel: 'Emergency numbers',
    asideTitle: 'If you are in danger right now',
    a1: ['In France, call ', '17', ' (police, gendarmerie) or ', '112', ' from any phone.'],
    a2: ['', '114', ' by text if you can’t talk out loud.'],
    a3: ['', '3919', ' to talk to someone: free, anonymous, 24/7, for everyone who has experienced violence and their loved ones.'],
    a4: ' (in French): chat with trained police officers and gendarmes, and a list of support organizations near you.',
    a5: 'Elsewhere, contact your local domestic violence helpline.',
    h2conflict: 'Conflict or violence: the difference that changes everything',
    c1: [
      'A couple who argue a lot is not necessarily a toxic couple. Research on couples, John Gottman’s in particular, shows that ',
      'how often you argue doesn’t predict a breakup',
      ': some very conflictual couples are happy and lasting. What does damage is ',
      'how you argue',
      ', and that can be worked on together. We cover it on the ',
    ],
    c1link: 'conflict management',
    c1end: ' page.',
    c2: [
      '',
      'Violence is not a conflict',
      '. It is not an argument that went wrong, and it is not a question of volume. The criteria are ',
      'fear, control, a repeated imbalance of power, blows or threats',
      '. A relationship where one person is afraid of the other ',
      'is toxic, even without a single raised voice',
      '. A relationship where one person has to answer for everything and the other never does is toxic too. And unlike a conflict, it can’t be debriefed, it can’t be repaired together, and ',
      'no couple tool applies to it',
      '.',
    ],
    h2signs: 'The warning signs',
    signsIntro: 'None of these signs on its own is a diagnosis. But they are not harmless, and they rarely show up alone.',
    h2why: 'Why a couple test doesn’t measure this',
    w1: [
      'Many people land here looking for a test. We get it: a test gives a score, and a score reassures or settles things. But a couple test, ours included, measures what two people build together, ',
      'assuming both have the same power',
      ' in the relationship, the same right to say no, the same safety. ',
      'In a relationship of coercive control, that’s not the case',
      '.',
    ],
    w2: [
      'Worse: the person on the receiving end would often get “bad scores” in communication or conflict management, because they stay quiet, avoid, give in. The test would tell them to “work on their communication.” ',
      'That would be wrong, and potentially dangerous',
      '. That’s why this page doesn’t offer the test, and why we’d rather point you to trained people.',
    ],
    h2check: 'Ten statements to take stock',
    checkIntro: 'This isn’t a test, there’s no score. Read these statements and simply note the ones that speak to you.',
    k1: [
      'If even one of these statements touches on fear, blows or threats, ',
      'that’s enough to call 3919 (in France)',
      '. If several others speak to you, it’s not a diagnosis, but it’s a reason to talk to someone trained, not to “work on the couple” together. Outside France, contact your local domestic violence helpline.',
    ],
    h2who: 'Who to call, and what to expect',
    n1: [
      '',
      'In France, 3919',
      ' is the national helpline for everyone who has experienced violence, whatever their gender, and for their loved ones. Free, anonymous, 24/7. The people who answer listen, help you see things clearly, and point you to organizations and services near you. ',
      'Calling commits you to nothing',
      ': no one will ask you to file a report or to leave.',
    ],
    n2: ['', '17 or 112', ' in immediate danger, and ', '114 by text', ' if you can’t talk. On '],
    n2end: ', a chat lets you talk with trained police officers and gendarmes, discreetly, and find support organizations in your region. These are all French services. Elsewhere, contact your local domestic violence helpline.',
    n3: [
      '',
      'A doctor',
      ' can document injuries and write a certificate, useful later even if you don’t want to do anything today. ',
      'A local organization',
      ' can support you with the paperwork, housing, money and children questions, at your own pace.',
    ],
    h2close: 'If it’s someone close to you',
    x1: [
      'Don’t judge, don’t push them to leave, and don’t cut the tie even if they downplay it or go back to their partner. Tell them ',
      'that you’re there, that you believe them',
      ', and give them the numbers on this page. 3919 also takes calls from loved ones who don’t know how to help.',
    ],
    h2ctrl: 'What if I recognize myself on the side of the one who controls?',
    y1: [
      'It happens, and asking yourself the question matters. In France, there is a helpline for people who are violent in their relationship and want it to stop: ',
      '08 019 019 11',
      ', anonymous and free. It’s not a place of judgment, it’s a place to start. Elsewhere, ask your local domestic violence helpline about programs for people who want to stop.',
    ],
    h2faq: 'Frequently asked questions',
    note: 'This page draws on French public resources against domestic violence, including the distinction between conflict and violence (fear, control, imbalance of power). It does not replace the advice of a trained professional. Numbers checked in September 2026.',
  },
};

const SIGNS: Record<Locale, string[]> = {
  fr: [
    'Tu fais attention à tout ce que tu dis et à tout ce que tu fais pour éviter une réaction. Tu **« marches sur des œufs »**.',
    'Ton téléphone, tes messages, tes trajets, tes dépenses **sont vérifiés**, ou tu as pris l’habitude de **tout justifier** avant qu’on te le demande.',
    'Tu vois moins tes amis, ta famille, tes collègues, et si tu es honnête, **ce n’est pas vraiment ton choix**.',
    'Les reproches portent sur **ce que tu es, pas sur ce que tu fais** : nul·le, folle, fou, incapable, trop sensible. Et tu commences à y croire.',
    'Ce que tu as vu ou entendu est contesté jusqu’à ce que **tu doutes de ta propre mémoire**. On appelle ça le gaslighting.',
    'La jalousie et le contrôle sont présentés comme **des preuves d’amour** : « c’est parce que je tiens à toi ».',
    'L’argent est **contrôlé, retenu**, ou tu dois rendre des comptes pour chaque dépense.',
    'Il y a **des menaces** : de partir, de se faire du mal, de te faire du mal, de « tout dire », de prendre les enfants.',
    '**Ça tourne en boucle** : la tension monte, ça explose, puis viennent les excuses et les promesses, un calme, et la tension remonte.',
    'Tu **t’excuses tout le temps**, y compris pour des choses qu’on t’a faites.',
    'Il y a eu **un geste physique**. Une bousculade, un objet lancé, une main levée. **Une seule fois suffit**.',
  ],
  en: [
    'You watch everything you say and everything you do to avoid a reaction. You’re **“walking on eggshells.”**',
    'Your phone, your messages, your routes, your spending **are checked**, or you’ve gotten into the habit of **justifying everything** before anyone asks.',
    'You see your friends, your family, your coworkers less, and if you’re honest, **it’s not really your choice**.',
    'The criticism is about **who you are, not what you do**: useless, crazy, incapable, too sensitive. And you’re starting to believe it.',
    'What you saw or heard is disputed until **you doubt your own memory**. It’s called gaslighting.',
    'Jealousy and control are presented as **proof of love**: “it’s because I care about you.”',
    'Money is **controlled, withheld**, or you have to account for every expense.',
    'There are **threats**: to leave, to hurt themselves, to hurt you, to “tell everyone,” to take the kids.',
    '**It goes in circles**: tension builds, it explodes, then come the apologies and the promises, a calm, and the tension builds again.',
    'You **apologize all the time**, even for things that were done to you.',
    'There has been **a physical act**. A shove, a thrown object, a raised hand. **Once is enough**.',
  ],
};

const CHECK: Record<Locale, string[]> = {
  fr: [
    'J’ai peur de sa réaction quand je dis ce que je pense.',
    'Je cache des choses à mes proches sur ce qui se passe chez nous.',
    'Je ne me reconnais plus : je suis devenu·e plus silencieux·se, plus petit·e.',
    'Après une dispute, c’est toujours moi qui ai tort, et je finis par m’excuser.',
    'Je me sens surveillé·e : mes messages, mes sorties, mes dépenses.',
    'J’ai déjà été menacé·e, ou j’ai déjà eu peur pour ma sécurité.',
    'Je reste parce que je crains ce qui se passerait si je partais.',
    'Il ou elle a déjà été violent·e physiquement, même « une fois », même « pas fort ».',
    'Mes proches s’inquiètent pour moi et je les trouve exagérés.',
    'Je me dis souvent que ce n’est pas « assez grave » pour en parler.',
  ],
  en: [
    'I’m afraid of their reaction when I say what I think.',
    'I hide things from the people close to me about what goes on at home.',
    'I don’t recognize myself anymore: I’ve become quieter, smaller.',
    'After an argument, it’s always me who’s wrong, and I end up apologizing.',
    'I feel watched: my messages, where I go, what I spend.',
    'I’ve been threatened before, or I’ve been afraid for my safety.',
    'I stay because I’m afraid of what would happen if I left.',
    'They have been physically violent before, even “just once,” even “not hard.”',
    'The people close to me are worried about me and I think they’re overreacting.',
    'I often tell myself it’s not “bad enough” to talk about.',
  ],
};

const FAQ: Record<Locale, FaqItem[]> = {
  fr: [
    {
      q: 'On se dispute tout le temps : est-ce que mon couple est toxique ?',
      a: 'Pas forcément. Se disputer souvent, même fort, n’est pas en soi un signe de relation toxique : la recherche montre que des couples très conflictuels peuvent être heureux et durables. Ce qui change tout, c’est **la peur, le contrôle, l’asymétrie** : si l’un des deux a peur de l’autre, se tait pour se protéger ou rend des comptes, on n’est plus dans un conflit de couple.',
    },
    {
      q: 'Le 3919 est-il réservé aux femmes ?',
      a: 'Non. Le 3919 est le numéro national d’écoute pour toutes les personnes victimes de violences, quel que soit leur genre, ainsi que pour leur entourage. L’appel est **gratuit, anonyme, possible 24 h sur 24** et 7 jours sur 7. **Appeler n’engage à rien** : personne ne te demandera de porter plainte ou de partir.',
    },
    {
      q: 'Je ne suis pas sûr·e que ce soit « assez grave ». Est-ce que je dérange ?',
      a: 'Non. Les personnes qui répondent au 3919 et dans les associations entendent cette phrase tous les jours, et c’est précisément pour ça qu’elles sont là : t’aider à y voir clair, sans te dire quoi faire. **Se poser la question est déjà une raison suffisante d’appeler**.',
    },
    {
      q: 'Est-ce que le test ou le programme MyLoveLab peuvent m’aider dans cette situation ?',
      a: 'Non, et on préfère le dire clairement. Un test de couple mesure ce que deux personnes construisent ensemble, en supposant que les deux ont le même pouvoir dans la relation. Quand il y a de la peur ou de l’emprise, ce n’est pas le cas, et « travailler sur la communication » **peut même mettre en danger** la personne qui subit. Les ressources listées sur cette page sont faites pour ça, pas nous.',
    },
  ],
  en: [
    {
      q: 'We argue all the time: is my relationship toxic?',
      a: 'Not necessarily. Arguing often, even loudly, is not in itself a sign of a toxic relationship: research shows that very conflictual couples can be happy and lasting. What changes everything is **fear, control, imbalance of power**: if one of you is afraid of the other, stays quiet to stay safe or has to account for everything, it’s no longer a couple conflict. Violence is not a conflict.',
    },
    {
      q: 'Is 3919 only for women?',
      a: 'No. 3919 is the French national helpline for everyone who has experienced violence, whatever their gender, as well as for their loved ones. The call is **free, anonymous, available 24/7**. **Calling commits you to nothing**: no one will ask you to file a report or to leave. Outside France, contact your local domestic violence helpline.',
    },
    {
      q: 'I’m not sure it’s “bad enough.” Am I bothering them?',
      a: 'No. The people who answer 3919 and work in support organizations hear that sentence every day, and that’s exactly why they’re there: to help you see clearly, without telling you what to do. **Asking yourself the question is already reason enough to call**.',
    },
    {
      q: 'Can the MyLoveLab test or program help in this situation?',
      a: 'No, and we’d rather say so clearly. A couple test measures what two people build together, assuming both have the same power in the relationship. When there is fear or coercive control, that’s not the case, and “working on communication” **can even put in danger** the person on the receiving end. The resources listed on this page are made for this, not us.',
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

export default async function RelationToxiquePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'fr';
  const s = pick(STR, locale);
  const m = pick(META, locale);
  const p = (path: string) => localePath(locale, path);
  const signs = pick(SIGNS, locale);
  const check = pick(CHECK, locale);
  const faq = pick(FAQ, locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: m.title,
    description: m.description,
    url: `${base}${p(PATH)}`,
    inLanguage: langTag(locale),
    isPartOf: { '@type': 'WebSite', name: 'MyLoveLab', url: base },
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

        <aside className="rounded-2xl border border-brand/30 bg-brand/5 p-5 sm:p-6 mb-10" aria-label={s.asideLabel}>
          <p className="font-semibold text-ink mb-3">{s.asideTitle}</p>
          <ul className="space-y-2 text-[15.5px] leading-relaxed">
            <li>{alt(s.a1)}</li>
            <li>{alt(s.a2)}</li>
            <li>{alt(s.a3)}</li>
            <li><a href="https://arretonslesviolences.gouv.fr" target="_blank" rel="noopener noreferrer" className="text-brand font-medium hover:underline">arretonslesviolences.gouv.fr</a>{s.a4}</li>
            {s.a5 ? <li>{s.a5}</li> : null}
          </ul>
        </aside>

        <article className="prose-mll">
          <h2>{s.h2conflict}</h2>
          <p>
            {alt(s.c1)}<Link href={p('/dimensions/conflits')}>{s.c1link}</Link>{s.c1end}
          </p>
          <p>{alt(s.c2)}</p>

          <h2>{s.h2signs}</h2>
          <p>
            {s.signsIntro}
          </p>
          <ul className="dim-signs">
            {signs.map((sg) => <li key={sg}><Inline text={sg} /></li>)}
          </ul>

          <h2>{s.h2why}</h2>
          <p>{alt(s.w1)}</p>
          <p>{alt(s.w2)}</p>

          <h2>{s.h2check}</h2>
          <p>
            {s.checkIntro}
          </p>
          <ol className="blog-list">
            {check.map((c) => <li key={c}>{c}</li>)}
          </ol>
          <p>{alt(s.k1)}</p>

          <h2>{s.h2who}</h2>
          <p>{alt(s.n1)}</p>
          <p>
            {alt(s.n2)}<a href="https://arretonslesviolences.gouv.fr" target="_blank" rel="noopener noreferrer">arretonslesviolences.gouv.fr</a>{s.n2end}
          </p>
          <p>{alt(s.n3)}</p>

          <h2>{s.h2close}</h2>
          <p>{alt(s.x1)}</p>

          <h2>{s.h2ctrl}</h2>
          <p>{alt(s.y1)}</p>

          <h2>{s.h2faq}</h2>
          <SeoFaq items={faq} />
        </article>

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
