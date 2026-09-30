import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '../../../components/JsonLd';
import { SiteHeader } from '../../../components/site/SiteHeader';
import { SiteFooter } from '../../../components/site/SiteFooter';
import { SeoFaq, type FaqItem } from '../../../components/seo/SeoSection';
import { Inline } from '../../../components/site/Inline';
import '../../../components/site/site.css';

/**
 * Page ressource : relation toxique, emprise, violence conjugale.
 * Elle ne vend rien : pas de test, pas de programme. Elle décrit les signes,
 * donne les numéros, et explique pourquoi un test de couple n'est pas l'outil
 * adapté à ces situations. Sert aussi de filtre amont pour /test.
 */

const TITLE = 'Relation toxique : les signes, qui appeler';
const DESCRIPTION =
  'Comment savoir si mon couple est toxique : les signes qui alertent, la différence conflit / violence, et qui appeler. Sans test à vendre.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/relation-toxique' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: '/relation-toxique' },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const base = 'https://www.mylovelab.fr';

const SIGNS = [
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
];

const CHECK = [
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
];

const FAQ: FaqItem[] = [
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
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: TITLE,
  description: DESCRIPTION,
  url: `${base}/relation-toxique`,
  inLanguage: 'fr-FR',
  isPartOf: { '@type': 'WebSite', name: 'MyLoveLab', url: base },
};

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${base}/` },
    { '@type': 'ListItem', position: 2, name: 'Relation toxique', item: `${base}/relation-toxique` },
  ],
};

export default function RelationToxiquePage() {
  return (
    <div className="site-page">
      <SiteHeader />
      <main className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-soft mb-8 flex flex-wrap gap-1.5">
          <Link href="/" className="hover:text-brand">Accueil</Link>
          <span aria-hidden="true">›</span>
          <span className="text-ink">Relation toxique</span>
        </nav>

        <span className="kicker-small">Ressources</span>
        <h1 className="text-3xl sm:text-4xl mt-3 mb-4 text-balance">Relation toxique : les signes à reconnaître, et qui appeler</h1>
        <p className="dim-lead mb-8">
          Cette page ne vend rien. Pas de test à la fin, pas de programme. Que tu sois arrivé·e ici par une recherche, par un lien du site ou parce qu’un proche te l’a envoyée, voici ce qu’on peut te dire honnêtement sur ce qu’est une relation toxique, et où trouver des personnes formées pour t’aider.
        </p>

        <aside className="rounded-2xl border border-brand/30 bg-brand/5 p-5 sm:p-6 mb-10" aria-label="Numéros d’urgence">
          <p className="font-semibold text-ink mb-3">Si tu es en danger maintenant</p>
          <ul className="space-y-2 text-[15.5px] leading-relaxed">
            <li><strong>17</strong> (police, gendarmerie) ou <strong>112</strong> depuis n’importe quel téléphone.</li>
            <li><strong>114</strong> par SMS si tu ne peux pas parler à voix haute.</li>
            <li><strong>3919</strong> pour parler à quelqu’un : gratuit, anonyme, 24 h/24 et 7 j/7, pour toutes les personnes victimes de violences et leurs proches.</li>
            <li><a href="https://arretonslesviolences.gouv.fr" target="_blank" rel="noopener noreferrer" className="text-brand font-medium hover:underline">arretonslesviolences.gouv.fr</a> : tchat avec des policiers et gendarmes formés, et la liste des associations près de chez toi.</li>
          </ul>
        </aside>

        <article className="prose-mll">
          <h2>Conflit ou violence : la différence qui change tout</h2>
          <p>
            Un couple qui se dispute beaucoup n’est pas forcément un couple toxique. La recherche sur les couples, celle de John Gottman en particulier, montre que <strong>la fréquence des disputes ne prédit pas la rupture</strong> : certains couples très conflictuels sont heureux et durables. Ce qui abîme, c’est <strong>la manière de se disputer</strong>, et ça, ça se travaille à deux. On en parle sur la page <Link href="/dimensions/conflits">gestion des conflits</Link>.
          </p>
          <p>
            <strong>La violence, c’est autre chose</strong>. Ce n’est pas une dispute qui a mal tourné, et ce n’est pas une question de volume. Les critères sont <strong>la peur, le contrôle, l’asymétrie répétée, les coups ou les menaces</strong>. Une relation où l’un a peur de l’autre <strong>est toxique, même sans un seul cri</strong>. Une relation où l’un rend des comptes et l’autre jamais l’est aussi. Et contrairement à un conflit, ça ne se débriefe pas, ça ne se répare pas à deux, et <strong>aucun outil de couple ne s’y applique</strong>.
          </p>

          <h2>Les signes qui doivent alerter</h2>
          <p>
            Aucun de ces signes, pris seul, ne fait un diagnostic. Mais ils ne sont pas anodins, et ils vont rarement seuls.
          </p>
          <ul className="dim-signs">
            {SIGNS.map((s) => <li key={s}><Inline text={s} /></li>)}
          </ul>

          <h2>Pourquoi un test de couple ne mesure pas ça</h2>
          <p>
            Beaucoup de gens arrivent ici en cherchant un test. On comprend : un test donne un score, un score rassure ou tranche. Mais un test de couple, le nôtre compris, mesure ce que deux personnes construisent ensemble, <strong>en supposant que les deux ont le même pouvoir</strong> dans la relation, le même droit de dire non, la même sécurité. <strong>Dans une relation d’emprise, ce n’est pas le cas</strong>.
          </p>
          <p>
            Pire : la personne qui subit obtiendrait souvent des « mauvais scores » en communication ou en gestion des conflits, parce qu’elle se tait, évite, cède. Le test lui dirait de « travailler sa communication ». <strong>Ce serait faux, et potentiellement dangereux</strong>. C’est pour ça que cette page ne propose pas le test, et qu’on préfère te renvoyer vers des personnes formées.
          </p>

          <h2>Dix phrases pour faire le point</h2>
          <p>
            Ce n’est pas un test, il n’y a pas de score. Lis ces phrases et note simplement celles qui te parlent.
          </p>
          <ol className="blog-list">
            {CHECK.map((c) => <li key={c}>{c}</li>)}
          </ol>
          <p>
            Si une seule de ces phrases touche à la peur, aux coups ou aux menaces, <strong>ça suffit pour appeler le 3919</strong>. Si plusieurs autres te parlent, ce n’est pas un diagnostic, mais c’est une raison d’en parler à quelqu’un de formé, pas de « travailler sur le couple » à deux.
          </p>

          <h2>Qui appeler, et à quoi s’attendre</h2>
          <p>
            <strong>Le 3919</strong> est le numéro national d’écoute pour toutes les personnes victimes de violences, quel que soit leur genre, et pour leur entourage. Gratuit, anonyme, 24 h/24 et 7 j/7. Les personnes qui répondent écoutent, aident à y voir clair et orientent vers les associations et les dispositifs près de chez toi. <strong>Appeler n’engage à rien</strong> : on ne te demandera ni de porter plainte, ni de partir.
          </p>
          <p>
            <strong>Le 17 ou le 112</strong> en cas de danger immédiat, et <strong>le 114 par SMS</strong> si tu ne peux pas parler. Sur <a href="https://arretonslesviolences.gouv.fr" target="_blank" rel="noopener noreferrer">arretonslesviolences.gouv.fr</a>, un tchat permet d’échanger avec des policiers et des gendarmes formés, en toute discrétion, et de trouver les associations de ta région.
          </p>
          <p>
            <strong>Un médecin</strong> peut constater des blessures et rédiger un certificat, utile plus tard même si tu ne veux rien faire aujourd’hui. <strong>Une association locale</strong> peut t’accompagner dans les démarches, le logement, les questions d’argent et d’enfants, à ton rythme.
          </p>

          <h2>Si c’est un proche qui vit ça</h2>
          <p>
            Ne juge pas, ne force pas à partir, et ne coupe pas le lien même si la personne minimise ou revient vers son ou sa partenaire. Dis-lui <strong>que tu es là, que tu la crois</strong>, et donne-lui les numéros de cette page. Le 3919 répond aussi aux proches qui ne savent pas comment aider.
          </p>

          <h2>Et si je me reconnais du côté de celui ou celle qui contrôle ?</h2>
          <p>
            Ça arrive, et se poser la question compte. Une ligne d’écoute existe pour les personnes qui exercent des violences dans leur couple et veulent que ça s’arrête : le <strong>08 019 019 11</strong>, anonyme et gratuit. Ce n’est pas un espace de jugement, c’est un endroit pour commencer.
          </p>

          <h2>Questions fréquentes</h2>
          <SeoFaq items={FAQ} />
        </article>

        <p className="mt-10 text-[13px] text-ink-soft">
          Cette page s’appuie sur les ressources publiques françaises de lutte contre les violences conjugales, dont la distinction entre conflit et violence (peur, contrôle, asymétrie). Elle ne remplace pas l’avis d’une personne formée. Numéros vérifiés en septembre 2026.
        </p>
      </main>
      <SiteFooter />
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
    </div>
  );
}
