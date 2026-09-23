import Link from 'next/link';
import { dimensionsMeta } from './data/dimensions';
import type { DimensionKey } from './lib/types';
import { dimensionSlugForKey } from '../../content/dimensions';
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
 * Contenu de /programme rendu côté serveur (lisible par Google), affiché sous
 * l'écran d'accueil tant que le visiteur n'a pas de profil. Le h1 est ici.
 */

const DIMENSION_TEXT: Record<DimensionKey, string> = {
  communication: 'Dire ce qui compte sans blesser, écouter sans préparer sa réponse, aborder les sujets tendus sans les fuir.',
  gestion_conflits: 'Repérer ce qui fait monter une dispute, poser des pauses, réparer après, et sortir des scénarios qui se répètent.',
  intimite_desir: 'Nommer l’envie, comprendre le désir de chacun, retrouver de la proximité quand la routine s’est installée.',
  attachement_securite: 'Comprendre ton style d’attachement et celui de ton ou ta partenaire, demander et donner de la réassurance.',
  projet_commun: 'Clarifier ce que vous voulez construire ensemble et le transformer en décisions et en projets concrets.',
  langages_amour: 'Repérer ce qui touche vraiment l’autre et exprimer l’amour dans son langage plutôt que dans le tien.',
  confiance: 'Bâtir une confiance solide au quotidien : fiabilité, transparence, soutien dans les moments difficiles.',
};

export const PROGRAMME_FAQ: FaqItem[] = [
  {
    q: 'Combien de temps ça prend par jour ?',
    a: '**Environ 8 minutes**. Une session courte par jour, choisie pour ton profil et tes scores. Tu peux en faire plus si tu veux, mais **la régularité compte plus que la quantité**.',
  },
  {
    q: 'Faut-il suivre le programme à deux ?',
    a: '**Tu peux le suivre seul·e**. Les sessions te donnent des actions concrètes à tester avec ton ou ta partenaire dans la journée, sans qu’il ou elle ait besoin de faire quoi que ce soit sur MyLoveLab.',
  },
  {
    q: 'Par quelle dimension commencer ?',
    a: 'Ton niveau de départ sur chaque dimension dépend de ton score au test : plus le score est bas, plus tu démarres au début du parcours. Tu restes libre de choisir la dimension que tu veux travailler.',
  },
  {
    q: 'Que se passe-t-il si je rate des jours ?',
    a: 'Rien de grave. **Ta progression est conservée**, tu reprends à la session suivante quand tu veux. Il n’y a pas de durée imposée.',
  },
  {
    q: 'Le programme remplace-t-il une thérapie de couple ?',
    a: 'Non. C’est un accompagnement guidé pour comprendre et faire progresser ta relation au quotidien. Il ne remplace ni une thérapie de couple ni un suivi individuel quand la situation le demande.',
  },
];

export function ProgrammeSeoContent() {
  return (
    <SeoSection id="a-propos-du-programme">
      <div className="space-y-5">
        <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E63E5C]">
          À propos du programme
        </span>
        <SeoH1>Le programme MyLoveLab : un parcours guidé pour faire progresser ton couple, dimension par dimension</SeoH1>
        <SeoP>
          Le test te dit où en est ta relation. <strong>Le programme t&apos;aide à la faire avancer</strong>. À partir de tes scores sur les 7 dimensions, de ton style d&apos;attachement et de ton portrait relationnel, MyLoveLab construit <strong>un parcours personnalisé</strong> : chaque jour, <strong>une session courte d&apos;environ 8 minutes</strong>, choisie pour toi. <strong>Pas de durée imposée</strong>. Tu avances à ton rythme, tu mets en pause quand tu veux, ta progression est conservée.
        </SeoP>
        <SeoCta href="/test" label="Faire le test pour débloquer le programme" secondaryHref="/" secondaryLabel="Retour à l'accueil" />
      </div>

      <div className="space-y-5">
        <SeoH2>Comment se déroule une session</SeoH2>
        <SeoP>
          Une session, c&apos;est <strong>une suite de cartes courtes</strong> : une capsule qui explique une idée clé issue de la recherche, quelques questions pour te situer, <strong>un exercice ou une action concrète</strong> à tester à deux dans la journée, et un engagement à la fin. Les fiches des sessions terminées restent accessibles dans tes apprentissages.
        </SeoP>
        <SeoP>
          Chaque dimension compte <strong>10 niveaux</strong>. Un niveau regroupe plusieurs sessions et se termine par <strong>un quiz de validation</strong> qui débloque le suivant. Les niveaux suivent trois phases : <strong>comprendre, pratiquer, co-créer</strong>. Au total, 7 dimensions et 70 niveaux, avec des sessions courtes qui s&apos;enchaînent sans jamais te demander plus de quelques minutes.
        </SeoP>
      </div>

      <div className="space-y-5">
        <SeoH2>Les 7 dimensions du programme</SeoH2>
        <SeoP>
          Les mêmes dimensions que celles mesurées par le test, travaillées avec <strong>les outils de la recherche en psychologie du couple</strong> : la méthode Gottman pour la communication et les conflits, la thérapie centrée sur les émotions de Sue Johnson pour l&apos;attachement, les 5 langages de l&apos;amour de Gary Chapman, les travaux d&apos;Esther Perel sur le désir, le coping dyadique de Bodenmann pour le soutien.
        </SeoP>
        <SeoList
          items={dimensionsMeta.map((d) => {
            const slug = dimensionSlugForKey(d.key);
            return { title: d.label, text: DIMENSION_TEXT[d.key], href: slug ? `/dimensions/${slug}` : undefined };
          })}
        />
        <p className="text-[15px]">
          <Link href="/dimensions" className="text-[#E63E5C] font-medium hover:underline">
            Voir les 7 dimensions en détail
          </Link>
          {' · '}
          <Link href="/methode" className="text-[#E63E5C] font-medium hover:underline">
            Lire la méthode et les références
          </Link>
        </p>
      </div>

      <div className="space-y-5">
        <SeoH2>Pourquoi il faut d&apos;abord passer le test</SeoH2>
        <SeoP>
          <strong>Le programme n&apos;existe pas sans tes résultats</strong>. Il a besoin de tes scores, de ton style d&apos;attachement, de ton portrait relationnel et de la phase de votre couple pour <strong>choisir les sessions qui te concernent</strong>, adapter les formulations et fixer ton niveau de départ. Le test prend environ 15 minutes, il est <strong>gratuit et anonyme</strong>.
        </SeoP>
        <p className="text-[15px]">
          <Link href="/test" className="text-[#E63E5C] font-medium hover:underline">
            Passer le test de couple MyLoveLab
          </Link>
        </p>
      </div>

      <div className="space-y-5">
        <SeoH2>Questions fréquentes sur le programme</SeoH2>
        <SeoFaq items={PROGRAMME_FAQ} />
      </div>

      <div className="space-y-4">
        <SeoCta href="/test" label="Commencer par le test" />
        <p className="text-[13px] text-[#9A9088]">Le programme ne remplace pas une thérapie de couple.</p>
      </div>
    </SeoSection>
  );
}
