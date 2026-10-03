import type { BlogPost } from './types';
import type { Locale } from '../../lib/i18n';
import { blogPostsEn } from './en';
import { testDeCouple } from './test-de-couple';
import { coupleAnxieuxEvitant } from './couple-anxieux-evitant';
import { onSeDisputeToutLeTemps } from './on-se-dispute-tout-le-temps';
import { exercicesTherapieDeCoupleMaison } from './exercices-therapie-de-couple-maison';
import { baisseDeDesirCouple } from './baisse-de-desir-couple';
import { styleDAttachement4Styles } from './style-d-attachement-4-styles';
import { cinqLangagesPartenaire } from './5-langages-de-l-amour-partenaire';
import { therapieDeCouplePrix } from './therapie-de-couple-prix';
import { onNeSeParlePlus } from './on-ne-se-parle-plus';
import { reconstruireLaConfiance } from './reconstruire-la-confiance-apres-une-trahison';
import { pasLesMemesProjetsDeVie } from './pas-les-memes-projets-de-vie';
import { applicationCoupleComparatif } from './application-couple-comparatif';
import { monCoupleVaMal } from './mon-couple-va-mal-que-faire';
import { monCoupleVaDurer } from './est-ce-que-mon-couple-va-durer';
import { sauverOuPartir } from './sauver-son-couple-ou-partir';
import { testDeCoupleADeux } from './test-de-couple-a-faire-a-deux';

export type { BlogPost, Block } from './types';

/** Tous les articles publiés. La liste /blog les trie par date. */
export const blogPosts: BlogPost[] = [
  testDeCouple,
  coupleAnxieuxEvitant,
  onSeDisputeToutLeTemps,
  exercicesTherapieDeCoupleMaison,
  baisseDeDesirCouple,
  styleDAttachement4Styles,
  cinqLangagesPartenaire,
  therapieDeCouplePrix,
  onNeSeParlePlus,
  reconstruireLaConfiance,
  pasLesMemesProjetsDeVie,
  applicationCoupleComparatif,
  monCoupleVaMal,
  monCoupleVaDurer,
  sauverOuPartir,
  testDeCoupleADeux,
];

/**
 * Articles dans une langue : la version anglaise quand elle existe, sinon la
 * française. Même ordre que `blogPosts`.
 */
export function getBlogPosts(locale: Locale): BlogPost[] {
  if (locale !== 'en') return blogPosts;
  return blogPosts.map((p) => blogPostsEn.find((e) => e.slug === p.slug) ?? p);
}

export function getBlogPost(slug: string, locale: Locale = 'fr'): BlogPost | undefined {
  return getBlogPosts(locale).find((p) => p.slug === slug);
}

/** Articles liés à une dimension (pour les pages /dimensions/<slug>). */
export function postsForDimension(dimensionSlug: string, locale: Locale = 'fr'): BlogPost[] {
  return getBlogPosts(locale).filter((p) => p.dimension === dimensionSlug);
}
