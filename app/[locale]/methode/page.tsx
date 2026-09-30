import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { breadcrumbJsonLd } from '../../../components/seo/breadcrumb';
import '../../../components/site/site.css';

const TITLE = 'La méthode : Gottman, attachement, Sue Johnson';
const DESCRIPTION =
  'Sur quoi reposent le test et le programme : recherche de Gottman, théorie de l’attachement (ECR-R), thérapie centrée sur les émotions de Sue Johnson.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/methode' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/methode' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

/** Références citées, dans l’ordre de la page. Une seule source de vérité pour le texte et le JSON-LD. */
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

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: TITLE,
  url: 'https://www.mylovelab.fr/methode',
  inLanguage: 'fr-FR',
  description: DESCRIPTION,
  publisher: { '@type': 'Organization', name: 'MyLoveLab', url: 'https://www.mylovelab.fr' },
  citation: REFERENCES.map((r) => ({ '@type': 'CreativeWork', name: r.text })),
};
const breadcrumb = breadcrumbJsonLd([{ name: 'La méthode', path: '/methode' }]);

export default function MethodePage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-brand mb-8">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 12H5m0 0 5 5m-5-5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Retour à l’accueil
        </Link>

        <span className="kicker-small">La méthode</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-8 text-balance">La méthode MyLoveLab : sur quoi reposent le test et le programme</h1>

        <article className="prose-mll">
          <p>
            <strong>MyLoveLab n’est pas une étude scientifique</strong>, et on ne veut pas le faire croire. C’est un outil construit à partir de <strong>ce que la recherche en psychologie du couple a établi de plus solide</strong> depuis cinquante ans, réorganisé pour être utilisable en 15 minutes de test et 8 minutes par jour. Cette page explique d’où vient chaque brique, et <strong>où s’arrêtent nos prétentions</strong>.
          </p>
          <p>
            Chaque auteur cité ici a sa page dans la section <Link href="/recherche">La recherche</Link> : son parcours, ses concepts, ce que ses études
            montrent vraiment, leurs limites, et comment on s’en sert. La <Link href="/recherche#biblio">bibliographie complète</Link> y est aussi.
          </p>

          <h2>Pilier 1 : la communication et les conflits, avec Gottman</h2>
          <p>
            John Gottman et Robert Levenson observent des couples depuis les années 1970, soit plus de cinquante ans, en laboratoire et sur la durée. De ces observations sont sortis les repères que MyLoveLab utilise pour les dimensions communication et conflits : <strong>les quatre cavaliers</strong> (la critique, le mépris, la défensive et le retrait), <strong>les tentatives de réparation</strong> pendant une dispute, le ratio entre interactions positives et négatives, et la « maison de la relation ». Leurs études longitudinales ont montré que ces schémas d’interaction sont <strong>fortement liés à la stabilité du couple</strong> sur dix ans et plus.
          </p>
          <p>
            On complète avec le travail de Samantha Joel et de ses collègues, publié en 2020 dans PNAS : une analyse par apprentissage automatique de 43 études longitudinales, soit 11 196 couples, pour identifier <strong>ce qui prédit le mieux la qualité d’une relation</strong>. Ce sont ces travaux qui expliquent les « 11 196 couples » affichés sur la page d’accueil ; les « 50 ans de recherche » renvoient, eux, aux observations de Gottman commencées dans les années 1970. Leur résultat le plus utile pour nous : ce qu’une personne perçoit de l’engagement, de l’appréciation et de la satisfaction de son ou sa partenaire <strong>compte plus que ses propres traits de personnalité</strong>.
          </p>

          <h2>Pilier 2 : l’attachement et la sécurité</h2>
          <p>
            La théorie de l’attachement vient de John Bowlby, puis de Mary Ainsworth qui a décrit les premiers styles chez l’enfant. Cindy Hazan et Phillip Shaver l’ont <strong>étendue au couple adulte</strong> en 1987, et c’est aujourd’hui <strong>l’un des cadres les mieux documentés</strong> pour comprendre comment on réagit à la proximité, à la distance et à l’insécurité dans une relation.
          </p>
          <p>
            Pour mesurer ton style, le test s’inspire de l’échelle ECR-R (Fraley, Waller et Brennan, 2000, d’après Brennan, Clark et Shaver, 1998), l’outil de référence pour situer une personne sur <strong>deux axes : l’anxiété d’abandon et l’évitement de l’intimité</strong>. Le croisement de ces deux axes donne les quatre styles utilisés dans ton rapport : sécure, anxieux, évitant, désorganisé. Attention, le test MyLoveLab <strong>n’est pas l’ECR-R lui-même</strong>, il en reprend la logique dans un format plus court.
          </p>
          <p>
            Pour le programme, la dimension attachement s’appuie sur la thérapie centrée sur les émotions de Sue Johnson, la méthode de thérapie de couple <strong>la plus évaluée à ce jour</strong>, ainsi que sur les synthèses de Mikulincer et Shaver et sur le livre grand public de Levine et Heller, <em>Attached</em>, pour les combinaisons de styles en couple.
          </p>

          <h2>Pilier 3 : les langages d’amour, l’intimité et le soutien</h2>
          <p>
            Les cinq langages de l’amour de Gary Chapman servent de grille à la dimension du même nom. C’est <strong>un modèle populaire plus qu’un modèle validé statistiquement</strong>, et on le présente comme tel : <strong>un vocabulaire utile</strong> pour repérer ce qui touche vraiment l’autre, pas une loi.
          </p>
          <p>
            Pour l’intimité et le désir, le programme s’appuie sur le modèle du <strong>désir réactif</strong> de Rosemary Basson, qui a montré que le désir arrive souvent après la stimulation et non avant, sur les travaux d’Esther Perel sur <strong>la tension entre sécurité et désir</strong>, sur le modèle du double contrôle décrit par Emily Nagoski, et sur la notion de différenciation de David Schnarch. La théorie triangulaire de Sternberg donne les trois composantes qu’on suit : <strong>intimité, passion, engagement</strong>.
          </p>
          <p>
            Pour le soutien mutuel, on utilise le coping dyadique de Guy Bodenmann : <strong>la manière dont un couple fait face au stress ensemble</strong>, et pas seulement chacun de son côté.
          </p>

          <h2>Comment le test est construit</h2>
          <p>
            <strong>Une cinquantaine de questions adaptatives</strong>, réparties sur sept dimensions, les mêmes que dans le programme : communication et écoute, langages d’amour, gestion des conflits, intimité et désir, attachement et sécurité, projet commun, confiance et soutien. Adaptatif veut dire que les questions changent selon tes réponses précédentes, pour creuser là où ça compte et passer vite là où tout va bien. Chaque dimension reçoit <strong>un score sur 100</strong>.
          </p>
          <p>
            Les 24 portraits relationnels croisent ton style d’attachement (quatre styles) et ton pattern relationnel dominant (six patterns : Donneur, Protecteur, Aventurier, Fusionnel, Indépendant, Bâtisseur). Les portraits sont un outil de lecture pour te reconnaître et parler de ta relation, <strong>pas une catégorie scientifique</strong>. Chacun passe le test de son côté, et il repose sur ce que tu déclares : <strong>il mesure ton regard sur ta relation</strong>, pas la relation elle-même. Si ton ou ta partenaire le passe aussi, vous comparez vos deux rapports.
          </p>

          <h2>Comment le programme est construit</h2>
          <p>
            <strong>Sept dimensions, dix niveaux chacune</strong>. Chaque niveau suit trois phases, comprendre, pratiquer, co-créer, et se termine par un quiz de validation. Une session dure <strong>environ 8 minutes</strong> : une capsule qui explique une idée issue des travaux ci-dessus, quelques questions pour te situer, un exercice ou une action à tester à deux dans la journée, un engagement. Chaque niveau cite ses sources dans son contenu.
          </p>
          <p>
            Le programme a aussi des garde-fous. <strong>Certaines situations ne relèvent pas d’un exercice de couple</strong> : quand des réponses évoquent de la violence, du contrôle ou un danger, le programme le dit clairement et renvoie vers les bonnes ressources, dont <strong>le 3919</strong>.
          </p>

          <h2>Nos limites</h2>
          <p>
            MyLoveLab ne remplace pas une thérapie de couple ni un suivi individuel. <strong>Le score n’a pas encore été validé statistiquement</strong> sur un large échantillon : c’est un objectif, pas un acquis, et on le dira le jour où ce sera fait. Ce que tu obtiens est <strong>un point de départ sérieux</strong> pour comprendre ta relation et agir, pas un verdict.
          </p>

          <h2>Références</h2>
          <ol className="references">
            {REFERENCES.map((r) => (
              <li key={r.id}>{r.text}</li>
            ))}
          </ol>
        </article>

        <div className="mt-12 flex flex-col sm:flex-row gap-3">
          <Link href="/test" className="contact-btn-primary">
            Passer le test
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link href="/programme" className="contact-instagram">Découvrir le programme</Link>
        </div>
      </main>
      <SiteFooter />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
