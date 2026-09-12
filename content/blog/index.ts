import type { BlogPost } from './types';
import { testDeCouple } from './test-de-couple';
import { coupleAnxieuxEvitant } from './couple-anxieux-evitant';
import { onSeDisputeToutLeTemps } from './on-se-dispute-tout-le-temps';

export type { BlogPost, Block } from './types';

/** Tous les articles publiés. La liste /blog les trie par date. */
export const blogPosts: BlogPost[] = [testDeCouple, coupleAnxieuxEvitant, onSeDisputeToutLeTemps];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

/** Articles liés à une dimension (pour les pages /dimensions/<slug>). */
export function postsForDimension(dimensionSlug: string): BlogPost[] {
  return blogPosts.filter((p) => p.dimension === dimensionSlug);
}
