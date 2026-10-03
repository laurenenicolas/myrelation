import type { BlogPost } from '../types';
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

/**
 * Articles de blog en anglais. Même `slug` que l'article français.
 * Un slug absent ici serait servi en français (voir getBlogPost dans ../index.ts).
 */
export const blogPostsEn: BlogPost[] = [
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
