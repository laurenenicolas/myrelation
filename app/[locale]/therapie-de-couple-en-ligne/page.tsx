import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { SeoFaq, type FaqItem } from '../../../components/seo/SeoSection';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import '../../../components/site/site.css';

/**
 * Page guide « thérapie de couple en ligne » : ce qui existe, combien ça
 * coûte, comment choisir, et ce qu'on peut faire par soi-même. MyLoveLab
 * n'est pas une thérapie et la page le dit ; elle se positionne comme ce
 * qu'on peut faire avant, ou en attendant.
 */

const TITLE = 'Thérapie de couple en ligne : le guide honnête';
const DESCRIPTION =
  'Thérapie de couple en ligne, en visio ou à faire soi-même : ce qui existe, les prix, comment choisir, et ce qu’on peut faire seul·e en attendant.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/therapie-de-couple-en-ligne' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/therapie-de-couple-en-ligne' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const base = 'https://www.mylovelab.fr';

const FAQ: FaqItem[] = [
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
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: TITLE,
  description: DESCRIPTION,
  url: `${base}/therapie-de-couple-en-ligne`,
  inLanguage: 'fr-FR',
  isPartOf: { '@type': 'WebSite', name: 'MyLoveLab', url: base },
  publisher: { '@type': 'Organization', name: 'MyLoveLab', url: base },
};

const breadcrumb = breadcrumbJsonLd([{ name: 'Thérapie de couple en ligne', path: '/therapie-de-couple-en-ligne' }]);

export default function TherapieDeCoupleEnLignePage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">Thérapie de couple en ligne</span>
        </nav>

        <span className="kicker-small">Le guide</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-4 text-balance">Thérapie de couple en ligne : ce qui existe vraiment, et ce qu’on peut faire par soi-même</h1>
        <p className="dim-lead mb-8">
          Tu tapes « thérapie de couple en ligne » parce que consulter en cabinet coûte cher, que c’est loin, que vous n’avez pas les mêmes horaires, ou que pousser une porte à deux est déjà une épreuve. Voici les options qui existent, ce qu’elles coûtent, comment choisir, et ce qu’on peut faire seul·e ou à deux sans thérapeute, en attendant ou à la place.
        </p>

        <article className="prose-mll">
          <h2>Ce qu’on appelle « thérapie de couple en ligne »</h2>
          <p>
            Sous cette expression, on trouve trois choses très différentes. <strong>La thérapie de couple en visio</strong> : un vrai thérapeute, une vraie séance, simplement à distance, chacun devant son écran ou les deux côte à côte. <strong>Le coaching de couple en ligne</strong> : un accompagnement plus court, orienté objectifs, par une personne dont le titre n’est pas réglementé. Et <strong>les programmes à faire soi-même</strong> : des parcours en ligne, avec ou sans échanges humains, pour travailler sa relation sans rendez-vous. Les trois ont leur place. Le tout est de savoir dans laquelle on met les pieds.
          </p>

          <h2>La thérapie de couple en visio : pour qui, et à quel prix</h2>
          <p>
            C’est la même thérapie qu’en cabinet, avec les mêmes praticiens : psychologues, psychothérapeutes, conseillères et conseillers conjugaux et familiaux, thérapeutes formés à une méthode précise. La visio a des avantages concrets pour un couple : <strong>pas de trajet</strong>, plus facile à caser entre deux emplois du temps, possible même quand vous ne vivez pas au même endroit, et moins impressionnant pour celui ou celle qui redoute la salle d’attente. Elle a une limite : le thérapeute voit moins bien vos corps, vos silences, ce qui se passe entre vous quand l’un parle. Certains couples préfèrent commencer en visio et passer en cabinet ensuite, ou l’inverse.
          </p>
          <p>
            Côté prix, les tarifs qu’on rencontre le plus souvent en France se situent <strong>entre 60 et 120 euros la séance</strong>, parfois un peu moins en visio, et une thérapie représente souvent dix à vingt séances. Ce sont des ordres de grandeur, pas une statistique. La thérapie de couple <strong>n’est pas remboursée</strong> par l’Assurance maladie, et « Mon soutien psy » ne concerne que les consultations individuelles. Certaines mutuelles remboursent quelques séances de psychologue par an : vérifie si les séances de couple sont incluses. On détaille tout ça, remboursement compris, dans l’article sur <Link href="/blog/therapie-de-couple-prix-duree">le prix et la durée d’une thérapie de couple</Link>.
          </p>

          <h2>Comment choisir un thérapeute de couple en ligne</h2>
          <ul className="dim-signs">
            <li><strong>Sa formation, avant sa vitrine.</strong> Le titre de psychologue est protégé, celui de psychothérapeute est réglementé. « Thérapeute de couple » et « coach » ne le sont pas : ça ne veut pas dire que la personne est mauvaise, ça veut dire qu’il faut lire sa formation réelle, pas seulement son site.</li>
            <li><strong>Une méthode qu’on peut nommer.</strong> Deux approches ont été le plus évaluées par la recherche : la thérapie centrée sur les émotions, qui travaille les cycles et les peurs d’attachement, et la méthode Gottman, qui travaille les comportements observables. Un praticien formé à l’une ou l’autre le dit.</li>
            <li><strong>La neutralité.</strong> Un bon thérapeute de couple ne prend le parti de personne, et ça se sent dès la première séance. Si l’un des deux se sent jugé, il faut le dire, ou changer.</li>
            <li><strong>Un cadre clair pour la visio.</strong> Une plateforme stable, des séances à heure fixe, et une règle simple : les deux sont présents, dans une pièce calme, sans téléphone. La visio marche bien quand elle est traitée comme un vrai rendez-vous.</li>
            <li><strong>Le contact.</strong> La qualité de la relation avec le thérapeute est l’un des meilleurs prédicteurs de l’efficacité d’une thérapie. Si le courant ne passe pas après deux séances, ce n’est pas un échec, c’est une information.</li>
          </ul>

          <h2>Le coaching de couple en ligne : ce que c’est, ce que ce n’est pas</h2>
          <p>
            Le coaching est plus court et plus concret : un objectif, quelques séances, des outils. Pour un couple qui va globalement bien et veut travailler un point précis, ça peut suffire. Mais le titre de coach n’engage à rien, et le coaching n’est pas fait pour les situations lourdes : une infidélité, une dépression chez l’un des deux, une histoire de violence. Dans ces cas-là, c’est un thérapeute qu’il faut. La question à poser à un coach, sans gêne : « quelle est votre formation, et que faites-vous quand une situation vous dépasse ? ».
          </p>

          <h2>Thérapie de couple à faire soi-même : ce que la recherche permet de dire</h2>
          <p>
            Une thérapie de couple ne fait pas de magie. Elle installe <strong>des gestes précis, observables, apprenables</strong>, dans un cadre qui permet de les tenir : demander « des solutions, ou juste une oreille ? » avant de répondre, reformuler jusqu’au « c’est ça », poser une pause avec une heure de retour quand la tension monte, débriefer une dispute à froid sans chercher qui a commencé, nommer le cycle plutôt que le coupable. Une partie de ces gestes se pratique sans thérapeute. Des programmes en ligne autonomes, évalués par des chercheurs sur des couples en difficulté, ont montré <strong>des améliorations réelles de la satisfaction et de la communication</strong>, plus modestes qu’une thérapie complète, mais loin d’être nulles.
          </p>
          <p>
            Deux conditions pour que ça marche par soi-même. D’abord, <strong>mesurer avant d’agir</strong> : sortir du « ça va / ça va pas » pour regarder terrain par terrain, ce qui tient et ce qui coince. Ensuite, <strong>la régularité</strong> : dix minutes par jour valent mieux qu’une grande conversation par mois. Les exercices concrets sont dans l’article sur <Link href="/blog/exercices-therapie-de-couple-maison">les exercices de thérapie de couple à faire à la maison</Link>.
          </p>

          <h2>Ce que MyLoveLab propose, et ne propose pas</h2>
          <p>
            MyLoveLab n’est pas une thérapie de couple en ligne, et il n’y a pas de thérapeute derrière l’écran. C’est <strong>ce qu’un couple peut faire par lui-même</strong>, à partir de la recherche : un <Link href="/test">test de 15 minutes</Link> qui mesure la relation sur sept dimensions, et un <Link href="/programme">programme quotidien</Link>, une session courte par jour, qui installe les gestes dimension par dimension. On l’a construit parce qu’on n’avait ni les moyens ni le courage d’aller voir quelqu’un, et qu’on ne voulait pas attendre pour autant. Pour beaucoup de couples, ça suffit. Pour d’autres, c’est ce qui leur permet d’arriver chez un thérapeute plus tôt, avec des mots pour dire ce qui coince. Et quand la situation demande un professionnel, le programme le dit sans détour. Notre façon de travailler est expliquée sur la page <Link href="/methode">méthode</Link>.
          </p>

          <h2>Quand ne pas attendre</h2>
          <p>
            Il y a des situations où un programme, un livre ou un podcast ne remplacent rien, et où il faut consulter vite : une trahison récente, une dépression chez l’un des deux, des débordements qui se rapprochent, un désaccord qui s’est durci depuis des mois malgré vos efforts, ou l’un de vous qui pense sérieusement à partir. Consulter n’est pas le dernier recours des couples qui coulent, c’est l’outil des couples qui tiennent. Et <strong>un cas à part</strong>, qui n’est pas une thérapie de couple : la peur, le contrôle, les coups ou les menaces. La violence n’est pas un conflit, et elle ne se traite pas à deux devant un écran. On a écrit une page à part, sans rien à vendre, sur <Link href="/relation-toxique">la relation toxique et qui appeler</Link> : le 3919 est gratuit et anonyme, le 17 en cas de danger immédiat.
          </p>

          <h2>Questions fréquentes</h2>
          <SeoFaq items={FAQ} />
        </article>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link href="/test" className="contact-btn-primary">
            Tester mon couple
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href="/programme" className="contact-instagram">Découvrir le programme</Link>
        </div>

        <p className="mt-10 text-[13px] text-ink-soft">
          Les prix cités sont des ordres de grandeur observés sur les sites de praticiens en France, pas une statistique. Sur l’efficacité des programmes en ligne autonomes, voir notamment Doss et al. (2016), Journal of Consulting and Clinical Psychology, sur le programme OurRelationship. Cette page ne remplace pas l’avis d’un professionnel.
        </p>
      </main>
      <SiteFooter />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
