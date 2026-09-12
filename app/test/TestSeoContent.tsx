import Link from 'next/link';
import { profiles, dimensionFullLabels } from './lib/quiz-data';
import type { DimensionId } from './lib/types';
import {
  SeoSection,
  SeoH1,
  SeoH2,
  SeoP,
  SeoList,
  SeoFaq,
  SeoCta,
  type FaqItem,
} from '../../components/seo/SeoSection';

/**
 * Contenu de /test rendu côté serveur (lisible par Google), affiché sous le
 * questionnaire tant que le test n'a pas démarré. Le h1 de la page est ici.
 */

const DIMENSIONS: { id: DimensionId; text: string }[] = [
  { id: 'communication', text: 'La façon dont vous vous parlez, vous écoutez, et abordez les sujets qui fâchent.' },
  { id: 'affection_appreciation', text: "Les gestes, les mots et l'attention qui font sentir à l'autre qu'il compte." },
  { id: 'conflits_reparation', text: 'Ce qui se passe pendant une dispute, et surtout la manière dont vous réparez après.' },
  { id: 'intimite', text: 'La proximité physique et émotionnelle, le désir, et la capacité à en parler sans gêne.' },
  { id: 'confiance_attachement', text: 'Le sentiment de pouvoir compter sur l’autre, sans doute permanent ni surveillance.' },
  { id: 'engagement_projet', text: 'La vision commune, les décisions prises à deux, et l’avenir que vous construisez.' },
  { id: 'soutien_coregulation', text: 'La manière dont vous faites équipe face aux coups durs et dans le quotidien.' },
];

export const TEST_FAQ: FaqItem[] = [
  {
    q: 'Le test de couple MyLoveLab est-il gratuit ?',
    a: 'Oui. Le test est gratuit, sans inscription et sans carte bancaire. Tu obtiens ton rapport immédiatement, à la fin des questions.',
  },
  {
    q: 'Combien de questions y a-t-il ?',
    a: "Une cinquantaine, choisies au fil de tes réponses. Comme le test est adaptatif, le nombre exact varie légèrement d'une personne à l'autre. Compte environ 15 minutes.",
  },
  {
    q: 'Comment faire le test à deux ?',
    a: "Chacun répond de son côté, sur son propre téléphone, à propos de la même relation, puis vous comparez vos deux rapports. Ça marche aussi à distance, si vous ne vivez pas au même endroit. Tu peux aussi le passer seul·e : tu obtiens un état des lieux complet de ta relation, vue de ta place.",
  },
  {
    q: 'Le test peut-il dire si mon couple va durer ?',
    a: "Non, et méfie-toi de ceux qui le promettent. Le test montre où vous en êtes sur sept dimensions que la recherche associe à la stabilité d'un couple, comme la manière de gérer les conflits ou de réparer après une dispute. C'est une photo de départ, pas une prédiction : ce que vous en faites ensuite compte plus que le score.",
  },
  {
    q: 'Et si ma relation me fait peur ?',
    a: "Si tu as peur de ton ou ta partenaire, si tu te sens contrôlé·e, surveillé·e ou rabaissé·e, un test de couple n'est pas l'outil adapté, le nôtre compris. On a écrit une page à part, sans rien à vendre, avec les signes à reconnaître et les numéros à appeler : le 3919, gratuit et anonyme, et le 17 en cas de danger immédiat.",
  },
  {
    q: "C'est quoi un portrait relationnel ?",
    a: "C'est le croisement de ton style d'attachement (sécure, anxieux, évitant ou désorganisé) et de ton pattern relationnel dominant (Donneur, Protecteur, Aventurier, Fusionnel, Indépendant ou Bâtisseur). 4 styles × 6 patterns = 24 portraits, chacun avec ses forces et ses points de vigilance.",
  },
  {
    q: 'Que se passe-t-il après le test ?',
    a: 'Tes résultats débloquent le programme MyLoveLab : une session courte chaque jour, choisie selon tes scores, pour progresser dimension par dimension. Tu peux aussi t’arrêter au rapport.',
  },
  {
    q: 'Le test remplace-t-il une thérapie de couple ?',
    a: "Non. C'est un outil pour comprendre ta relation et progresser au quotidien, pas un diagnostic clinique. Si ta relation traverse une crise grave ou si tu te sens en danger, tourne-toi vers un professionnel.",
  },
];

export function TestSeoContent() {
  return (
    <SeoSection id="a-propos-du-test">
      <div className="space-y-5">
        <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E63E5C]">
          À propos du test
        </span>
        <SeoH1>Le test de couple à faire à deux qui mesure vraiment votre relation</SeoH1>
        <SeoP>
          Le test MyLoveLab est un test de compatibilité couple construit à partir de la recherche en psychologie de la relation, pas un calcul de pourcentage à partir de vos prénoms ou de vos signes astrologiques. En une cinquantaine de questions adaptatives, 15 minutes environ, il mesure votre relation sur 7 dimensions, identifie ton style d&apos;attachement et te donne ton portrait relationnel parmi 24 profils. Il se passe en ligne, à deux ou seul·e, à distance si vous ne vivez pas au même endroit, sans inscription et de façon anonyme.
        </SeoP>
        <SeoP>
          À deux, chacun répond de son côté, sur son téléphone, à propos de la même relation. Vous comparez ensuite vos deux rapports : c&apos;est souvent là que ça devient intéressant, parce que vous ne voyez pas les mêmes forces ni les mêmes angles morts. Seul·e, tu obtiens déjà un état des lieux complet de ta relation, vue de ta place.
        </SeoP>
        <SeoP>
          Adaptatif veut dire que les questions changent selon tes réponses précédentes : si un sujet ressort, le test creuse ; sinon, il passe. C&apos;est ce qui permet de rester autour de 15 minutes tout en couvrant les zones qui comptent vraiment pour ton couple. Tu peux faire une pause à tout moment et reprendre là où tu en étais.
        </SeoP>
        <SeoCta href="#top" label="Commencer le test" secondaryHref="/programme" secondaryLabel="Voir le programme" />
      </div>

      <div className="space-y-5">
        <SeoH2>Les 7 dimensions mesurées</SeoH2>
        <SeoP>
          Chaque dimension reçoit un score sur 100 et un niveau de départ. C&apos;est ce qui permet ensuite au programme de te proposer des sessions adaptées à ta situation, pas un parcours générique.
        </SeoP>
        <SeoList items={DIMENSIONS.map((d) => ({ title: dimensionFullLabels[d.id], text: d.text }))} />
        <p className="text-[15px]">
          <Link href="/dimensions" className="text-[#E63E5C] font-medium hover:underline">
            Comprendre chaque dimension en détail
          </Link>
        </p>
      </div>

      <div className="space-y-5">
        <SeoH2>Ce que tu obtiens à la fin</SeoH2>
        <ul className="space-y-2 text-[16px] leading-relaxed text-[#5A5A5A] list-disc pl-5">
          <li>Un score global sur 100 et un score détaillé par dimension.</li>
          <li>Ton style d&apos;attachement, sécure, anxieux, évitant ou désorganisé, mesuré avec l&apos;échelle ECR-R.</li>
          <li>Tes 3 portraits relationnels dominants parmi 24, avec ton portrait principal détaillé.</li>
          <li>Tes points forts, tes angles morts et ton niveau de départ sur chaque dimension.</li>
          <li>L&apos;accès au programme guidé, personnalisé à partir de ces résultats.</li>
        </ul>
      </div>

      <div className="space-y-5">
        <SeoH2>Un test scientifique, pas un calcul de pourcentage</SeoH2>
        <SeoP>
          Sur Google, « test de compatibilité couple » renvoie surtout des calculateurs : deux prénoms, deux dates de naissance, un pourcentage. C&apos;est un jeu, pas une mesure. Ici, chaque question porte sur un comportement observable, ce que vous faites quand la tension monte, comment vous réparez après, ce qui vous fait vous sentir aimé&middot;e, et chaque dimension s&apos;appuie sur des travaux publiés : Gottman pour les conflits, l&apos;échelle ECR-R pour l&apos;attachement, Bodenmann pour le soutien.
        </SeoP>
        <SeoP>
          Le score n&apos;est pas un verdict sur votre couple. C&apos;est une photo de là où vous en êtes, sur sept terrains distincts, pour savoir par quoi commencer. Et parce que le test est fondé sur la recherche, on dit aussi où s&apos;arrêtent ses limites : il ne prédit pas si un couple va durer, et son score n&apos;a pas encore été validé statistiquement, ce qu&apos;on explique sur la page méthode.
        </SeoP>
      </div>

      <div className="space-y-5">
        <SeoH2>Comment est construit ce test</SeoH2>
        <SeoP>
          Le test s&apos;appuie sur trois piliers de la psychologie du couple. La méthode Gottman pour la communication et les conflits : plus de 50 ans d&apos;observation de couples, les quatre cavaliers, les tentatives de réparation, complétés par les travaux de Joel et al. (PNAS, 2020) sur les prédicteurs de la qualité relationnelle. La théorie de l&apos;attachement, de Bowlby et Ainsworth à Hazan et Shaver, avec l&apos;échelle ECR-R (Fraley, Waller et Brennan, 2000) pour mesurer ton style, et l&apos;approche EFT de Sue Johnson pour la réparation du lien. Enfin, les 5 langages de l&apos;amour de Gary Chapman, la théorie triangulaire de Sternberg, le modèle du désir réactif d&apos;Esther Perel et le coping dyadique de Bodenmann pour l&apos;affection, l&apos;intimité et le soutien mutuel.
        </SeoP>
        <p className="text-[15px]">
          <Link href="/methode" className="text-[#E63E5C] font-medium hover:underline">
            Lire la méthode complète et les références
          </Link>
        </p>
      </div>

      <div className="space-y-5">
        <SeoH2>Les 24 portraits relationnels</SeoH2>
        <SeoP>
          Chaque portrait croise un style d&apos;attachement et un pattern relationnel. Tu peux lire la description de chacun avant ou après ton test.
        </SeoP>
        <ul className="flex flex-wrap gap-2">
          {profiles.map((p) => (
            <li key={p.id}>
              <Link
                href={`/test/portrait/${p.id}`}
                className="inline-flex items-center px-3.5 py-2 rounded-full bg-white border border-black/10 text-[13.5px] font-medium hover:border-[#E63E5C] hover:text-[#E63E5C] transition-colors"
              >
                {p.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-5">
        <SeoH2>Questions fréquentes sur le test</SeoH2>
        <SeoFaq items={TEST_FAQ} />
        <p className="text-[15px]">
          <Link href="/relation-toxique" className="text-[#E63E5C] font-medium hover:underline">
            Relation toxique : les signes à reconnaître, et qui appeler
          </Link>
        </p>
      </div>

      <div className="space-y-4">
        <SeoCta href="#top" label="Commencer le test" secondaryHref="/" secondaryLabel="Retour à l'accueil" />
        <p className="text-[13px] text-[#9A9088]">Anonyme · Sans inscription · Le test ne remplace pas une thérapie de couple.</p>
      </div>
    </SeoSection>
  );
}
