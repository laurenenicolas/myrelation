import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../components/JsonLd';
import { SiteHeader } from '../../components/site/SiteHeader';
import { SiteFooter } from '../../components/site/SiteFooter';
import '../../components/site/site.css';

const TITLE = 'Qui est derrière MyLoveLab';
const DESCRIPTION =
  'Laurène et Jules, en couple depuis sept ans. Pourquoi on a construit un test de couple sérieux et un programme pour avancer à deux, sans attendre d’aller voir un thérapeute.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/a-propos' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/a-propos' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: TITLE,
  url: 'https://www.mylovelab.fr/a-propos',
  inLanguage: 'fr-FR',
  mainEntity: {
    '@type': 'Organization',
    name: 'MyLoveLab',
    url: 'https://www.mylovelab.fr',
    founder: [
      { '@type': 'Person', name: 'Laurène', jobTitle: 'Cofondatrice' },
      { '@type': 'Person', name: 'Jules', jobTitle: 'Cofondateur' },
    ],
  },
};

export default function AProposPage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-8">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Retour à l’accueil
        </Link>

        <span className="kicker-small">À propos</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-8 text-balance">Qui est derrière MyLoveLab</h1>

        <article className="prose-mll">
          <p>
            MyLoveLab, c’est Laurène et Jules. On est en couple depuis sept ans. Sept ans de hauts, de bas, et de moments où ça a bien failli s’arrêter pour de bon.
          </p>
          <p>
            On s’est mis ensemble quand on était étudiants, et on vit encore aujourd’hui une relation à distance. Concrètement, ça veut dire pas de moyens pour se payer un thérapeute de couple, une distance qui complique encore plus l’idée d’en voir un à deux, et surtout tout ce qui bloque avant même de pousser la porte : la peur d’être jugés, le sentiment que « ce n’est pas si grave », et le fait de ne pas savoir par où commencer.
          </p>
          <p>
            Alors on a appris par nous-mêmes. On a lu, beaucoup. On a essayé des choses à deux, on s’est trompés, on a recommencé. Et à force, on a compris pas mal de choses sur ce qui fait tenir un couple, et sur ce qui l’use sans qu’on s’en rende compte.
          </p>
          <p>
            Autour de nous, on voyait la même chose : des couples de notre génération qui tiennent de moins en moins, des amis qui traversaient exactement ce qu’on avait traversé, et qui n’avaient pas plus accès à de l’aide que nous.
          </p>
          <p>
            MyLoveLab est né de là. D’abord pour nous, pour mettre des mots et une méthode sur ce qu’on avait appris. Puis pour les gens qu’on connaît. Puis pour tout le monde, parce qu’aller voir un thérapeute n’est pas évident, pour toutes les raisons qu’on a vécues nous-mêmes. C’est quelque chose qui nous tient vraiment à cœur.
          </p>

          <h2>Ce qu’on a voulu construire</h2>
          <p>
            Un <Link href="/test">test de couple</Link> qui ne soit pas un quiz de magazine : 15 minutes, des questions qui s’adaptent à tes réponses, et un rapport construit à partir de la recherche en psychologie du couple, celle de Gottman, de Bowlby, de Sue Johnson, dont on explique les sources sur la page <Link href="/methode">méthode</Link>.
          </p>
          <p>
            Et derrière, un <Link href="/programme">programme</Link> pour avancer vraiment : une session courte par jour, des exercices concrets à tester à deux, dimension par dimension. Parce qu’un diagnostic seul ne change rien. C’est ce qu’on fait après qui compte, et c’est ce qui nous a manqué.
          </p>
          <p>
            Tout ça de manière anonyme, sans inscription pour le test, et pensé pour tous les couples, quelles que soient l’orientation et l’identité de genre.
          </p>

          <h2>Ce que MyLoveLab n’est pas</h2>
          <p>
            Ce n’est pas une thérapie de couple, et ça ne prétend pas la remplacer. Ce n’est pas un diagnostic clinique. Et ce n’est pas un tribunal : le test ne juge pas ta relation, il t’aide à voir plus clair. Si ta relation traverse une crise grave, ou si tu te sens en danger, un professionnel reste la bonne porte.
          </p>

          <h2>Nous écrire</h2>
          <p>
            On répond à chaque message. Par la <Link href="/contact">page contact</Link>, par mail à <a href="mailto:contact@mylovelab.fr">contact@mylovelab.fr</a>, ou sur <a href="https://instagram.com/mylovelab.co" target="_blank" rel="noopener noreferrer">Instagram</a>.
          </p>
        </article>

        <div className="mt-12">
          <Link href="/test" className="contact-btn-primary">
            Faire le test
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
        </div>
      </main>
      <SiteFooter />
      <JsonLd data={jsonLd} />
    </div>
  );
}
